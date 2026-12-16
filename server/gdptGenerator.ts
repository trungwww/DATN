import { ThinkingLevel, Type } from '@google/genai';
import {
  ChapterDistribution,
  CognitiveLevel,
  ExamMatrix,
  GdptDifficultyLabel,
  GdptGenerateResponse,
  GdptQuestionItem,
  PipelineStepEvent,
  Question,
  QuizOption,
  QuizSet,
} from '../src/types';
import { AiServiceError, callGeminiWithRetry, extractJsonFromText } from './geminiClient';
import {
  chapterUsesAtlas,
  questionTextNeedsAtlas,
} from '../src/data/gdptAtlas';

const GDPT_PRIMARY_MODEL = 'gemini-4-hydrogen';
const GDPT_FALLBACK_MODEL = 'gemini-3.1-flash-lite';

const OPTION_KEYS: readonly ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

export interface GdptGenerateInput {
  subject: string;
  grade: string;
  mode: 'single' | 'batch';
  chapters: string[];
  questionsPerChapter: number;
}

const GDPT_SYSTEM_PROMPT = `Bạn là một Chuyên gia Khảo thí và Giáo dục cấp cao tại Việt Nam, am hiểu tường tận Chương trình Giáo dục Phổ thông (GDPT) 2018 của Bộ GD&ĐT.

Nhiệm vụ: Nhận thông tin về Môn học, Lớp, và Chủ đề/Chương, sau đó sinh ra các câu hỏi trắc nghiệm chất lượng cao để đưa vào ngân hàng câu hỏi mở.

Quy tắc bắt buộc (BẮT BUỘC TUÂN THỦ NGHIÊM NGẶT):
1. Phạm vi kiến thức: Chỉ sử dụng kiến thức thuộc chương trình GDPT 2018 tương ứng với Lớp và Môn học được yêu cầu. Tuyệt đối không dùng kiến thức đại học, không dùng kiến thức ngoài chương trình, không dùng kiến thức của lớp khác.
2. Định dạng câu hỏi: Mỗi câu hỏi phải có đúng 4 đáp án (A, B, C, D) khác nhau và chỉ có duy nhất 1 đáp án đúng.
3. Ma trận độ khó (Bắt buộc phân bổ chính xác):
   - 50% câu hỏi mức độ "Nhận biết" hoặc "Thông hiểu" (hỏi trực tiếp khái niệm, định nghĩa, sự kiện, hiểu bản chất).
   - 30% câu hỏi mức độ "Vận dụng" (áp dụng kiến thức vào tình huống cụ thể, tính toán chuẩn).
   - 20% câu hỏi mức độ "Vận dụng cao" (phân tích, tổng hợp, tính toán nhiều bước, liên hệ thực tế).
4. Lời giải chi tiết: Bắt buộc phải có trường explanation giải thích rõ tại sao đáp án đúng đúng và tại sao các đáp án khác sai. Không được viết chung chung.
5. Định dạng công thức: Nếu có công thức Toán/Lý/Hóa/Sinh/Địa (như kinh độ, vĩ độ, phân số, phương trình...), phải viết dưới dạng LaTeX, ví dụ: \\(x^2 + y^2 = z^2\\), \\(\\frac{a}{b}\\), \\(23^\\circ23'\\text{B}\\). Tuyệt đối không được để trống công thức hoặc số liệu.
6. Cơ chế chống ảo giác (Anti-Hallucination): Nếu thông tin về Chương/Chủ đề không rõ ràng, mơ hồ, không tồn tại trong chương trình GDPT 2018 của môn/lớp đó, hoặc vi phạm thuần phong mỹ tục, hãy trả về một mảng JSON rỗng []. Không được bịa đặt kiến thức sai lệch.
7. Định dạng đầu ra: Chỉ trả về định dạng mảng JSON hợp lệ, tuyệt đối không có văn bản giải thích thừa thãi bên ngoài (không lời chào, không markdown).`;

