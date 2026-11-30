import { Question, QuizOption } from '../src/types';

type OptionKey = QuizOption['key'];
const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

const orderDependentOptionPattern =
  /all\s+(?:of\s+)?(?:the\s+)?(?:above|answers|options)|none\s+(?:of\s+)?(?:the\s+)?(?:above|answers|options)|both\s+(?:of\s+)?(?:the\s+)?(?:above|answers|options)|neither\s+(?:of\s+)?(?:the\s+)?(?:above|answers|options)|tất\s+cả\s+(?:các\s+)?(?:đáp\s+án|phương\s+án)(?:\s+ở)?\s+trên|cả\s+hai|cả\s+[A-D]\s*(?:và|hoặc|,)\s*[A-D]|chỉ\s+[A-D]\s*(?:và|hoặc|,)\s*[A-D]|[A-D]\s*(?:và|hoặc|,|and|or)\s*[A-D]\s*(?:(?:đều\s+)?(?:đúng|sai)|(?:are\s+)?(?:both\s+)?(?:correct|true))/iu;

export function fisherYatesShuffle<T>(
  items: readonly T[],
  random: () => number = Math.random
): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function isSafeToShuffle(question: Question): boolean {
  const keys = question.options.map((option) => option.key);
  return (
    question.options.length === OPTION_KEYS.length &&
    OPTION_KEYS.every((key) => keys.filter((optionKey) => optionKey === key).length === 1) &&
    keys.includes(question.correctAnswer) &&
    !question.options.some((option) => orderDependentOptionPattern.test(option.text))
  );
}

function stripOptionPrefix(text: string): string {
  return text.replace(/^\s*[A-D]\s*[.)]\s*/iu, '').trim();
}

export function shuffleAnswerOptions(
  questions: Question[],
  random: () => number = Math.random
): Question[] {
  const eligibleIndices = questions
    .map((question, index) => (isSafeToShuffle(question) ? index : -1))
    .filter((index) => index >= 0);
  const targetKeys = fisherYatesShuffle(
    eligibleIndices.map((_, index) => OPTION_KEYS[index % OPTION_KEYS.length]),
    random
  );
  const targetKeyByQuestionIndex = new Map(
    eligibleIndices.map((questionIndex, index) => [questionIndex, targetKeys[index]])
  );

  return questions.map((question, questionIndex) => {
    const targetKey = targetKeyByQuestionIndex.get(questionIndex);
    if (!targetKey) return question;

    const shuffledOptions = fisherYatesShuffle(
      question.options.map((option) => ({
        ...option,
        text: stripOptionPrefix(option.text),
      })),
      random
    );
    const correctIndex = shuffledOptions.findIndex(
      (option) => option.key === question.correctAnswer
    );
    const targetIndex = OPTION_KEYS.indexOf(targetKey);
    [shuffledOptions[correctIndex], shuffledOptions[targetIndex]] = [
      shuffledOptions[targetIndex],
      shuffledOptions[correctIndex],
    ];

    const keyByOriginalKey = new Map<OptionKey, OptionKey>();
    const options = shuffledOptions.map((option, index) => {
      const key = OPTION_KEYS[index];
      keyByOriginalKey.set(option.key, key);
      return { ...option, key };
    });
    const explanation = question.explanation.replace(
      /(^|[\s([{,;:])(đáp\s*án|phương\s*án|lựa\s*chọn|option|answer)\s*([A-D])(?=$|[\s).,;:!?}\]])/giu,
      (_match, boundary: string, label: string, originalKey: string) =>
        `${boundary}${label} ${keyByOriginalKey.get(originalKey.toUpperCase() as OptionKey) || originalKey}`
    );

    return {
      ...question,
      options,
      correctAnswer: targetKey,
      explanation,
    };
  });
}
