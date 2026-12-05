import { ThinkingLevel, Type } from '@google/genai';
import {
  ChapterDistribution,
  ExamMatrix,
  KnowledgePackage,
  QuestionIllustration,
  Question,
} from '../../src/types';
import {
  AI_MODEL,
  AiServiceError,
  callGeminiWithRetry,
  extractJsonFromText,
} from '../geminiClient';
import { sanitizeTikzCode } from '../../src/utils/tikzValidation';
import {
  getMathIllustrationFallback,
  hasDeterministicDiagramFallback,
} from '../../src/utils/mathIllustrations';
import { findBestSourceChunk } from '../sourceMatcher';
import { sanitizeDiagramSvg } from '../svgSanitizer';
import { detectRequireAllDiagrams } from './requestParser';

export function buildExactMatrixFromRequest(pkg: KnowledgePackage): ExamMatrix {
  const { difficulty, questionCount } = pkg.request;
  const chapters = pkg.documentSource.chapters;
  const chapCount = Math.max(1, chapters.length);

  // Distribute easy, medium, hard counts across chapters so totals match request EXACTLY
  let remEasy = difficulty.easy;
  let remMed = difficulty.medium;
  let remHard = difficulty.hard;

  const distributions: ChapterDistribution[] = chapters.map((chap, idx) => {
    const remainingChaps = chapCount - idx;
    const targetTotalForChap = Math.floor((remEasy + remMed + remHard) / remainingChaps);

    const easy = idx === chapCount - 1 ? remEasy : Math.min(remEasy, Math.round((remEasy / remainingChaps)));
    remEasy -= easy;

    const medium =
      idx === chapCount - 1
        ? remMed
        : Math.min(remMed, Math.max(0, Math.round(remMed / remainingChaps)));
    remMed -= medium;

    const hard =
      idx === chapCount - 1
        ? remHard
        : Math.min(remHard, Math.max(0, targetTotalForChap - easy - medium));
    remHard -= hard;

    return {
      chapterId: chap.id,
      chapterTitle: chap.title,
      easy,
      medium,
      hard,
      total: easy + medium + hard,
    };
  });

  // Safety pass if any remainder left
  if (remEasy + remMed + remHard > 0 && distributions.length > 0) {
    distributions[0].easy += remEasy;
    distributions[0].medium += remMed;
    distributions[0].hard += remHard;
    distributions[0].total =
      distributions[0].easy + distributions[0].medium + distributions[0].hard;
  }

  return {
    chapterDistributions: distributions,
    totalEasy: difficulty.easy,
    totalMedium: difficulty.medium,
    totalHard: difficulty.hard,
    grandTotal: questionCount,
  };
}

interface RawGeneratedQuestionItem {
  question?: string;
  diagramPlan?: string;
  questionText?: string;
  options?: { key?: string; text?: string }[];
  correct_answer?: string;
  correctAnswer?: string;
  explanation?: string;
  difficulty?: string;
  topic?: string;
  chapter?: string;
  section?: string;
  knowledgeUnit?: string;
  sourceText?: string;
  generationReason?: string;
  sourceRefId?: string;
  tikz_code?: string | null;
  diagramSvg?: string | null;
  illustration?: {
    needsImage?: boolean;
    imageType?: QuestionIllustration['imageType'];
    imagePrompt?: string;
    tikzCode?: string;
    caption?: string;
  };
}