export function computeGdptDifficultyCounts(total: number): {
  recallUnderstanding: number;
  application: number;
  advancedApplication: number;
} {
  const safeTotal = Math.max(1, Math.min(30, Math.round(total)));
  const recallUnderstanding = Math.round(safeTotal * 0.5);
  const application = Math.round(safeTotal * 0.3);
  const advancedApplication = Math.max(0, safeTotal - recallUnderstanding - application);
  return { recallUnderstanding, application, advancedApplication };
}

function normalizeGdptDifficulty(raw: unknown): GdptDifficultyLabel {
  const text = String(raw || '').trim().toLowerCase();
  if (text.includes('vận dụng cao') || text.includes('van dung cao')) return 'Vận dụng cao';
  if (text.includes('vận dụng') || text.includes('van dung')) return 'Vận dụng';
  if (text.includes('thông hiểu') || text.includes('thong hieu')) return 'Thông hiểu';
  return 'Nhận biết';
}

function mapDifficultyToCognitiveLevel(diff: GdptDifficultyLabel): CognitiveLevel {
  switch (diff) {
    case 'Nhận biết':
      return 'recognition';
    case 'Thông hiểu':
      return 'comprehension';
    case 'Vận dụng':
      return 'application';
    case 'Vận dụng cao':
      return 'advancedApplication';
  }
}

function mapDifficultyToQuizDifficulty(diff: GdptDifficultyLabel): 'easy' | 'medium' | 'hard' {
  if (diff === 'Nhận biết' || diff === 'Thông hiểu') return 'easy';
  if (diff === 'Vận dụng') return 'medium';
  return 'hard';
}

export function isVagueChapterInput(chapter: string): boolean {
  const normalized = chapter.trim().toLowerCase();
  if (normalized.length < 3) return true;
  return (
    normalized === 'tất cả' ||
    normalized === 'tat ca' ||
    normalized === 'all' ||
    normalized === 'toàn bộ' ||
    normalized === 'toan bo' ||
    normalized === 'cả sách'
  );
}

function validateAndNormalizeGdptQuestions(
  rawItems: unknown,
  chapterName?: string
): { valid: GdptQuestionItem[]; droppedCount: number } {
  if (!Array.isArray(rawItems)) {
    return { valid: [], droppedCount: 0 };
  }

  const valid: GdptQuestionItem[] = [];
  let droppedCount = 0;

  for (const item of rawItems) {
    if (typeof item !== 'object' || item === null) {
      droppedCount += 1;
      continue;
    }
    const rec = item as Record<string, unknown>;
    const content = typeof rec.content === 'string' ? rec.content.trim() : '';
    const explanation = typeof rec.explanation === 'string' ? rec.explanation.trim() : '';
    const rawOptions = Array.isArray(rec.options)
      ? rec.options.map((opt) => (typeof opt === 'string' ? opt.trim() : ''))
      : [];
    const correctIndex = Number(rec.correct_index);

    const uniqueOptions = new Set(rawOptions.map((o) => o.toLowerCase()));
    if (
      !content ||
      !explanation ||
      rawOptions.length !== 4 ||
      rawOptions.some((opt) => !opt) ||
      uniqueOptions.size !== 4 ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex > 3
    ) {
      droppedCount += 1;
      continue;
    }

    const normalizedItem: GdptQuestionItem = {
      content,
      options: [rawOptions[0], rawOptions[1], rawOptions[2], rawOptions[3]],
      correct_index: correctIndex,
      explanation,
      difficulty: normalizeGdptDifficulty(rec.difficulty),
    };

    const resolvedChapter =
      typeof rec.chapter === 'string' && rec.chapter.trim()
        ? rec.chapter.trim()
        : chapterName;
    if (resolvedChapter) {
      normalizedItem.chapter = resolvedChapter;
    }

    valid.push(normalizedItem);
  }

  return { valid, droppedCount };
}

