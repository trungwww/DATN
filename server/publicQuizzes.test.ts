import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_QUIZ_SET } from '../src/data/sampleData';
import { sanitizePublicQuiz } from './storage';

test('public quiz payload does not include answer keys or explanations', () => {
  const firstQuestion = INITIAL_QUIZ_SET.questions[0];
  const quizWithSecret = {
    ...INITIAL_QUIZ_SET,
    rawDocumentText: 'private document contents',
    compiledKnowledgeText: 'private knowledge text',
    questions: [
      { ...firstQuestion, correctAnswer: 'C' as const, explanation: 'Secret explanation' },
      ...INITIAL_QUIZ_SET.questions.slice(1),
    ],
  };
  const publicQuiz = sanitizePublicQuiz(quizWithSecret);
  const publicQuestion = publicQuiz.questions[0];

  assert.equal(publicQuestion.correctAnswer, 'A');
  assert.equal(publicQuestion.explanation, '');
  assert.equal(publicQuestion.source.sourceText, '');
  assert.equal(publicQuestion.source.generationReason, '');
  assert.equal(publicQuestion.options.length, 4);
  assert.equal(publicQuiz.rawDocumentText, undefined);
  assert.equal(publicQuiz.compiledKnowledgeText, undefined);
  assert.equal(publicQuestion.validation.issues, undefined);
  assert.equal(quizWithSecret.questions[0].correctAnswer, 'C');
  assert.equal(quizWithSecret.questions[0].explanation, 'Secret explanation');
});
