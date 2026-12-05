import { ThinkingLevel, Type } from '@google/genai';
import {
  DifficultyDistribution,
  DifficultyLevel,
  ParsedQuizRequest,
} from '../../src/types';
import {
  AI_MODEL,
  AiServiceError,
  callGeminiWithRetry,
  extractJsonFromText,
} from '../geminiClient';
import { saveAiRequest } from '../storage';
import { normalizeQuizTitle } from '../../src/utils/quizTitle';

export interface ParseRequestInput {
  rawPrompt: string;
  quizTitle?: string;
  difficultyMode?: DifficultyLevel;
}

interface RawAiParsedResponse {
  quizTitle?: string;
  topic?: string;
  subject?: string;
  audience?: string;
  questionCount?: number;
  difficultyMode?: 'easy' | 'medium' | 'hard' | 'all';
  difficulty?: {
    easy?: number;
    medium?: number;
    hard?: number;
  };
  knowledgeAreas?: string[];
  focusChapters?: string[];
  language?: string;
  includeExplanation?: boolean;
  needsWebResearch?: boolean;
}

export function balanceDifficultyDistribution(
  total: number,
  mode: DifficultyLevel,
  suggested?: Partial<DifficultyDistribution>
): DifficultyDistribution {
  const safeTotal = Math.max(1, Math.min(50, Math.round(total)));

  if (
    suggested &&
    typeof suggested.easy === 'number' &&
    typeof suggested.medium === 'number' &&
    typeof suggested.hard === 'number'
  ) {
    const e = Math.max(0, Math.round(suggested.easy));
    const m = Math.max(0, Math.round(suggested.medium));
    const h = Math.max(0, Math.round(suggested.hard));
    const sum = e + m + h;

    if (sum === safeTotal) {
      return { easy: e, medium: m, hard: h };
    }
    if (sum > 0) {
      let scaledE = Math.round((e / sum) * safeTotal);
      let scaledM = Math.round((m / sum) * safeTotal);
      let scaledH = safeTotal - scaledE - scaledM;
      if (scaledH < 0) {
        scaledM = Math.max(0, scaledM + scaledH);
        scaledH = safeTotal - scaledE - scaledM;
      }
      if (scaledE + scaledM + scaledH === safeTotal && scaledE >= 0 && scaledM >= 0 && scaledH >= 0) {
        return { easy: scaledE, medium: scaledM, hard: scaledH };
      }
    }
  }

  let easy = 0;
  let medium = 0;
  let hard = 0;

  if (mode === 'easy') {
    easy = Math.round(safeTotal * 0.65);
    medium = Math.round(safeTotal * 0.25);
    hard = safeTotal - easy - medium;
  } else if (mode === 'hard') {
    hard = Math.round(safeTotal * 0.55);
    medium = Math.round(safeTotal * 0.3);
    easy = safeTotal - hard - medium;
  } else {
    // Balanced distribution for 'medium' or 'all'
    easy = Math.round(safeTotal * 0.3);
    medium = Math.round(safeTotal * 0.45);
    hard = safeTotal - easy - medium;
  }

  // Clamp any rounding edge cases
  if (easy < 0) easy = 0;
  if (medium < 0) medium = 0;
  if (hard < 0) hard = 0;
  const diff = safeTotal - (easy + medium + hard);
  medium = Math.max(0, medium + diff);

  return { easy, medium, hard };
}

export function detectRequireAllDiagrams(...values: (string | undefined)[]): boolean {
  const prompt = values.filter(Boolean).join(' ');
  const explicitDiagramRequest =
    /tất cả\s+(?:các\s+)?câu.{0,40}(?:hình|sơ\s*đồ)|mọi\s+câu.{0,40}(?:hình|sơ\s*đồ)|100\s*%\s*(?:câu.{0,20})?(?:có\s+)?(?:hình|sơ\s*đồ)|kèm\s+hình\s*vẽ(?:\s+minh\s*họa)?|có\s+sơ\s*đồ/iu.test(
      prompt
    );
  const geometrySubject =
    /toán.{0,30}hình\s*học|hình\s*học|geometry|geometric/iu.test(
      prompt
    );

  return explicitDiagramRequest || geometrySubject;
}

