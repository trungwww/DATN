import assert from 'node:assert/strict';
import test from 'node:test';
import {
  appendKnowledgeArea,
  normalizeKnowledgeAreas,
  removeKnowledgeAreaAt,
} from './knowledgeAreas';

test('append trims whitespace and ignores empty or duplicate areas', () => {
  const areas = ['Vectơ trong không gian'];

  assert.deepEqual(appendKnowledgeArea(areas, '  Mặt phẳng   trong Oxyz  '), [
    'Vectơ trong không gian',
    'Mặt phẳng trong Oxyz',
  ]);
  assert.equal(appendKnowledgeArea(areas, '   '), areas);
  assert.equal(appendKnowledgeArea(areas, ' vectơ TRONG không gian '), areas);
});

test('remove deletes only the selected entry and preserves the final required area', () => {
  const areas = ['Chủ đề', 'Lặp lại', 'Lặp lại'];

  assert.deepEqual(removeKnowledgeAreaAt(areas, 2), ['Chủ đề', 'Lặp lại']);
  assert.equal(removeKnowledgeAreaAt(['Chủ đề'], 0)[0], 'Chủ đề');
});

test('normalize removes invalid, blank, and case-insensitive duplicate areas', () => {
  assert.deepEqual(
    normalizeKnowledgeAreas([
      ' Phương pháp   tọa độ ',
      'phương pháp tọa độ',
      '  ',
      null,
      42,
      'Vectơ',
    ]),
    ['Phương pháp tọa độ', 'Vectơ']
  );
});