function normalizeSourceLabel(value: string): string {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function getSectionSourceRefIds(
  pkg: KnowledgePackage,
  chapter: string,
  section: string,
  knowledgeUnit: string
): string[] {
  if (pkg.contentOrigin !== 'WEB') return [];

  const normalizedChapter = normalizeSourceLabel(chapter);
  const normalizedSection = normalizeSourceLabel(section);
  const normalizedUnit = normalizeSourceLabel(knowledgeUnit);
  const candidates = pkg.chapters.flatMap((chapterItem) =>
    chapterItem.sections.map((sectionItem) => ({
      chapterItem,
      sectionItem,
    }))
  );
  const chapterCandidates = normalizedChapter
    ? candidates.filter(({ chapterItem }) => {
        const title = normalizeSourceLabel(chapterItem.title);
        return title.includes(normalizedChapter) || normalizedChapter.includes(title);
      })
    : [];
  const relevantCandidates = chapterCandidates.length > 0 ? chapterCandidates : candidates;

  const scoredCandidates = relevantCandidates
    .map(({ sectionItem }) => {
      const sectionNumber = normalizeSourceLabel(sectionItem.sectionNumber);
      const sectionTitle = normalizeSourceLabel(sectionItem.title);
      const matchesSection =
        !!normalizedSection &&
        ((sectionNumber &&
          (normalizedSection === sectionNumber ||
            normalizedSection.startsWith(`${sectionNumber} `))) ||
          (sectionTitle &&
            (normalizedSection.includes(sectionTitle) ||
              sectionTitle.includes(normalizedSection))));
      const matchesKnowledgeUnit =
        !!normalizedUnit &&
        sectionItem.concepts.some((concept) => {
          const conceptName = normalizeSourceLabel(concept.name);
          return (
            conceptName &&
            (normalizedUnit === conceptName ||
              normalizedUnit.includes(conceptName) ||
              conceptName.includes(normalizedUnit))
          );
        });

      return {
        sectionItem,
        score: (matchesSection ? 2 : 0) + (matchesKnowledgeUnit ? 1 : 0),
      };
    })
    .filter(({ score }) => score > 0);

  if (scoredCandidates.length === 0) return [];

  const bestScore = Math.max(...scoredCandidates.map(({ score }) => score));
  const bestMatches = scoredCandidates.filter(({ score }) => score === bestScore);
  const referenceSets = new Set(
    bestMatches.map(({ sectionItem }) =>
      [...new Set(sectionItem.sourceRefIds || [])].sort().join('|')
    )
  );

  if (referenceSets.size !== 1) return [];

  return [...new Set(bestMatches.flatMap(({ sectionItem }) => sectionItem.sourceRefIds || []))];
}

function mapRawItemToQuestion(
  item: RawGeneratedQuestionItem,
  idx: number,
  pkg: KnowledgePackage,
  requireAllDiagrams: boolean
): Question {
  const validKeys: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const rawOptions = Array.isArray(item.options) ? item.options : [];
  const options = validKeys.map((k, kIdx) => {
    const matched = rawOptions.find((o) => String(o?.key || '').toUpperCase() === k) || rawOptions[kIdx];
    return {
      key: k,
      text: String(matched?.text || '').trim(),
    };
  });

  const rawAnswer = String(item.correct_answer || item.correctAnswer || 'A').trim().toUpperCase();
  const correctAnswer: 'A' | 'B' | 'C' | 'D' = validKeys.includes(rawAnswer as any)
    ? (rawAnswer as 'A' | 'B' | 'C' | 'D')
    : 'A';

  const rawDiff = String(item.difficulty || 'medium').trim().toLowerCase();
  const difficulty: 'easy' | 'medium' | 'hard' =
    rawDiff === 'easy' || rawDiff === 'hard' ? rawDiff : 'medium';

  const fallbackChapter = pkg.documentSource.chapters[0]?.title || 'Chương 1';
  const fallbackSection = pkg.documentSource.chapters[0]?.sections[0]
    ? `${pkg.documentSource.chapters[0].sections[0].sectionNumber} ${pkg.documentSource.chapters[0].sections[0].title}`
    : '1.1 Kiến thức trọng tâm';

  const requestedChapter = (item.chapter || fallbackChapter).trim();
  const requestedSection = (item.section || fallbackSection).trim();
  const kuName = (item.knowledgeUnit || item.topic || requestedSection).trim();
  const sourceText = (item.sourceText || '').trim();
  const generationReason = (item.generationReason || '').trim();
  const matchedChunk = findBestSourceChunk(sourceText, pkg.documentSource.chunks, {
    chapter: requestedChapter,
    section: requestedSection,
  });
  const tikzCode =
    sanitizeTikzCode(item.tikz_code) || sanitizeTikzCode(item.illustration?.tikzCode);
  const questionText = (item.question || item.questionText || '').trim();
  const sanitizedDiagramSvg = sanitizeDiagramSvg(item.diagramSvg);
  const fallbackDiagramSvg = sanitizeDiagramSvg(
    getMathIllustrationFallback(questionText)?.diagramSvg
  );
  const diagramSvg =
    requireAllDiagrams && !hasDeterministicDiagramFallback(questionText)
      ? sanitizedDiagramSvg
      : fallbackDiagramSvg || sanitizedDiagramSvg;
  if (item.diagramSvg != null && !sanitizedDiagramSvg) {
    console.warn(`[QuizAI][generate-questions] Loại SVG không hợp lệ ở câu ${idx + 1}.`);
  }
  const chapter = matchedChunk?.chunk.chapterTitle || requestedChapter;
  const section = matchedChunk?.chunk.sectionTitle || requestedSection;
  const sectionSourceRefIds = getSectionSourceRefIds(pkg, chapter, section, kuName);

  const matchedWebSource =
    pkg.contentOrigin === 'WEB'
      ? pkg.webSources.find(
          (source) => source.id === item.sourceRefId && sectionSourceRefIds.includes(source.id)
        ) ||
        pkg.webSources.find((source) => sectionSourceRefIds.includes(source.id))
      : undefined;

  return {
    id: `q-aitext-${Date.now()}-${idx + 1}-${Math.random().toString(36).slice(2, 6)}`,
    questionNumber: idx + 1,
    questionText,
    options,
    correctAnswer,
    explanation: (item.explanation || '').trim(),
    difficulty,
    topic: (item.topic || kuName).trim(),
    source: {
      documentId: pkg.documentSource.id,
      documentName: pkg.documentSource.fileName,
      chapter,
      section,
      page: matchedChunk?.chunk.pageNumber || 1,
      sourceChunkId: matchedChunk?.chunk.id || '',
      sourceText:
        matchedChunk && !matchedChunk.exact ? matchedChunk.chunk.content : sourceText,
      knowledgeUnit: kuName,
      generationReason,
      contentOrigin: pkg.contentOrigin,
      webSourceTitle: matchedWebSource?.title,
      webSourceUrl: matchedWebSource?.url,
      retrievedAt: matchedWebSource?.retrievedAt,
    },
    tikz_code: tikzCode || null,
    diagramSvg,
    illustration: item.illustration?.needsImage || tikzCode || diagramSvg
      ? {
          needsImage: true,
          imageType: item.illustration?.imageType || 'diagram',
          imagePrompt:
            item.illustration?.imagePrompt || `Hình minh họa cho: ${item.question || item.questionText || kuName}`,
          tikzCode,
          caption: item.illustration?.caption || `Minh họa: ${kuName}`,
        }
      : undefined,
    validation: {
      isValid: false,
      status: 'NEEDS_REVIEW',
      checks: {
        hasFourOptions: false,
        hasSingleCorrect: false,
        answerInSource: false,
        explanationMatchesSource: false,
        hasSourceMapping: false,
        hasReason: false,
        noDuplicateOptions: false,
      },
    },
  };
}

function hasRenderableDiagramSvg(value: string | null | undefined): value is string {
  return Boolean(
    value &&
      /<(?:path|line|circle|rect|polygon|ellipse)\b/i.test(value)
  );
}

function attachDiagramSvg(question: Question, diagramSvg: string): void {
  question.diagramSvg = diagramSvg;
  question.illustration = {
    ...question.illustration,
    needsImage: true,
    imageType: question.illustration?.imageType || 'diagram',
    diagramSvg,
    imagePrompt:
      question.illustration?.imagePrompt || `Sơ đồ minh họa cho: ${question.questionText}`,
    caption: question.illustration?.caption || `Minh họa: ${question.topic}`,
  };
}

interface RawRepairedDiagram {
  index?: number;
  diagramPlan?: string;
  diagramSvg?: string;
}

async function repairMissingDiagrams(
  questions: Question[],
  missingIndexes: number[],
  pkg: KnowledgePackage
): Promise<void> {
  const missingQuestions = missingIndexes.map((index) => ({
    index,
    question: questions[index].questionText,
    options: questions[index].options,
    explanation: questions[index].explanation,
    sourceText: questions[index].source.sourceText.slice(0, 1200),
  }));
  const response = await callGeminiWithRetry<RawRepairedDiagram[]>({
    step: 'repair-diagrams',
    timeoutMs: 45000,
    maxRetries: 0,
    fallbackModel: null,
    fn: (ai, model) =>
      ai.models.generateContent({
        model,
        contents: JSON.stringify(missingQuestions),
        config: {
          systemInstruction: `Bạn là chuyên gia tạo sơ đồ SVG cho câu hỏi trắc nghiệm (${pkg.request.subject}: ${pkg.request.topic}).
Với MỖI phần tử đầu vào, trả về đúng một phần tử có cùng index, diagramPlan là mô tả ngắn gọn các điểm và tọa độ (không trình bày suy luận), diagramSvg là SVG hoàn chỉnh tương ứng chính xác với câu hỏi, đáp án và nguồn.
Không được bịa dữ kiện. Dùng viewBox="0 0 420 280"; mọi nét vẽ nằm trong x=[40,380], y=[40,240]. Nhãn điểm đặt lệch 12-16px ra ngoài đỉnh, không đè nét và nằm trong khung; dùng font-family="sans-serif" font-size="14" font-weight="600" fill="#0f172a".
Toán: cạnh thấy stroke="#0f172a" stroke-width="2", cạnh khuất nét đứt stroke-dasharray="5,5", góc vuông có dấu ô vuông nhỏ. Vật lí: mạch điện phải kín, điện trở và nguồn đúng ký hiệu, A/V nằm trong vòng tròn; lực dùng mũi tên từ trọng tâm; quang học có trục và thấu kính đúng ký hiệu. Hóa học: dụng cụ thí nghiệm hoặc công thức cấu tạo đúng liên kết; vòng benzen là lục giác đều có vòng tròn/liên kết đôi. Với xà phòng hóa chất béo, thể hiện đun nóng chất béo + NaOH tạo glycerol và muối natri của axit béo (xà phòng), không vẽ kết tủa sai. Với glucose và thuốc thử Tollens, vẽ bạc kim loại bám thành ống nghiệm, không thay bằng kết tủa bạc lắng đáy. So sánh trùng hợp/trùng ngưng phải nêu monome, mạch polyme và sự tách phân tử nhỏ ở trùng ngưng. Với Fe + CuSO₄, vẽ đồng đỏ nâu bám lên thanh sắt nhúng và dung dịch FeSO₄ xanh lục nhạt. Sinh học: chu trình/cấu trúc có bố cục đối xứng, chú thích rõ.
Với hai góc nội tiếp cùng chắn một cung BC, đặt cả bốn điểm trên cùng đường tròn; hai đỉnh góc nằm cùng phía đối với dây BC, nối mỗi đỉnh với B và C, rồi đánh dấu hai góc bằng nhau (ví dụ ∠BEC và ∠BAC). Không đặt điểm ngoài đường tròn hoặc nối sai cặp dây.
Chỉ dùng phần tử SVG đơn giản path, line, circle, rect, ellipse, polygon, polyline, text, g, defs, marker. Không dùng script, style, image, URL ngoài hoặc animation. Không bỏ diagramSvg, không để chuỗi rỗng. Trả JSON array đúng schema.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                index: { type: Type.INTEGER },
                diagramPlan: { type: Type.STRING },
                diagramSvg: { type: Type.STRING },
              },
              required: ['index', 'diagramPlan', 'diagramSvg'],
            },
          },
        },
      }),
    transform: (result) => {
      if (!result.text) {
        throw new AiServiceError('AI không trả về SVG để vá các hình minh họa còn thiếu.', {
          statusCode: 502,
          code: 'EMPTY_DIAGRAM_REPAIR',
          step: 'repair-diagrams',
          retryable: false,
        });
      }
      const parsed = extractJsonFromText<RawRepairedDiagram[]>(result.text, 'repair-diagrams');
      if (!Array.isArray(parsed)) {
        throw new AiServiceError('Kết quả vá hình minh họa không phải danh sách JSON hợp lệ.', {
          statusCode: 422,
          code: 'INVALID_DIAGRAM_REPAIR',
          step: 'repair-diagrams',
          retryable: false,
        });
      }
      return parsed;
    },
  });

  const repaired = new Map<number, string>();
  for (const item of response) {
    if (
      typeof item.index !== 'number' ||
      !missingIndexes.includes(item.index)
    ) {
      continue;
    }
    const diagramSvg = sanitizeDiagramSvg(item.diagramSvg);
    if (hasRenderableDiagramSvg(diagramSvg)) repaired.set(item.index, diagramSvg);
  }

  for (const index of missingIndexes) {
    const diagramSvg = repaired.get(index);
    if (!diagramSvg) continue;
    attachDiagramSvg(questions[index], diagramSvg);
  }

  const unresolved = missingIndexes.filter(
    (index) => !hasRenderableDiagramSvg(questions[index].diagramSvg)
  );
  if (unresolved.length > 0) {
    throw new AiServiceError(
      `Không thể tạo SVG hợp lệ cho ${unresolved.length} câu hỏi sau một lần tự động vá.`,
      {
        statusCode: 422,
        code: 'DIAGRAM_REPAIR_INCOMPLETE',
        step: 'repair-diagrams',
        retryable: false,
      }
    );
  }

}

export async function generateQuestionsFromKnowledge(
  pkg: KnowledgePackage,
  matrix: ExamMatrix,
  options: {
    targetSlots?: { difficulty: 'easy' | 'medium' | 'hard'; chapterTitle?: string }[];
    excludeQuestionTexts?: string[];
  } = {}
): Promise<Question[]> {
  const count = options.targetSlots ? options.targetSlots.length : pkg.request.questionCount;
  const knowledgeUnitsList = pkg.documentSource.knowledgeUnits
    .map((ku) => {
      const sourceRefIds = getSectionSourceRefIds(pkg, ku.chapter, ku.section, ku.name);
      const sourceNote = sourceRefIds.length > 0 ? ` [Nguồn web: ${sourceRefIds.join(', ')}]` : '';
      return `- [${ku.chapter} | ${ku.section}] ${ku.name}: ${ku.sourceText.slice(0, 200)}${sourceNote}`;
    })
    .join('\n');

  const sourceListText =
    pkg.contentOrigin === 'WEB' && pkg.webSources.length > 0
      ? `\nDANH SÁCH NGUỒN WEB ĐÃ XÁC THỰC (dùng cho trường sourceRefId):\n${pkg.webSources
          .map((s) => `- ${s.id}: ${s.title} (${s.url})`)
          .join('\n')}`
      : '';

  const slotSpecText = options.targetSlots
    ? `Hãy tạo chính xác ${count} câu hỏi bổ sung/thay thế theo phân bổ sau:\n${options.targetSlots
        .map((s, i) => `Câu ${i + 1}: độ khó "${s.difficulty}"${s.chapterTitle ? `, ưu tiên chương "${s.chapterTitle}"` : ''}`)
        .join('\n')}`
    : `Hãy tạo chính xác ${count} câu hỏi với phân bổ độ khó BẮT BUỘC:
- Số câu Dễ (easy): ${matrix.totalEasy}
- Số câu Trung bình (medium): ${matrix.totalMedium}
- Số câu Khó (hard): ${matrix.totalHard}
Phân bổ theo từng chương: ${JSON.stringify(
        matrix.chapterDistributions.map((d) => ({
          chapter: d.chapterTitle,
          total: d.total,
          easy: d.easy,
          medium: d.medium,
          hard: d.hard,
        }))
      )}`;

  const excludeBlock =
    options.excludeQuestionTexts && options.excludeQuestionTexts.length > 0
      ? `\nTUYỆT ĐỐI KHÔNG TRÙNG LẶP hoặc hỏi lại nội dung tương tự các câu hỏi đã có sau đây:\n${options.excludeQuestionTexts
          .map((t, i) => `${i + 1}. ${t}`)
          .join('\n')}`
      : '';

  const userRequest = pkg.request.rawPrompt.trim();
  const requireAllDiagrams =
    Boolean(pkg.request.requireAllDiagrams) ||
    detectRequireAllDiagrams(userRequest, pkg.request.topic, pkg.request.subject);
  const hasExplicitDiagramRequest =
    /(?:đồ\s*thị|biểu\s*đồ|hình\s*học|hình\s*vẽ|sơ\s*đồ|đồ\s*họa|mạch\s*điện|cơ\s*học|quang\s*học|công\s*thức\s*cấu\s*tạo|cấu\s*trúc\s*phân\s*tử|sơ\s*đồ\s*thí\s*nghiệm)/iu.test(
      userRequest
    ) ||
    /\b(?:graph|chart|plot|diagram|geometry|geometric|circuit|mechanics|optics|force diagram|molecular structure|chemical structure|experiment schematic)\b/iu.test(
      userRequest
    );
  const requiresApplication =
    requireAllDiagrams ||
    hasExplicitDiagramRequest ||
    (options.targetSlots
      ? options.targetSlots.some((slot) => slot.difficulty === 'medium' || slot.difficulty === 'hard')
      : matrix.totalMedium + matrix.totalHard > 0);

  const systemInstruction = `Bạn là Chuyên gia Khảo thí thiết kế đề thi trắc nghiệm chuẩn đại học.
Nhiệm vụ: Tạo câu hỏi trắc nghiệm 4 phương án (A, B, C, D) CHỈ DỰA TRÊN tài liệu học tập đã được xác nhận dưới đây.

${requireAllDiagrams
    ? 'CHẾ ĐỘ REQUIRE ALL DIAGRAMS: BẮT BUỘC 100% câu hỏi trong mảng JSON trả về phải có trường diagramSvg là SVG hợp lệ, có ít nhất một phần tử vẽ. TUYỆT ĐỐI KHÔNG để null, thiếu trường hoặc chuỗi rỗng ở bất kỳ câu nào.'
    : ''}

QUY TẮC BẮT BUỘC:
1. Chỉ tạo câu hỏi nằm trong phạm vi kiến thức của tài liệu học tập đã biên soạn. Không tự ý bịa thêm kiến thức ngoài tài liệu.
2. Mỗi câu hỏi có ĐÚNG 4 phương án A, B, C, D khác nhau hoàn toàn về nội dung và ĐÚNG 1 đáp án đúng duy nhất.
3. Phân bổ vị trí đáp án đúng ngẫu nhiên và cân bằng trên toàn bộ đề, lý tưởng khoảng 25% cho mỗi vị trí A, B, C, D; không lặp cùng một chữ cái liên tiếp một cách máy móc.
4. Không dùng phương án phụ thuộc vào thứ tự/chữ cái, ví dụ "Cả A và B đều đúng", "Chỉ A và C đúng", "Tất cả/Không có đáp án nào ở trên", hoặc "All/None of the above". Explanation phải giải thích theo nội dung đáp án, không tham chiếu chữ cái A/B/C/D.
5. Phương án nhiễu phải là các lỗi sai thường gặp của học sinh, có độ dài tương đương đáp án đúng và hợp lý trong cùng ngữ cảnh. Tuyệt đối không dùng các câu vô nghĩa như "Không bao giờ có nghiệm thực", "Không cần tính đạo hàm".
6. ${
    pkg.request.includeExplanation
      ? 'Bắt buộc cung cấp giải thích chi tiết (explanation) thống nhất với đáp án đúng và trích dẫn căn cứ.'
      : 'Cung cấp giải thích ngắn gọn (explanation) nêu rõ đáp án đúng dựa trên đoạn nào.'
  }
7. Trường "sourceText" phải là đoạn nội dung nguyên văn (ít nhất 25 ký tự) trích trực tiếp từ tài liệu học tập làm căn cứ tạo câu hỏi.
8. Trường "generationReason" phải giải thích ngắn gọn câu hỏi này kiểm tra đơn vị kiến thức nào và tại sao quan trọng (ít nhất 20 ký tự).
9. Nếu bộ tài liệu có nguồn Web, trường "sourceRefId" phải là ID của nguồn được liệt kê ngay cạnh đơn vị kiến thức tương ứng; không chọn nguồn khác mục chỉ để điền ID.
10. Với biểu thức toán học, dùng LaTeX inline dạng $...$ khi phù hợp. "tikz_code" chỉ để tương thích chức năng xuất LaTeX, không thay thế "diagramSvg". Mọi câu hỏi có đề cập hình vẽ hoặc cần hình để hiểu/trả lời phải có diagramSvg hợp lệ; câu lý thuyết thuần túy không cần hình phải đặt diagramSvg: null. ${
    hasExplicitDiagramRequest
      ? 'Người dùng yêu cầu hình minh họa: bắt buộc tạo ít nhất một câu vận dụng có hình; mọi câu cần đọc hình để trả lời phải có diagramSvg không null (chỉ có tikz_code là chưa đủ).'
      : 'Chỉ để diagramSvg null với câu lý thuyết không cần hình; không được bỏ hình ở câu hỏi yêu cầu quan sát hoặc suy luận không gian.'
  } Chỉ dùng dữ kiện có trong câu hỏi và tài liệu, không tự thêm điểm, quan hệ, kích thước hay giả thiết làm thay đổi đáp án. Với khối đa diện, khối tròn xoay và bài Oxyz, biểu diễn đúng quan hệ, tên đỉnh và đại lượng được nêu trong đề.
YÊU CẦU KỸ THUẬT CHO TỪNG SVG:
- Trước diagramSvg, điền diagramPlan bằng một bản thiết kế tọa độ ngắn gọn (tọa độ điểm, quan hệ thẳng hàng/vuông góc/đối xứng); chỉ nêu bố cục, không đưa suy luận hay giải thích dài.
- SVG tự chứa, luôn dùng viewBox="0 0 420 280". Tọa độ nét vẽ nằm trong vùng an toàn x=[40,380], y=[40,240]; để vùng ngoài cho nhãn, không cắt đỉnh, nét hoặc chữ.
- Toán phẳng/không gian: cạnh thấy stroke="#0f172a" stroke-width="2"; cạnh khuất của hình chóp, lăng trụ, nón, trụ, cầu bắt buộc stroke-dasharray="5,5". Dấu góc vuông là ô vuông nhỏ đúng tại đỉnh.
- Với hai góc nội tiếp cùng chắn cung BC, đặt bốn điểm trên đường tròn; hai đỉnh góc ở cùng phía dây BC, nối cả hai đỉnh với B và C, thể hiện hai góc bằng nhau (ví dụ ∠BEC và ∠BAC).
- Vật lí: mạch điện phải kín; nguồn dùng một vạch dài và một vạch ngắn, điện trở mắc nối tiếp kín, ampe kế/vôn kế là vòng tròn A/V. Sơ đồ lực có marker mũi tên đúng chiều bắt đầu từ trọng tâm. Quang học có trục chính và thấu kính hội tụ/phân kỳ với ký hiệu hai đầu đúng.
- Hóa học: thể hiện đúng dụng cụ và chiều ống dẫn/khí hoặc cấu tạo phân tử; vòng benzen là lục giác đều có vòng tròn/liên kết đôi bên trong; liên kết đơn/đôi/ba thẳng hàng. Xà phòng hóa chất béo + NaOH khi đun nóng tạo glycerol và muối natri của axit béo; phản ứng Tollens của glucose tạo bạc bám thành ống nghiệm; Fe + CuSO₄ tạo Cu đỏ nâu bám thanh sắt và FeSO₄ lục nhạt; trùng ngưng có tách phân tử nhỏ còn trùng hợp không tách sản phẩm phụ nhỏ.
- Sinh học: chu trình có mũi tên rõ; cấu trúc tế bào/nhiễm sắc thể/ADN cân đối, ADN là xoắn kép đối xứng; tháp sinh thái có tầng và nhãn rõ.
- Nhãn điểm A, B, C, S, O... đặt lệch 12-16px ra ngoài đỉnh, theo hướng ngược tâm hình; không đè cạnh hoặc nằm trong góc hẹp. Nhãn phải nằm trong viewBox và dùng font-family="sans-serif" font-size="14" font-weight="600" fill="#0f172a".
- Chỉ dùng phần tử SVG đơn giản (path, line, circle, rect, ellipse, polygon, polyline, text, g, defs, marker, gradient, stop). Không dùng image, tài nguyên/liên kết ngoài, script, style hoặc animation.
${requireAllDiagrams
    ? 'ĐẶC BIỆT: tất cả câu đều phải có hình riêng phù hợp nội dung; nếu dữ kiện chưa đủ để vẽ đối tượng cụ thể, hãy vẽ sơ đồ khái niệm minh họa đúng nội dung mà không bịa dữ kiện và vẫn trả SVG hợp lệ.'
    : ''}
11. ${
    requiresApplication
      ? 'Với câu Thông hiểu/Vận dụng, không hỏi định nghĩa suông. Hãy tạo câu yêu cầu tính toán hoặc phân tích tình huống cụ thể; riêng Toán có thể cho hàm số cụ thể (ví dụ y = x^3 - 3x + 2) để hỏi cực trị, tọa độ điểm uốn hoặc đồ thị. Chỉ dùng dữ kiện phù hợp với kiến thức đã xác nhận.'
      : 'Với câu Nhận biết, vẫn phải kiểm tra kiến thức cụ thể trong tài liệu, không chép nguyên văn thành câu hỏi.'
  }
11. Ngôn ngữ: ${pkg.request.language}. Đối tượng: ${pkg.request.audience}.`;

  const prompt = `YÊU CẦU GỐC CỦA NGƯỜI DÙNG:
"""
${userRequest}
"""

TÀI LIỆU HỌC TẬP ĐÃ XÁC NHẬN (Chủ đề: ${pkg.topic}):
"""
${pkg.compiledMarkdown.slice(0, 18000)}
"""

CÁC ĐƠN VỊ KIẾN THỨC:
${knowledgeUnitsList}
${sourceListText}

YÊU CẦU SỐ LƯỢNG VÀ ĐỘ KHÓ:
${slotSpecText}
${excludeBlock}

Trả về JSON array gồm đúng ${count} phần tử theo schema. Mỗi phần tử phải có các trường "question", "options" (đúng 4 phần tử), "correct_answer" (khóa A, B, C hoặc D), "explanation", "diagramPlan", "tikz_code" và "diagramSvg" (string nếu thuộc chế độ bắt buộc, nếu không có thể null), cùng metadata nguồn theo schema.`;

  const rawItems = await callGeminiWithRetry<RawGeneratedQuestionItem[]>({
    step: options.targetSlots ? 'repair-questions' : 'generate-questions',
    timeoutMs: 75000,
    maxRetries: 3,
    fn: (ai, model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  minItems: '4',
                  maxItems: '4',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      key: { type: Type.STRING },
                      text: { type: Type.STRING },
                    },
                    required: ['key', 'text'],
                  },
                },
                correct_answer: { type: Type.STRING },
                explanation: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                topic: { type: Type.STRING },
                chapter: { type: Type.STRING },
                section: { type: Type.STRING },
                knowledgeUnit: { type: Type.STRING },
                sourceText: { type: Type.STRING },
                generationReason: { type: Type.STRING },
                sourceRefId: { type: Type.STRING },
                tikz_code: { type: Type.STRING, nullable: true },
                diagramPlan: { type: Type.STRING },
                diagramSvg: { type: Type.STRING, nullable: !requireAllDiagrams },
                illustration: {
                  type: Type.OBJECT,
                  properties: {
                    needsImage: { type: Type.BOOLEAN },
                    imageType: { type: Type.STRING },
                    imagePrompt: { type: Type.STRING },
                    tikzCode: { type: Type.STRING },
                    caption: { type: Type.STRING },
                  },
                },
              },
              required: [
                'question',
                'options',
                'correct_answer',
                'explanation',
                'tikz_code',
                'diagramSvg',
                'difficulty',
                'topic',
                'chapter',
                'section',
                'knowledgeUnit',
                'sourceText',
                'generationReason',
                'diagramPlan',
                ...(pkg.contentOrigin === 'WEB' ? ['sourceRefId'] : []),
              ],
            },
          },
        },
      }),
    transform: (res) => {
      if (!res.text) {
        throw new AiServiceError('Mô hình AI không trả về dữ liệu câu hỏi.', {
          statusCode: 502,
          code: 'EMPTY_QUESTIONS',
          step: 'generate-questions',
          retryable: true,
        });
      }
      const parsed = extractJsonFromText<RawGeneratedQuestionItem[]>(res.text, 'generate-questions');
      if (!Array.isArray(parsed)) {
        throw new AiServiceError('Kết quả sinh câu hỏi không phải là danh sách JSON hợp lệ.', {
          statusCode: 422,
          code: 'INVALID_QUESTIONS_JSON',
          step: 'generate-questions',
          retryable: true,
        });
      }
      return parsed;
    },
  });

  const questions = rawItems.map((item, idx) =>
    mapRawItemToQuestion(item, idx, pkg, requireAllDiagrams)
  );
  if (requireAllDiagrams) {
    const missingDiagramIndexes = rawItems.flatMap((item, index) =>
      hasRenderableDiagramSvg(sanitizeDiagramSvg(item.diagramSvg)) ? [] : [index]
    );
    if (missingDiagramIndexes.length > 0) {
      try {
        await repairMissingDiagrams(questions, missingDiagramIndexes, pkg);
      } catch (error) {
        const allHaveDeterministicFallback = missingDiagramIndexes.every((index) =>
          hasDeterministicDiagramFallback(questions[index].questionText)
        );
        if (!allHaveDeterministicFallback) throw error;
        console.warn(
          '[QuizAI][repair-diagrams] Dùng sơ đồ chuyên biệt sau khi lượt tự động vá thất bại:',
          error instanceof Error ? error.message : String(error)
        );
      }
      for (const index of missingDiagramIndexes) {
        const question = questions[index];
        if (!hasDeterministicDiagramFallback(question.questionText)) continue;
        const fallbackSvg = sanitizeDiagramSvg(
          getMathIllustrationFallback(question.questionText)?.diagramSvg
        );
        if (hasRenderableDiagramSvg(fallbackSvg)) attachDiagramSvg(question, fallbackSvg);
      }
    }
  }
  if (
    hasExplicitDiagramRequest &&
    !questions.some((question) => question.diagramSvg)
  ) {
    console.warn(
      '[QuizAI][generate-questions] Người dùng yêu cầu biểu đồ/hình minh họa nhưng mô hình không trả về diagramSvg hợp lệ.'
    );
  }
  return questions;
}
