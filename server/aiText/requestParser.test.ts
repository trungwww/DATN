import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeParsedRequest } from './requestParser';

test('normalized requests keep web research disabled even when AI enables it', () => {
  const request = normalizeParsedRequest(
    {
      topic: 'Sinh học',
      questionCount: 1,
      difficulty: { easy: 1, medium: 0, hard: 0 },
      knowledgeAreas: ['Quang hợp'],
      needsWebResearch: true,
    },
    { rawPrompt: 'Sinh học' }
  );

  assert.equal(request.needsWebResearch, false);
});

test('explicit total in the prompt takes precedence over the parsed AI count', () => {
  const request = normalizeParsedRequest(
    {
      topic: 'Vật lí',
      questionCount: 10,
      difficulty: { easy: 3, medium: 4, hard: 3 },
    },
    { rawPrompt: 'Tạo cho tôi 5 câu trắc nghiệm Vật lí về dao động điều hòa.' }
  );

  assert.equal(request.questionCount, 5);
  assert.equal(
    request.difficulty.easy + request.difficulty.medium + request.difficulty.hard,
    5
  );
});

test('difficulty counts determine the total when the prompt has no explicit total', () => {
  const request = normalizeParsedRequest(
    {
      topic: 'Mạng máy tính',
      questionCount: 10,
      difficulty: { easy: 10, medium: 10, hard: 5 },
    },
    {
      rawPrompt: 'Tạo đề mạng máy tính gồm 10 câu dễ, 10 câu trung bình và 5 câu khó.',
    }
  );

  assert.equal(request.questionCount, 25);
  assert.equal(
    request.difficulty.easy + request.difficulty.medium + request.difficulty.hard,
    25
  );

  const reversedRequest = normalizeParsedRequest(
    {
      topic: 'Mạng máy tính',
      questionCount: 10,
      difficulty: { easy: 10, medium: 10, hard: 5 },
    },
    { rawPrompt: 'Tạo đề mạng máy tính gồm dễ 10, trung bình 10, khó 5.' }
  );
  assert.equal(reversedRequest.questionCount, 25);
});

test('requests without a question count default to ten and explicit counts are capped at fifty', () => {
  const defaultRequest = normalizeParsedRequest(
    { topic: 'Hóa học', questionCount: 11 },
    { rawPrompt: 'Ôn tập chương 1 Hóa học 11.' }
  );
  const cappedRequest = normalizeParsedRequest(
    { topic: 'Hóa học', questionCount: 80 },
    { rawPrompt: 'Tạo 80 câu trắc nghiệm Hóa học.' }
  );

  assert.equal(defaultRequest.questionCount, 10);
  assert.equal(cappedRequest.questionCount, 50);
});

test('written number counts are taken from the parser when present in the prompt', () => {
  const request = normalizeParsedRequest(
    { topic: 'Vật lí', questionCount: 15 },
    { rawPrompt: 'Tạo mười lăm câu trắc nghiệm Vật lí về dao động điều hòa.' }
  );

  assert.equal(request.questionCount, 15);
});

test('all-diagrams mode is detected from explicit image requirements and geometry topics', () => {
  const explicitRequest = normalizeParsedRequest(
    { topic: 'Sinh học' },
    { rawPrompt: 'Tạo 5 câu Sinh học, tất cả các câu đều có hình minh họa.' }
  );
  const geometryRequest = normalizeParsedRequest(
    { topic: 'Toán hình học' },
    { rawPrompt: 'Ôn tập Toán hình học lớp 12.' }
  );
  const percentageRequest = normalizeParsedRequest(
    { topic: 'Vật lí' },
    { rawPrompt: 'Tạo 5 câu Vật lí, 100% có hình.' }
  );
  const illustrationRequest = normalizeParsedRequest(
    { topic: 'Hóa học' },
    { rawPrompt: 'Tạo 5 câu Hóa học kèm hình vẽ minh họa.' }
  );
  const ordinaryRequest = normalizeParsedRequest(
    { topic: 'Lịch sử' },
    { rawPrompt: 'Tạo câu hỏi về lịch sử Việt Nam.' }
  );

  assert.equal(explicitRequest.requireAllDiagrams, true);
  assert.equal(geometryRequest.requireAllDiagrams, true);
  assert.equal(percentageRequest.requireAllDiagrams, true);
  assert.equal(illustrationRequest.requireAllDiagrams, true);
  assert.equal(ordinaryRequest.requireAllDiagrams, false);
});
