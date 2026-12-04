import {
  CognitiveLevel,
  ExamMatrix,
  Question,
  QuizOption,
  QuizSet,
} from '../../src/types';

export const SAMPLE_SUBJECTS = [
  'Toán',
  'Lí',
  'Hóa',
  'Văn',
  'Sinh',
  'Sử',
  'Địa',
  'GDCD',
] as const;

export type SampleSubject = (typeof SAMPLE_SUBJECTS)[number];

export const SAMPLE_GRADES = ['Lớp 10', 'Lớp 11', 'Lớp 12'] as const;
export type SampleGrade = (typeof SAMPLE_GRADES)[number];

export const SAMPLE_SETS_PER_PAIR = 5;

const SUBJECT_SLUGS: Record<SampleSubject, string> = {
  Toán: 'toan',
  Lí: 'li',
  Hóa: 'hoa',
  Văn: 'van',
  Sinh: 'sinh',
  Sử: 'su',
  Địa: 'dia',
  GDCD: 'gdcd',
};

const GRADE_NUMBERS: Record<SampleGrade, string> = {
  'Lớp 10': '10',
  'Lớp 11': '11',
  'Lớp 12': '12',
};

export interface RawSampleQuestion {
  questionText: string;
  correctOption: string;
  distractors: [string, string, string];
  explanation: string;
  topic: string;
  cognitiveLevel: 'comprehension' | 'application' | 'advancedApplication';
}

const OPTION_KEYS: readonly ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

export function buildQuestion(
  quizId: string,
  questionNumber: number,
  raw: RawSampleQuestion,
  subject: SampleSubject,
  grade: SampleGrade
): Question {
  const difficulty: 'easy' | 'medium' | 'hard' =
    raw.cognitiveLevel === 'comprehension'
      ? 'easy'
      : raw.cognitiveLevel === 'application'
        ? 'medium'
        : 'hard';

  // Deterministic rotation so correct answers distribute evenly across A, B, C, D
  const allTexts = [raw.correctOption, ...raw.distractors];
  const shift = (questionNumber - 1) % 4;
  const rotated = allTexts.map((_, idx) => allTexts[(idx + 4 - shift) % 4]);
  const correctIdx = rotated.indexOf(raw.correctOption);
  const correctAnswer = OPTION_KEYS[correctIdx >= 0 ? correctIdx : 0];

  const options: QuizOption[] = OPTION_KEYS.map((key, idx) => ({
    key,
    text: rotated[idx],
  }));

  const levelLabel =
    raw.cognitiveLevel === 'comprehension'
      ? 'Thông hiểu'
      : raw.cognitiveLevel === 'application'
        ? 'Vận dụng'
        : 'Vận dụng cao';

  return {
    id: `${quizId}-q${questionNumber}`,
    questionNumber,
    questionText: raw.questionText,
    options,
    correctAnswer,
    explanation: raw.explanation,
    difficulty,
    cognitiveLevel: raw.cognitiveLevel as CognitiveLevel,
    topic: raw.topic,
    source: {
      documentId: `sample-doc-${SUBJECT_SLUGS[subject]}-${GRADE_NUMBERS[grade]}`,
      documentName: `Ngân hàng đề chuẩn ${subject} ${grade}`,
      chapter: raw.topic,
      section: levelLabel,
      page: 1,
      sourceChunkId: `${quizId}-chunk-${questionNumber}`,
      sourceText: raw.explanation,
      knowledgeUnit: raw.topic,
      generationReason: `Câu hỏi mức ${levelLabel} thuộc chuyên đề ${raw.topic} (${subject} ${grade}).`,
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
        noDuplicateOptions: new Set(rotated).size === 4,
      },
    },
  };
}

export function buildSampleQuizSet(
  subject: SampleSubject,
  grade: SampleGrade,
  setNumber: number,
  rawQuestions: RawSampleQuestion[]
): QuizSet {
  const subjectSlug = SUBJECT_SLUGS[subject];
  const gradeNum = GRADE_NUMBERS[grade];
  const id = `sample-${subjectSlug}-${gradeNum}-0${setNumber}`;
  const title = `Đề luyện tập chuẩn số ${setNumber} - ${subject} ${gradeNum}`;

  const comprehension = rawQuestions.filter((q) => q.cognitiveLevel === 'comprehension').slice(0, 5);
  const application = rawQuestions.filter((q) => q.cognitiveLevel === 'application').slice(0, 10);
  const advanced = rawQuestions
    .filter((q) => q.cognitiveLevel === 'advancedApplication')
    .slice(0, 5);

  const ordered = [...comprehension, ...application, ...advanced];
  if (ordered.length !== 20) {
    throw new Error(
      `Sample quiz ${id} expected 20 questions (5/10/5), got ${comprehension.length}/${application.length}/${advanced.length}`
    );
  }

  const questions = ordered.map((item, idx) =>
    buildQuestion(id, idx + 1, item, subject, grade)
  );

  const matrix: ExamMatrix = {
    chapterDistributions: [
      {
        chapterId: `${id}-ch1`,
        chapterTitle: `Tổng hợp kiến thức trọng tâm ${subject} ${grade}`,
        easy: 5,
        medium: 10,
        hard: 5,
        total: 20,
      },
    ],
    totalEasy: 5,
    totalMedium: 10,
    totalHard: 5,
    grandTotal: 20,
  };

  return {
    id,
    title,
    subject,
    grade,
    isPublic: true,
    isSample: true,
    attemptCount: 0,
    documentName: `Kho đề chuẩn ${subject} ${grade}`,
    createdAt: `2026-01-01T00:0${setNumber}:00.000Z`,
    totalQuestions: 20,
    recommendedMinutes: 30,
    difficulty: 'all',
    questionType: 'multiple_choice',
    quizStyle: 'standard',
    matrix,
    questions,
    originType: 'DOCUMENT',
  };
}
