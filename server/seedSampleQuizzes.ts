import { QuizSet } from '../src/types';
import { generateHumanitiesQuestions } from './samples/humanitiesBank';
import { generateEnglishQuestions } from './samples/englishBank';
import { generateStemQuestions } from './samples/stemBank';
import {
  buildSampleQuizSet,
  SAMPLE_GRADES,
  SAMPLE_SETS_PER_PAIR,
  SAMPLE_SUBJECTS,
  SampleGrade,
  SampleSubject,
} from './samples/types';
import { initializeStorage, insertSampleQuizzesIfEmpty } from './storage';

function generateQuestionsForPair(
  subject: SampleSubject,
  grade: SampleGrade,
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

export function buildAllSampleQuizzes(): QuizSet[] {
  const quizzes: QuizSet[] = [];
  for (const subject of SAMPLE_SUBJECTS) {
    for (const grade of SAMPLE_GRADES) {
      for (let setNumber = 1; setNumber <= SAMPLE_SETS_PER_PAIR; setNumber++) {
        const rawQuestions = generateQuestionsForPair(subject, grade, setNumber);
        quizzes.push(buildSampleQuizSet(subject, grade, setNumber, rawQuestions));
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
