import { Question, QuizOption } from '../types';

export function getOptionExplanation(question: Question, option: QuizOption): string {
  if (option.key === question.correctAnswer) {
    return question.explanation.trim();
  }
  const rationale = option.rationale?.trim();
  if (rationale) return rationale;
  return `Phương án này không đúng vì đáp án đúng là ${question.correctAnswer}.`;
}