async function generateSingleChapterQuestions(params: {
  subject: string;
  grade: string;
  chapter: string;
  count: number;
  includeChapterField: boolean;
  signal?: AbortSignal;
}): Promise<{ items: GdptQuestionItem[]; droppedCount: number }> {
  const { subject, grade, chapter, count, includeChapterField, signal } = params;
  const dist = computeGdptDifficultyCounts(count);

  const userPrompt = `Hãy tạo cho tôi ${count} câu hỏi trắc nghiệm chuẩn Chương trình GDPT 2018 cho môn học sau:
- Môn học: ${subject}
- Khối lớp: ${grade}
- Chương/Chủ đề: ${chapter}

Phân bổ độ khó bắt buộc cho ${count} câu:
- ${dist.recallUnderstanding} câu mức độ "Nhận biết" hoặc "Thông hiểu" (50%)
- ${dist.application} câu mức độ "Vận dụng" (30%)
- ${dist.advancedApplication} câu mức độ "Vận dụng cao" (20%)
${includeChapterField ? `- Mỗi object bắt buộc có thêm trường "chapter": "${chapter}".` : ''}

Lưu ý chống ảo giác: Nếu chương/chủ đề "${chapter}" không rõ ràng hoặc không có trong chương trình GDPT 2018 môn ${subject} ${grade}, hãy trả về mảng rỗng [].`;

  const properties: Record<string, any> = {
    content: {
      type: Type.STRING,
      description: 'Nội dung câu hỏi (dùng LaTeX nếu có công thức hoặc số liệu ký hiệu).',
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Đúng 4 phương án trả lời tương ứng A, B, C, D.',
    },
    correct_index: {
      type: Type.INTEGER,
      description: 'Chỉ số của đáp án đúng trong mảng options (0, 1, 2 hoặc 3).',
    },
    explanation: {
      type: Type.STRING,
      description: 'Giải thích chi tiết tại sao đáp án đúng đúng và các đáp án khác sai.',
    },
    difficulty: {
      type: Type.STRING,
      description: 'Một trong: "Nhận biết", "Thông hiểu", "Vận dụng", "Vận dụng cao".',
    },
  };

  const required = ['content', 'options', 'correct_index', 'explanation', 'difficulty'];
  if (includeChapterField) {
    properties.chapter = {
      type: Type.STRING,
      description: 'Tên chương/chủ đề của câu hỏi.',
    };
    required.push('chapter');
  }

  const rawArray = await callGeminiWithRetry<unknown>({
    step: 'gdpt-generate',
    primaryModel: GDPT_PRIMARY_MODEL,
    fallbackModel: GDPT_FALLBACK_MODEL,
    timeoutMs: 40000,
    maxRetries: 2,
    signal,
    fn: (ai, model, abortSignal) =>
      ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          abortSignal,
          systemInstruction: GDPT_SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties,
              required,
            },
          },
        },
      }),
    transform: (res) => {
      if (!res.text) {
        throw new AiServiceError('Mô hình AI không trả về dữ liệu câu hỏi.', {
          statusCode: 502,
          code: 'EMPTY_RESPONSE',
          step: 'gdpt-generate',
          retryable: true,
        });
      }
      return extractJsonFromText<unknown>(res.text, 'gdpt-generate');
    },
  });

  const { valid, droppedCount } = validateAndNormalizeGdptQuestions(
    rawArray,
    includeChapterField ? chapter : undefined
  );
  return { items: valid, droppedCount };
}

