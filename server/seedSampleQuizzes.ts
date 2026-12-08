import { QuizSet } from '../src/types';
import { generateHumanitiesQuestions } from './samples/humanitiesBank';
import { generateEnglishQuestions } from './samples/englishBank';
import { generateStemQuestions } from './samples/stemBank';
import { generateMiddleSchoolQuestions } from './samples/middleSchool';
import {
  buildSampleQuizSet,
  getSampleSetLayout,
  HighSchoolGrade,
  HighSchoolSubject,
  isMiddleSchoolGrade,
  MiddleSchoolSubject,
  SAMPLE_LEVELS,
  SampleGrade,
  SampleSubject,
} from './samples/types';
import { initializeStorage, insertSampleQuizzesIfEmpty } from './storage';

function generateHighSchoolQuestions(
  subject: HighSchoolSubject,
  grade: HighSchoolGrade,
  setNumber: number
) {
  if (subject === 'Toán' || subject === 'Lí' || subject === 'Hóa' || subject === 'Sinh') {
    return generateStemQuestions(subject, grade, setNumber);
  }
  if (subject === 'Tiếng Anh') {
    return generateEnglishQuestions(grade, setNumber);
  }
  return generateHumanitiesQuestions(subject, grade, setNumber);
}

function generateQuestionsForPair(
  subject: SampleSubject,
  grade: SampleGrade,
  setNumber: number
) {
  if (isMiddleSchoolGrade(grade)) {
    return generateMiddleSchoolQuestions(subject as MiddleSchoolSubject, grade, setNumber);
  }
  return generateHighSchoolQuestions(subject as HighSchoolSubject, grade, setNumber);
}

export function buildAllSampleQuizzes(): QuizSet[] {
  const quizzes: QuizSet[] = [];
  for (const level of SAMPLE_LEVELS) {
    for (const subject of level.subjects) {
      for (const grade of level.grades) {
        const { setsPerPair } = getSampleSetLayout(grade);
        for (let setNumber = 1; setNumber <= setsPerPair; setNumber++) {
          const rawQuestions = generateQuestionsForPair(subject, grade, setNumber);
          quizzes.push(buildSampleQuizSet(subject, grade, setNumber, rawQuestions));
        }
      }
    }
  }
  return quizzes;
}

export async function seedSampleQuizzes(): Promise<number> {
  const quizzes = buildAllSampleQuizzes();
  const inserted = await insertSampleQuizzesIfEmpty(quizzes);
  if (inserted > 0) {
    console.log(`[QuizAI][seed] Seeded ${inserted} sample quizzes into MySQL.`);
  }
  return inserted;
}

// Allow running standalone: npx tsx server/seedSampleQuizzes.ts
const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  (process.argv[1]?.endsWith('seedSampleQuizzes.ts') ||
    process.argv[1]?.endsWith('seedSampleQuizzes.js'));

if (isDirectExecution) {
  (async () => {
    await initializeStorage();
    const inserted = await seedSampleQuizzes();
    console.log(`[QuizAI][seed] Done (inserted=${inserted}).`);
    process.exit(0);
  })().catch((error) => {
    console.error('[QuizAI][seed] Failed:', error);
    process.exit(1);
  });
}
