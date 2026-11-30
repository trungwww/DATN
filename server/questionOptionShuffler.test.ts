import assert from 'node:assert/strict';
import test from 'node:test';
import { Question, QuizOption } from '../src/types';
import { shuffleAnswerOptions } from './questionOptionShuffler';

function createQuestion(questionNumber: number, options?: QuizOption[]): Question {
  return {
    id: `question-${questionNumber}`,
    questionNumber,
    questionText: `Question ${questionNumber}?`,
    options: options || [
      { key: 'A', text: 'A. Correct answer' },
      { key: 'B', text: 'B. First distractor' },
      { key: 'C', text: 'C. Second distractor' },
      { key: 'D', text: 'D. Third distractor' },
    ],
    correctAnswer: 'A',
    explanation: 'Đáp án A đúng theo nội dung nguồn.',
    difficulty: 'easy',
    topic: 'Test',
    source: {
      documentId: 'document-1',
      documentName: 'source.txt',
      chapter: 'Chapter 1',
      section: 'Section 1',
      page: 1,
      sourceChunkId: 'chunk-1',
      sourceText: 'Nguồn nội dung kiểm chứng đáp án đúng.',
      knowledgeUnit: 'Test',
      generationReason: 'Kiểm tra nội dung trong tài liệu nguồn.',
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
}

test('shuffles options while preserving the answer, explanation, source, and balanced keys', () => {
  const sourceQuestions = Array.from({ length: 8 }, (_, index) =>
    createQuestion(index + 1)
  );
  const shuffled = shuffleAnswerOptions(sourceQuestions);
  const correctKeyCounts = { A: 0, B: 0, C: 0, D: 0 };

  for (const question of shuffled) {
    const correctOption = question.options.find(
      (option) => option.key === question.correctAnswer
    );
    assert.equal(correctOption?.text, 'Correct answer');
    assert.equal(question.explanation.includes(`Đáp án ${question.correctAnswer}`), true);
    assert.equal(question.source.sourceText, 'Nguồn nội dung kiểm chứng đáp án đúng.');
    assert.equal(question.options.some((option) => /^[A-D][.)]\s/u.test(option.text)), false);
    correctKeyCounts[question.correctAnswer] += 1;
  }

  assert.deepEqual(correctKeyCounts, { A: 2, B: 2, C: 2, D: 2 });
  assert.equal(sourceQuestions.every((question) => question.correctAnswer === 'A'), true);
});

test('leaves order-dependent choices unchanged', () => {
  for (const dependentChoice of [
    'D. Tất cả các đáp án trên đều đúng',
    'D. Cả A và B đều đúng',
    'D. A và B đều đúng',
  ]) {
    const question = createQuestion(1, [
      { key: 'A', text: 'A. Phương án thứ nhất' },
      { key: 'B', text: 'B. Phương án thứ hai' },
      { key: 'C', text: 'C. Phương án thứ ba' },
      { key: 'D', text: dependentChoice },
    ]);
    const [shuffled] = shuffleAnswerOptions([question]);

    assert.equal(shuffled, question);
    assert.equal(shuffled.correctAnswer, 'A');
    assert.equal(shuffled.options[3].text, dependentChoice);
  }
});