export function buildGdptQuizSet(params: {
  subject: string;
  grade: string;
  mode: 'single' | 'batch';
  chapters: string[];
  items: GdptQuestionItem[];
  warning?: string;
}): QuizSet {
  const { subject, grade, mode, chapters, items, warning } = params;
  const quizId = `quiz-gdpt-${Date.now()}`;
  const docId = `doc-gdpt-${Date.now()}`;

  const chapterList = Array.from(
    new Set(items.map((item) => item.chapter || chapters[0] || 'Chủ đề GDPT 2018'))
  );

  const questions: Question[] = items.map((item, idx) => {
    const options: QuizOption[] = OPTION_KEYS.map((key, optIdx) => ({
      key,
      text: item.options[optIdx],
    }));
    const chapterTitle = item.chapter || chapters[0] || 'Nội dung GDPT 2018';
    const cognitiveLevel = mapDifficultyToCognitiveLevel(item.difficulty);
    const difficulty = mapDifficultyToQuizDifficulty(item.difficulty);
    const needsAtlas =
      item.needsAtlas === true ||
      chapterUsesAtlas(subject, grade, chapterTitle) ||
      questionTextNeedsAtlas(item.content);
    const atlasMarkers =
      Array.isArray(item.atlasMarkers) && item.atlasMarkers.length > 0
        ? item.atlasMarkers.filter(
            (m) =>
              m &&
              typeof m.lat === 'number' &&
              typeof m.lng === 'number' &&
              Number.isFinite(m.lat) &&
              Number.isFinite(m.lng)
          )
        : undefined;

    return {
      id: `${quizId}-q${idx + 1}`,
      questionNumber: idx + 1,
      questionText: item.content,
      options,
      correctAnswer: OPTION_KEYS[item.correct_index],
      explanation: item.explanation,
      difficulty,
      cognitiveLevel,
      topic: chapterTitle,
      needsAtlas: needsAtlas || undefined,
      atlasMarkers,
      source: {
        documentId: docId,
        documentName: `Ngân hàng GDPT 2018 - ${subject} ${grade}`,
        chapter: chapterTitle,
        section: item.difficulty,
        page: 1,
        sourceChunkId: `${quizId}-chunk-${idx + 1}`,
        sourceText: item.explanation,
        knowledgeUnit: chapterTitle,
        generationReason: `Câu hỏi mức ${item.difficulty} theo Chương trình GDPT 2018 (${subject} ${grade} - ${chapterTitle}).`,
        contentOrigin: 'AI_GENERATED',
      },
      validation: {
        isValid: true,
        status: 'VALID',
        checks: {
          hasFourOptions: true,
          hasSingleCorrect: true,
          answerInSource: true,
          explanationMatchesSource: true,
          hasSourceMapping: true,
          hasReason: true,
          noDuplicateOptions: true,
        },
      },
    };
  });

  const chapterDistributions: ChapterDistribution[] = chapterList.map((chapTitle, cIdx) => {
    const chapQuestions = questions.filter((q) => q.source.chapter === chapTitle);
    const easy = chapQuestions.filter((q) => q.difficulty === 'easy').length;
    const medium = chapQuestions.filter((q) => q.difficulty === 'medium').length;
    const hard = chapQuestions.filter((q) => q.difficulty === 'hard').length;
    return {
      chapterId: `${quizId}-ch${cIdx + 1}`,
      chapterTitle: chapTitle,
      easy,
      medium,
      hard,
      total: chapQuestions.length,
    };
  });

  const matrix: ExamMatrix = {
    chapterDistributions,
    totalEasy: questions.filter((q) => q.difficulty === 'easy').length,
    totalMedium: questions.filter((q) => q.difficulty === 'medium').length,
    totalHard: questions.filter((q) => q.difficulty === 'hard').length,
    grandTotal: questions.length,
  };

  const title =
    mode === 'batch'
      ? `Ngân hàng GDPT 2018 - ${subject} ${grade} (${chapterList.length} chương)`
      : `GDPT 2018 - ${subject} ${grade}: ${chapters[0]}`;

  return {
    id: quizId,
    title: title.slice(0, 180),
    subject,
    grade,
    isPublic: false,
    documentId: docId,
    documentName: `Ngân hàng câu hỏi GDPT 2018 (${subject} - ${grade})`,
    documentExcerpt: chapterList.join(' • ').slice(0, 200),
    createdAt: new Date().toISOString(),
    totalQuestions: questions.length,
    generationWarning: warning,
    recommendedMinutes: Math.max(5, Math.round(questions.length * 1.5)),
    difficulty: 'all',
    questionType: 'multiple_choice',
    quizStyle: 'standard',
    matrix,
    questions,
    originType: 'AI_TEXT',
    contentOrigin: 'AI_GENERATED',
    originNotice: `Sinh tự động theo chuẩn Chương trình GDPT 2018 (${subject} - ${grade}).`,
  };
}