function getRequestedQuestionCount(rawPrompt: string, aiQuestionCount?: number): number {
  const directCount = rawPrompt.match(
    /(\d+)\s*(?:câu(?:\s*hỏi)?|questions?)(?!\s*(?:dễ|trung\s*bình|khó|easy|medium|hard))/iu
  );
  if (directCount) {
    return Math.max(1, Math.min(50, Math.round(Number(directCount[1]))));
  }

  const difficultyCounts = Array.from(
    rawPrompt.matchAll(
      /(?:(\d+)\s*(?:câu(?:\s*hỏi)?\s*)?(?:dễ|trung\s*bình|khó|easy|medium|hard)|(?:dễ|trung\s*bình|khó|easy|medium|hard)\s*[:=]?\s*(\d+))/giu
    ),
    (match) => Number(match[1] || match[2])
  );
  const distributionTotal = difficultyCounts.reduce((total, count) => total + count, 0);
  const numberWords =
    '(?:không|một|mốt|hai|ba|bốn|tư|năm|lăm|sáu|bảy|tám|chín|mười|mươi|chục|trăm)';
  const hasWrittenQuestionCount = new RegExp(
    `(?:${numberWords}\\s+){1,3}(?:câu(?:\\s+hỏi)?|questions?)`,
    'iu'
  ).test(rawPrompt);
  const requestedCount =
    distributionTotal > 0
      ? distributionTotal
      : hasWrittenQuestionCount &&
          typeof aiQuestionCount === 'number' &&
          Number.isFinite(aiQuestionCount) &&
          aiQuestionCount > 0
        ? aiQuestionCount
        : 10;

  return Math.max(1, Math.min(50, Math.round(requestedCount)));
}

export function normalizeParsedRequest(
  raw: RawAiParsedResponse,
  input: ParseRequestInput
): ParsedQuizRequest {
  const trimmedPrompt = input.rawPrompt.trim();
  const topic = normalizeQuizTitle(raw.topic || trimmedPrompt).slice(0, 120);
  const subject = (raw.subject || topic).trim();
  const audience = (raw.audience || 'Học sinh / Sinh viên').trim();

  const questionCount = getRequestedQuestionCount(trimmedPrompt, raw.questionCount);

  const effectiveMode: DifficultyLevel =
    input.difficultyMode && input.difficultyMode !== 'all'
      ? input.difficultyMode
      : raw.difficultyMode || 'medium';

  const useSuggestedDist =
    !(input.difficultyMode && input.difficultyMode !== 'all' && input.difficultyMode !== raw.difficultyMode);

  const difficulty = balanceDifficultyDistribution(
    questionCount,
    effectiveMode,
    useSuggestedDist ? raw.difficulty : undefined
  );

  const rawAreas = Array.isArray(raw.knowledgeAreas)
    ? raw.knowledgeAreas.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const knowledgeAreas =
    rawAreas.length > 0
      ? Array.from(new Set(rawAreas)).slice(0, 8)
      : [
          `Khái niệm nền tảng về ${topic}`,
          `Nguyên lý và cấu trúc cốt lõi`,
          `Ứng dụng và bài tập thực tiễn`,
        ];

  const rawFocus = Array.isArray(raw.focusChapters)
    ? raw.focusChapters.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const focusChapters = rawFocus.length > 0 ? rawFocus : knowledgeAreas;

  const quizTitle =
    normalizeQuizTitle(input.quizTitle || '') ||
    normalizeQuizTitle(raw.quizTitle || '') ||
    `Đề trắc nghiệm: ${topic}`;
  const requireAllDiagrams = detectRequireAllDiagrams(
    trimmedPrompt,
    topic,
    subject
  );

  return {
    id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    quizTitle,
    rawPrompt: trimmedPrompt,
    topic,
    subject,
    audience,
    questionCount,
    requireAllDiagrams,
    difficultyMode: effectiveMode,
    difficulty,
    knowledgeAreas,
    focusChapters,
    language: (raw.language || 'Tiếng Việt').trim(),
    optionsCount: 4,
    includeExplanation: raw.includeExplanation !== false,
    // Tạm thời tắt Web Research để tránh lỗi 429
    needsWebResearch: false,
    createdAt: new Date().toISOString(),
  };
}

