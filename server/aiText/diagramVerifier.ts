import { ThinkingLevel, Type } from '@google/genai';
import { KnowledgePackage, Question } from '../../src/types';
import { callGeminiWithRetry, extractJsonFromText } from '../geminiClient';
import { sanitizeDiagramSvg } from '../svgSanitizer';

// Questions whose figure could not be verified; the validator replaces them instead of shipping a wrong figure.
const questionsWithBrokenDiagram = new WeakMap<Question, string>();

export function getBrokenDiagramIssue(question: Question): string | undefined {
  return questionsWithBrokenDiagram.get(question);
}

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};
const SUPERSCRIPT_SIGNS: Record<string, string> = {
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5',
  '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-',
};

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, '&');
}

function normalizeScientificText(value: string): string {
  return value
    .replace(/[₀-₉]/g, (ch) => SUBSCRIPT_DIGITS[ch] || ch)
    .replace(/[⁰-⁹⁺⁻¹²³]/g, (ch) => SUPERSCRIPT_SIGNS[ch] || ch)
    .replace(/\\(?:text|mathrm)\{([^}]*)\}/g, '$1')
    .replace(/[_{}$\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractSvgLabels(svg: string): string[] {
  const labels: string[] = [];
  for (const match of svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi)) {
    const text = decodeEntities(match[1].replace(/<[^>]+>/g, ''));
    const normalized = normalizeScientificText(text);
    if (normalized) labels.push(normalized);
  }
  return labels;
}

const GEOMETRY_NAME_PATTERN =
  /(?:tam\s*giác|tứ\s*giác|hình\s*(?:chóp|vuông|chữ\s*nhật|thang|bình\s*hành|thoi|lăng\s*trụ|hộp|lập\s*phương)|lăng\s*trụ|đường\s*tròn|đoạn(?:\s*thẳng)?|đường\s*thẳng|mặt\s*phẳng|tia|góc)\s*(?:\()?([A-Z](?:['′]|[0-9])?(?:\s*[A-Z](?:['′]|[0-9])?){0,7})/gu;

function extractGeometryPointNames(questionText: string): string[] {
  const names = new Set<string>();
  for (const match of questionText.matchAll(GEOMETRY_NAME_PATTERN)) {
    for (const point of match[1].replace(/\s+/g, '').matchAll(/[A-Z](?:['′]|[0-9])?/g)) {
      names.add(point[0].replace('′', "'"));
    }
  }
  return [...names];
}

function extractCircuitComponents(questionText: string): string[] {
  const normalized = normalizeScientificText(questionText);
  return [
    ...new Set(
      [...normalized.matchAll(/\b(R|Đ|C|L|K)\s?([1-9])\b/gu)].map((m) => `${m[1]}${m[2]}`)
    ),
  ];
}

const QUANTITY_PATTERN =
  /(-?\d+(?:[.,]\d+)?)\s?(kΩ|MΩ|Ω|mA|μA|A|kV|mV|V|kW|W|kJ|J|mH|μF|F|Hz|cm|mm|dm|km|m|kg|g|N|°C|°|s|ms|mol|M|%)(?![\p{L}])/gu;

function extractQuantities(text: string): string[] {
  return [...normalizeScientificText(text).matchAll(QUANTITY_PATTERN)].map(
    (m) => `${m[1].replace(',', '.')}${m[2]}`
  );
}

const FORMULA_PATTERN = /\b(?:[A-Z][a-z]?\d*(?:\([A-Z][a-z]?\d*\)\d*)?){1,}\b/g;

function extractChemicalFormulas(text: string): string[] {
  return [...normalizeScientificText(text).matchAll(FORMULA_PATTERN)]
    .map((m) => m[0])
    .filter((token) => token.length >= 2 && /[a-z0-9]/.test(token) && /\d/.test(token));
}

function compactForSearch(value: string): string {
  return normalizeScientificText(value).replace(/\s+/g, '').replace(/,/g, '.');
}

/**
 * Static consistency checks between a question and its figure: every point / circuit component
 * named in the question must be labelled, and the figure must not introduce numeric data or
 * chemical formulas that the question, options and explanation never mention.
 */
export function findDiagramInconsistencies(question: Question, svg: string): string[] {
  const issues: string[] = [];
  const labels = extractSvgLabels(svg);
  const labelText = compactForSearch(labels.join(' '));
  const labelTokens = new Set(labels.flatMap((l) => compactForSearch(l).split(/[^\p{L}\p{N}']+/u)));

  const missingPoints = extractGeometryPointNames(question.questionText).filter(
    (name) => !labelTokens.has(name) && !labelText.includes(name)
  );
  if (missingPoints.length > 0) {
    issues.push(`Hình thiếu nhãn điểm có trong đề: ${missingPoints.join(', ')}.`);
  }

  const missingComponents = extractCircuitComponents(question.questionText).filter(
    (name) => !labelText.includes(name)
  );
  if (missingComponents.length > 0) {
    issues.push(`Sơ đồ thiếu linh kiện được nêu trong đề: ${missingComponents.join(', ')}.`);
  }

  const contextText = compactForSearch(
    [question.questionText, ...question.options.map((o) => o.text), question.explanation].join(' ')
  );
  const correctOption = question.options.find((o) => o.key === question.correctAnswer);
  const questionOnly = compactForSearch(question.questionText);

  const foreignQuantities = [...new Set(labels.flatMap(extractQuantities))].filter(
    (quantity) => !contextText.includes(quantity)
  );
  if (foreignQuantities.length > 0) {
    issues.push(`Hình ghi số liệu không có trong đề: ${foreignQuantities.join(', ')}.`);
  }

  if (correctOption) {
    const answerQuantities = extractQuantities(correctOption.text).filter(
      (q) => !questionOnly.includes(q)
    );
    const leaked = answerQuantities.filter((q) => labelText.includes(q));
    if (leaked.length > 0) {
      issues.push(`Hình làm lộ đáp án: ${leaked.join(', ')}.`);
    }
  }

  const foreignFormulas = [...new Set(labels.flatMap(extractChemicalFormulas))].filter(
    (formula) => !contextText.includes(formula)
  );
  if (foreignFormulas.length > 0) {
    issues.push(`Hình ghi chất không có trong đề/đáp án: ${foreignFormulas.join(', ')}.`);
  }

  return issues;
}

const FIGURE_REFERENCE_PATTERN =
  /(?:hình\s*(?:vẽ|bên|dưới|minh\s*họa)|như\s*hình|sơ\s*đồ|đồ\s*thị|biểu\s*đồ|quan\s*sát|\bfigure\b|\bdiagram\b|\bgraph\b)/iu;

export function questionReferencesFigure(questionText: string): boolean {
  return FIGURE_REFERENCE_PATTERN.test(questionText);
}

interface RawDiagramReview {
  index?: number;
  checklist?: string;
  verdict?: string;
  issues?: string;
  diagramPlan?: string;
  diagramSvg?: string | null;
}

function hasDrawableElement(svg: string | null | undefined): svg is string {
  return Boolean(svg && /<(?:path|line|circle|rect|polygon|polyline|ellipse)\b/i.test(svg));
}

function buildReviewInstruction(pkg: KnowledgePackage): string {
  return `Bạn là giám khảo kiểm định hình minh họa cho đề trắc nghiệm (${pkg.request.subject}: ${pkg.request.topic}).
Mỗi phần tử đầu vào gồm câu hỏi, 4 phương án, đáp án đúng, lời giải và SVG đã vẽ. Hãy kiểm tra hình theo đúng trình tự, ghi ngắn gọn vào "checklist":
1. Liệt kê mọi đối tượng đề nêu (điểm, cạnh, linh kiện, chất, dụng cụ, số liệu) và đối chiếu với từng phần tử <text>/nét vẽ trong SVG.
2. Đọc TỌA ĐỘ trong SVG và kiểm tra quan hệ bằng tính toán: điểm nằm trên đường tròn (khoảng cách tới tâm = bán kính, sai số <= 3px), vuông góc (tích vô hướng ≈ 0), song song (cùng hệ số góc), trung điểm, tỉ lệ độ dài khớp số đo đề cho; cạnh khuất là nét đứt.
3. Vật lí: mạch kín, đúng cách mắc nối tiếp/song song như đề, ampe kế nối tiếp, vôn kế song song đúng phần tử cần đo, chiều dòng điện từ cực dương; vectơ lực đúng điểm đặt, phương, chiều và tỉ lệ độ lớn; tia sáng qua thấu kính tuân đúng ba tia đặc biệt, ảnh đúng tính chất.
4. Hóa học: mỗi nguyên tử đủ hóa trị (C=4, N=3, O=2, H=1, halogen=1), số nguyên tử khớp công thức phân tử, liên kết đôi/ba đúng vị trí; sơ đồ phản ứng đúng chất tham gia/sản phẩm, trạng thái (khí bay lên, kết tủa lắng, kim loại bám), cách thu khí phù hợp tính tan và tỉ khối.
5. Hình không được ghi đáp án hoặc số liệu mà đề không cho, không thêm điểm/chất/linh kiện ngoài đề.
Kết luận "verdict":
- "ok" nếu hình đúng hoàn toàn; diagramSvg trả null.
- "fixed" nếu có lỗi và bạn vẽ lại được hình đúng: diagramPlan nêu tọa độ đã tính, diagramSvg là SVG mới đầy đủ (viewBox="0 0 420 280", nét trong x=[40,380], y=[40,240], nhãn font-family="sans-serif" font-size="14").
- "unfixable" nếu đề thiếu dữ kiện hoặc mâu thuẫn khiến không thể vẽ đúng; diagramSvg null.
Chỉ dùng path, line, circle, rect, ellipse, polygon, polyline, text, tspan, g, defs, marker. Không dùng script, style, image hay liên kết ngoài. Trả về JSON array, mỗi phần tử đầu vào đúng một kết quả cùng index.`;
}

async function reviewDiagramsWithAi(
  questions: Question[],
  indexes: number[],
  pkg: KnowledgePackage
): Promise<Map<number, RawDiagramReview>> {
  const payload = indexes.map((index) => {
    const q = questions[index];
    return {
      index,
      question: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation.slice(0, 1200),
      diagramSvg: (q.diagramSvg || '').slice(0, 12000),
    };
  });

  const reviews = await callGeminiWithRetry<RawDiagramReview[]>({
    step: 'verify-diagrams',
    timeoutMs: 90000,
    maxRetries: 1,
    fallbackModel: null,
    fn: (ai, model) =>
      ai.models.generateContent({
        model,
        contents: JSON.stringify(payload),
        config: {
          systemInstruction: buildReviewInstruction(pkg),
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                index: { type: Type.INTEGER },
                checklist: { type: Type.STRING },
                verdict: { type: Type.STRING, enum: ['ok', 'fixed', 'unfixable'] },
                issues: { type: Type.STRING },
                diagramPlan: { type: Type.STRING },
                diagramSvg: { type: Type.STRING, nullable: true },
              },
              propertyOrdering: [
                'index',
                'checklist',
                'verdict',
                'issues',
                'diagramPlan',
                'diagramSvg',
              ],
              required: ['index', 'checklist', 'verdict', 'issues', 'diagramSvg'],
            },
          },
        },
      }),
    transform: (result) => {
      const parsed = result.text
        ? extractJsonFromText<RawDiagramReview[]>(result.text, 'verify-diagrams')
        : null;
      return Array.isArray(parsed) ? parsed : [];
    },
  });

  const byIndex = new Map<number, RawDiagramReview>();
  for (const review of reviews) {
    if (typeof review.index === 'number' && indexes.includes(review.index)) {
      byIndex.set(review.index, review);
    }
  }
  return byIndex;
}

export interface DiagramVerificationOptions {
  requireAllDiagrams: boolean;
  /** Indexes whose figure came from a deterministic code template and is trusted. */
  trustedIndexes?: Set<number>;
  attach: (question: Question, svg: string) => void;
}

/**
 * Cross-checks every AI-drawn figure against its question. Figures that stay inconsistent
 * after one AI correction pass are removed; if the question cannot stand without its figure,
 * it is flagged so the validator regenerates it.
 */
export async function verifyQuestionDiagrams(
  questions: Question[],
  pkg: KnowledgePackage,
  options: DiagramVerificationOptions
): Promise<void> {
  const candidates = questions.flatMap((q, index) =>
    hasDrawableElement(q.diagramSvg) && !options.trustedIndexes?.has(index) ? [index] : []
  );
  if (candidates.length === 0) return;

  let reviews = new Map<number, RawDiagramReview>();
  try {
    reviews = await reviewDiagramsWithAi(questions, candidates, pkg);
  } catch (error) {
    console.warn(
      '[QuizAI][verify-diagrams] Không gọi được bước kiểm định hình, chỉ dùng kiểm tra tĩnh:',
      error instanceof Error ? error.message : String(error)
    );
  }

  for (const index of candidates) {
    const question = questions[index];
    const review = reviews.get(index);
    const problems: string[] = [];

    if (review?.verdict === 'fixed') {
      const fixedSvg = sanitizeDiagramSvg(review.diagramSvg);
      if (hasDrawableElement(fixedSvg) && findDiagramInconsistencies(question, fixedSvg).length === 0) {
        options.attach(question, fixedSvg);
        continue;
      }
      problems.push(review.issues?.trim() || 'Hình sai và bản sửa không hợp lệ.');
    } else if (review?.verdict === 'unfixable') {
      problems.push(review.issues?.trim() || 'Không thể vẽ hình khớp với đề.');
    }

    if (problems.length === 0) {
      problems.push(...findDiagramInconsistencies(question, question.diagramSvg || ''));
    }
    if (problems.length === 0) continue;

    console.warn(`[QuizAI][verify-diagrams] Câu ${index + 1}: ${problems.join(' ')}`);
    if (options.requireAllDiagrams || questionReferencesFigure(question.questionText)) {
      questionsWithBrokenDiagram.set(question, `Hình minh họa không khớp đề: ${problems.join(' ')}`);
    } else {
      question.diagramSvg = null;
      if (question.illustration) {
        question.illustration = { ...question.illustration, diagramSvg: undefined, needsImage: false };
      }
    }
  }
}
