import {
  CognitiveLevel,
  CognitiveLevelDistribution,
  DocumentChapter,
  DifficultyLevel,
  ExamMatrix,
  ChapterDistribution,
  MAX_DOCUMENT_QUESTION_COUNT,
} from '../types';

const cognitiveLevels: CognitiveLevel[] = [
  'recognition',
  'comprehension',
  'application',
  'advancedApplication',
];

export function getCognitiveQuestionCount(
  distribution: CognitiveLevelDistribution
): number {
  return cognitiveLevels.reduce((total, level) => total + distribution[level], 0);
}

export function isValidCognitiveLevelDistribution(
  value: unknown
): value is CognitiveLevelDistribution {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const distribution = value as Record<string, unknown>;
  if (
    !cognitiveLevels.every(
      (level) =>
        Number.isSafeInteger(distribution[level]) &&
        Number(distribution[level]) >= 0
    )
  ) {
    return false;
  }
  const total = cognitiveLevels.reduce(
    (sum, level) => sum + Number(distribution[level]),
    0
  );
  return total > 0 && total <= MAX_DOCUMENT_QUESTION_COUNT;
}

export function buildExamMatrixFromCognitiveDistribution(
  chapters: DocumentChapter[],
  distribution: CognitiveLevelDistribution
): ExamMatrix {
  const totalQuestions = getCognitiveQuestionCount(distribution);
  const matrixChapters =
    chapters.length > 0
      ? chapters
      : [
          {
            id: 'document',
            chapterNumber: 1,
            title: 'Toàn bộ tài liệu',
            pageStart: 1,
            pageEnd: 1,
            sections: [],
          },
        ];
  const chapterCount = matrixChapters.length;
  const basePerChapter = Math.floor(totalQuestions / chapterCount);
  const remainder = totalQuestions % chapterCount;
  const rows: ChapterDistribution[] = matrixChapters.map((chapter, index) => ({
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    easy: 0,
    medium: 0,
    hard: 0,
    total: basePerChapter + (index < remainder ? 1 : 0),
  }));
  const allocated = rows.map(() => 0);

  const levelColumns: Record<CognitiveLevel, keyof Pick<ChapterDistribution, 'easy' | 'medium' | 'hard'>> = {
    recognition: 'easy',
    comprehension: 'medium',
    application: 'hard',
    advancedApplication: 'hard',
  };

  for (const level of cognitiveLevels) {
    for (let count = 0; count < distribution[level]; count += 1) {
      let selectedIndex = -1;
      for (let index = 0; index < rows.length; index += 1) {
        if (allocated[index] >= rows[index].total) continue;
        if (
          selectedIndex === -1 ||
          rows[index][levelColumns[level]] < rows[selectedIndex][levelColumns[level]] ||
          (rows[index][levelColumns[level]] === rows[selectedIndex][levelColumns[level]] &&
            allocated[index] < allocated[selectedIndex])
        ) {
          selectedIndex = index;
        }
      }
      if (selectedIndex === -1) break;
      rows[selectedIndex][levelColumns[level]] += 1;
      allocated[selectedIndex] += 1;
    }
  }

  const totalEasy = rows.reduce((total, row) => total + row.easy, 0);
  const totalMedium = rows.reduce((total, row) => total + row.medium, 0);
  const totalHard = rows.reduce((total, row) => total + row.hard, 0);
  return {
    chapterDistributions: rows,
    totalEasy,
    totalMedium,
    totalHard,
    grandTotal: totalQuestions,
  };
}

/**
 * Creates the Exam Matrix / Blueprint
 */
export function buildExamMatrix(
  chapters: DocumentChapter[],
  totalQuestions: number,
  difficulty: DifficultyLevel
): ExamMatrix {
  const chapterCount = Math.max(1, chapters.length);
  const basePerChapter = Math.floor(totalQuestions / chapterCount);
  const remainder = totalQuestions % chapterCount;

  const distributions: ChapterDistribution[] = chapters.map((chap, idx) => {
    const chapterTotal = basePerChapter + (idx < remainder ? 1 : 0);

    let easy = 0;
    let medium = 0;
    let hard = 0;

    if (difficulty === 'easy') {
      easy = Math.round(chapterTotal * 0.7);
      medium = Math.round(chapterTotal * 0.25);
      hard = chapterTotal - easy - medium;
    } else if (difficulty === 'hard') {
      hard = Math.round(chapterTotal * 0.6);
      medium = Math.round(chapterTotal * 0.3);
      easy = chapterTotal - hard - medium;
    } else {
      // Default: Medium / Balanced
      easy = Math.round(chapterTotal * 0.3);
      medium = Math.round(chapterTotal * 0.5);
      hard = chapterTotal - easy - medium;
    }

    // Ensure sum equals chapterTotal
    const sum = easy + medium + hard;
    if (sum !== chapterTotal) {
      medium += chapterTotal - sum;
    }

    return {
      chapterId: chap.id,
      chapterTitle: chap.title,
      easy: Math.max(0, easy),
      medium: Math.max(0, medium),
      hard: Math.max(0, hard),
      total: chapterTotal,
    };
  });

  const totalEasy = distributions.reduce((acc, d) => acc + d.easy, 0);
  const totalMedium = distributions.reduce((acc, d) => acc + d.medium, 0);
  const totalHard = distributions.reduce((acc, d) => acc + d.hard, 0);

  return {
    chapterDistributions: distributions,
    totalEasy,
    totalMedium,
    totalHard,
    grandTotal: totalQuestions,
  };
}
