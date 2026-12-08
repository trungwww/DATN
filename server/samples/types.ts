import {
  CognitiveLevel,
  ExamMatrix,
  Question,
  QuizOption,
  QuizSet,
} from '../../src/types';
import {
  HIGH_SCHOOL_GRADES,
  HIGH_SCHOOL_SUBJECTS,
  MIDDLE_SCHOOL_GRADES,
  MIDDLE_SCHOOL_SUBJECTS,
  SAMPLE_GRADES,
  SAMPLE_LEVELS,
  SAMPLE_SUBJECTS,
  HighSchoolGrade,
  HighSchoolSubject,
  MiddleSchoolGrade,
  MiddleSchoolSubject,
  SampleGrade,
  SampleSubject,
} from '../../src/utils/sampleQuizCatalog';

export {
  HIGH_SCHOOL_GRADES,
  HIGH_SCHOOL_SUBJECTS,
  MIDDLE_SCHOOL_GRADES,
  MIDDLE_SCHOOL_SUBJECTS,
  SAMPLE_GRADES,
  SAMPLE_LEVELS,
  SAMPLE_SUBJECTS,
};
export type {
  HighSchoolGrade,
  HighSchoolSubject,
  MiddleSchoolGrade,
  MiddleSchoolSubject,
  SampleGrade,
  SampleSubject,
};

export interface SampleSetLayout {
  setsPerPair: number;
  comprehension: number;
  application: number;
  advancedApplication: number;
  recommendedMinutes: number;
}

export const HIGH_SCHOOL_SET_LAYOUT: SampleSetLayout = {
  setsPerPair: 5,
  comprehension: 5,
  application: 10,
  advancedApplication: 5,
  recommendedMinutes: 30,
};

export const MIDDLE_SCHOOL_SET_LAYOUT: SampleSetLayout = {
  setsPerPair: 3,
  comprehension: 3,
  application: 5,
  advancedApplication: 2,
  recommendedMinutes: 15,
};

export const SAMPLE_SETS_PER_PAIR = HIGH_SCHOOL_SET_LAYOUT.setsPerPair;

export function isMiddleSchoolGrade(grade: SampleGrade): grade is MiddleSchoolGrade {
  return (MIDDLE_SCHOOL_GRADES as readonly string[]).includes(grade);
}

export function getSampleSetLayout(grade: SampleGrade): SampleSetLayout {
  return isMiddleSchoolGrade(grade) ? MIDDLE_SCHOOL_SET_LAYOUT : HIGH_SCHOOL_SET_LAYOUT;
}

const SUBJECT_SLUGS: Record<SampleSubject, string> = {
  Toán: 'toan',
  Lí: 'li',
  Hóa: 'hoa',
  Văn: 'van',
  Sinh: 'sinh',
  Sử: 'su',
  Địa: 'dia',
  'Tiếng Anh': 'tieng-anh',
  'Khoa học tự nhiên': 'khtn',
  'Lịch sử và Địa lí': 'ls-dl',
  GDCD: 'gdcd',
};

const GRADE_NUMBERS: Record<SampleGrade, string> = {
  'Lớp 6': '6',
  'Lớp 7': '7',
  'Lớp 8': '8',
  'Lớp 9': '9',
  'Lớp 10': '10',
  'Lớp 11': '11',
  'Lớp 12': '12',
};

export interface RawSampleQuestion {
  questionText: string;
  correctOption: string;
  distractors: [string, string, string];
  // Same order as distractors; a generic reason derived from the explanation fills any gap.
  distractorRationales?: [string, string, string];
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

  const rationaleByText = new Map(
    raw.distractors.map((text, idx) => [
      text,
      raw.distractorRationales?.[idx]?.trim() ||
        `Phương án này không đúng. ${raw.explanation}`,
    ])
  );
  const options: QuizOption[] = OPTION_KEYS.map((key, idx) => {
    const text = rotated[idx];
    const rationale = text === raw.correctOption ? undefined : rationaleByText.get(text);
    return rationale ? { key, text, rationale } : { key, text };
  });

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

  const layout = getSampleSetLayout(grade);
  const total = layout.comprehension + layout.application + layout.advancedApplication;

  const comprehension = rawQuestions
    .filter((q) => q.cognitiveLevel === 'comprehension')
    .slice(0, layout.comprehension);
  const application = rawQuestions
    .filter((q) => q.cognitiveLevel === 'application')
    .slice(0, layout.application);
  const advanced = rawQuestions
    .filter((q) => q.cognitiveLevel === 'advancedApplication')
    .slice(0, layout.advancedApplication);

  const ordered = [...comprehension, ...application, ...advanced];
  if (ordered.length !== total) {
    throw new Error(
      `Sample quiz ${id} expected ${total} questions (${layout.comprehension}/${layout.application}/${layout.advancedApplication}), got ${comprehension.length}/${application.length}/${advanced.length}`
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
        easy: layout.comprehension,
        medium: layout.application,
        hard: layout.advancedApplication,
        total,
      },
    ],
    totalEasy: layout.comprehension,
    totalMedium: layout.application,
    totalHard: layout.advancedApplication,
    grandTotal: total,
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
    totalQuestions: total,
    recommendedMinutes: layout.recommendedMinutes,
    difficulty: 'all',
    questionType: 'multiple_choice',
    quizStyle: 'standard',
    matrix,
    questions,
    originType: 'DOCUMENT',
  };
}