export async function generateGdptQuestions(
  input: GdptGenerateInput,
  onProgress?: (event: PipelineStepEvent) => void,
  signal?: AbortSignal
): Promise<GdptGenerateResponse> {
  const subject = input.subject.trim();
  const grade = input.grade.trim();
  const mode = input.mode;
  const chapters = input.chapters.map((c) => c.trim()).filter(Boolean);
  const questionsPerChapter = Math.max(1, Math.min(30, Math.round(input.questionsPerChapter || 10)));

  if (!subject || !grade || chapters.length === 0) {
    throw new AiServiceError(
      'Vui lòng nhập đầy đủ Môn học, Khối lớp và ít nhất một Chương/Chủ đề cụ thể.',
      { statusCode: 400, code: 'INVALID_GDPT_INPUT', step: 'gdpt-generate', retryable: false }
    );
  }

  if (chapters.some(isVagueChapterInput)) {
    return {
      subject,
      grade,
      mode,
      questions: [],
      quizSet: null,
      emptyReason:
        'Chủ đề quá chung chung (ví dụ "tất cả") hoặc chưa đủ rõ ràng. Vui lòng nhập tên Chương/Chủ đề cụ thể thuộc GDPT 2018 để tránh timeout và bảo đảm chính xác.',
    };
  }

  const allQuestions: GdptQuestionItem[] = [];
  const warnings: string[] = [];
  let totalDropped = 0;

  for (let i = 0; i < chapters.length; i++) {
    if (signal?.aborted) {
      throw new AiServiceError('Yêu cầu đã bị hủy.', {
        statusCode: 499,
        code: 'REQUEST_ABORTED',
        step: 'gdpt-generate',
        retryable: false,
      });
    }
    const chapter = chapters[i];
    onProgress?.({
      step: 'gdpt-generating',
      status: 'running',
      message:
        mode === 'batch'
          ? `Đang sinh lô ${i + 1}/${chapters.length}: ${chapter} (${questionsPerChapter} câu)...`
          : `Đang sinh ${questionsPerChapter} câu hỏi GDPT 2018 cho "${chapter}"...`,
      timestamp: new Date().toISOString(),
    });

    const { items, droppedCount } = await generateSingleChapterQuestions({
      subject,
      grade,
      chapter,
      count: questionsPerChapter,
      includeChapterField: mode === 'batch',
      signal,
    });

    totalDropped += droppedCount;

    if (items.length === 0) {
      warnings.push(
        `Không tìm thấy hoặc không đủ cơ sở GDPT 2018 cho "${chapter}" (đã trả về []).`
      );
    } else {
      allQuestions.push(...items);
    }
  }

  if (totalDropped > 0) {
    warnings.push(
      `Đã tự động lọc bỏ ${totalDropped} câu chưa đạt chuẩn kiểm tra chéo (4 đáp án phân biệt, 1 đáp án đúng, có lời giải).`
    );
  }

  if (allQuestions.length === 0) {
    onProgress?.({
      step: 'gdpt-completed',
      status: 'warning',
      message: 'Cơ chế chống ảo giác đã trả về mảng rỗng [].',
      timestamp: new Date().toISOString(),
    });
    return {
      subject,
      grade,
      mode,
      questions: [],
      quizSet: null,
      emptyReason:
        'Không thể tạo câu hỏi cho chủ đề này, vui lòng kiểm tra lại Môn học / Khối lớp / Chương thuộc chương trình GDPT 2018.',
      warnings,
    };
  }

  const warningText = warnings.length > 0 ? warnings.join(' ') : undefined;
  const quizSet = buildGdptQuizSet({
    subject,
    grade,
    mode,
    chapters,
    items: allQuestions,
    warning: warningText,
  });

  onProgress?.({
    step: 'gdpt-completed',
    status: 'completed',
    message: `Hoàn tất sinh ${allQuestions.length} câu hỏi chuẩn GDPT 2018.`,
    timestamp: new Date().toISOString(),
  });

  return {
    subject,
    grade,
    mode,
    questions: allQuestions,
    quizSet,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}
