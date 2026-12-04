import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAllSampleQuizzes } from './seedSampleQuizzes';
import { SAMPLE_GRADES, SAMPLE_SETS_PER_PAIR, SAMPLE_SUBJECTS } from './samples/types';

test('buildAllSampleQuizzes generates 120 valid quizzes (8 subjects x 3 grades x 5 sets)', () => {
  const quizzes = buildAllSampleQuizzes();
  assert.equal(
    quizzes.length,
    SAMPLE_SUBJECTS.length * SAMPLE_GRADES.length * SAMPLE_SETS_PER_PAIR
  );
  assert.equal(quizzes.length, 120);

  const ids = new Set<string>();
  for (const quiz of quizzes) {
    assert.equal(ids.has(quiz.id), false, `Duplicate quiz id: ${quiz.id}`);
    ids.add(quiz.id);

    assert.equal(quiz.isSample, true);
    assert.equal(quiz.isPublic, true);
    assert.equal(quiz.questions.length, 20, `${quiz.id} must have 20 questions`);
    assert.equal(quiz.totalQuestions, 20);

    const comp = quiz.questions.filter((q) => q.cognitiveLevel === 'comprehension').length;
    const app = quiz.questions.filter((q) => q.cognitiveLevel === 'application').length;
    const adv = quiz.questions.filter((q) => q.cognitiveLevel === 'advancedApplication').length;

    assert.equal(comp, 5, `${quiz.id} must have 5 comprehension questions`);
    assert.equal(app, 10, `${quiz.id} must have 10 application questions`);
    assert.equal(adv, 5, `${quiz.id} must have 5 advancedApplication questions`);

    const questionTexts = new Set<string>();
    for (const q of quiz.questions) {
      assert.equal(q.options.length, 4);
      const optionTexts = new Set(q.options.map((o) => o.text));
      assert.equal(optionTexts.size, 4, `${quiz.id} Q${q.questionNumber} has duplicate options`);
      assert.ok(['A', 'B', 'C', 'D'].includes(q.correctAnswer));
      assert.ok(q.explanation.trim().length > 0);
      assert.equal(
        questionTexts.has(q.questionText),
        false,
        `${quiz.id} has duplicate question text: ${q.questionText}`
      );
      questionTexts.add(q.questionText);
    }
  }
});