export async function parseUserRequest(input: ParseRequestInput): Promise<ParsedQuizRequest> {
  const promptText = (input.rawPrompt || '').trim();
  if (!promptText || promptText.length < 2) {
    throw new AiServiceError('Vui lòng nhập yêu cầu hoặc chủ đề muốn tạo đề trắc nghiệm.', {
      statusCode: 400,
      code: 'EMPTY_PROMPT',
      step: 'parse-request',
      retryable: false,
    });
  }

  const systemInstruction = `Bạn là chuyên gia phân tích yêu cầu khảo thí và thiết kế chương trình đào tạo.
Nhiệm vụ: Phân tích yêu cầu ngôn ngữ tự nhiên của người dùng thành cấu hình chuẩn để hệ thống nghiên cứu kiến thức và tạo đề trắc nghiệm.

Quy tắc bắt buộc:
1. Hiểu linh hoạt mọi kiểu yêu cầu (ngắn như "Python", trung bình hoặc chi tiết với tỷ lệ câu dễ/trung bình/khó).
2. Đọc kỹ yêu cầu gốc và lấy chính xác tổng số câu người dùng muốn tạo từ các cách diễn đạt như "5 câu", "tạo cho tôi 12 câu", "khoảng 20 câu". Không nhầm số lớp, năm học, chương hoặc các con số khác với số câu.
3. Nếu có tổng số câu rõ ràng, questionCount phải bằng tổng đó; nếu đồng thời có phân bổ theo độ khó, giữ phân bổ nếu tổng khớp, nếu không thì phân bổ lại để đúng tổng.
4. Nếu chỉ nêu số lượng theo từng mức độ (ví dụ: "10 câu dễ, 10 câu trung bình, 5 câu khó") mà không nêu tổng, đặt questionCount bằng tổng các mức đó.
5. Nếu người dùng KHÔNG nêu số câu cụ thể, mặc định questionCount = 10.
6. Nếu người dùng KHÔNG nêu phân bổ độ khó, tự đề xuất phân bổ hợp lý sao cho easy + medium + hard = questionCount.
7. Nếu người dùng KHÔNG nêu phạm vi kiến thức chi tiết, tự đề xuất 4-6 mảng kiến thức trọng tâm chuẩn học thuật cho chủ đề đó.
8. Đặt needsWebResearch = false theo mặc định.
9. Trả về JSON hợp lệ theo schema.`;

  const userContext = `Yêu cầu gốc của người dùng: "${promptText}"
${input.quizTitle ? `Tên bộ đề người dùng nhập: "${input.quizTitle}"` : ''}
${input.difficultyMode ? `Độ khó người dùng chọn bổ sung: ${input.difficultyMode}` : ''}`;

  const parsed = await callGeminiWithRetry<RawAiParsedResponse>({
    step: 'parse-request',
    timeoutMs: 45000,
    maxRetries: 2,
    fn: (ai, model) =>
      ai.models.generateContent({
        model,
        contents: userContext,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              quizTitle: { type: Type.STRING, description: 'Tên đề thi ngắn gọn, học thuật.' },
              topic: { type: Type.STRING, description: 'Chủ đề chính của đề thi.' },
              subject: { type: Type.STRING, description: 'Môn học hoặc lĩnh vực chuyên môn.' },
              audience: { type: Type.STRING, description: 'Đối tượng người học (ví dụ: Sinh viên năm nhất).' },
              questionCount: {
                type: Type.INTEGER,
                description: 'Tổng số câu mà người dùng yêu cầu; mặc định 10 nếu không nêu, giới hạn 1-50.',
              },
              difficultyMode: {
                type: Type.STRING,
                description: 'Một trong: easy, medium, hard, all.',
              },
              difficulty: {
                type: Type.OBJECT,
                properties: {
                  easy: { type: Type.INTEGER },
                  medium: { type: Type.INTEGER },
                  hard: { type: Type.INTEGER },
                },
                required: ['easy', 'medium', 'hard'],
              },
              knowledgeAreas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Danh sách 4-6 mảng kiến thức hoặc chương trọng tâm.',
              },
              focusChapters: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Các phần kiến thức được người dùng nhấn mạnh nếu có.',
              },
              language: { type: Type.STRING, description: 'Ngôn ngữ của đề thi (ví dụ: Tiếng Việt).' },
              includeExplanation: { type: Type.BOOLEAN },
              needsWebResearch: { type: Type.BOOLEAN },
            },
            required: [
              'quizTitle',
              'topic',
              'subject',
              'audience',
              'questionCount',
              'difficulty',
              'knowledgeAreas',
              'language',
              'includeExplanation',
            ],
          },
        },
      }),
    transform: (res) => {
      if (!res.text) {
        throw new AiServiceError('Mô hình AI không trả về dữ liệu phân tích yêu cầu.', {
          statusCode: 502,
          code: 'EMPTY_RESPONSE',
          step: 'parse-request',
          retryable: true,
        });
      }
      return extractJsonFromText<RawAiParsedResponse>(res.text, 'parse-request');
    },
  });

  const normalized = normalizeParsedRequest(parsed, input);
  await saveAiRequest(normalized);
  return normalized;
}
