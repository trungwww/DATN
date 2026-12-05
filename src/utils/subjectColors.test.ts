import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getDifficultyBadgeClasses,
  getDifficultyLabel,
  getSubjectAccentClass,
  getSubjectBadgeClasses,
} from './subjectColors';

test('maps Vietnamese subject names to stable subject badge and accent colors', () => {
  assert.equal(getSubjectBadgeClasses('Vật lí 12'), 'bg-purple-50 text-purple-700 border-purple-200');
  assert.equal(getSubjectBadgeClasses('Hóa học'), 'bg-emerald-50 text-emerald-700 border-emerald-200');
  assert.equal(getSubjectAccentClass('Ngữ văn'), 'bg-orange-500');
  assert.equal(getSubjectBadgeClasses('Môn khác'), 'bg-slate-100 text-slate-700 border-slate-200');
});

test('maps cognitive difficulty levels to distinct readable status colors and labels', () => {
  assert.equal(getDifficultyBadgeClasses('comprehension'), 'bg-blue-50 text-blue-700 border-blue-200');
  assert.equal(getDifficultyBadgeClasses('application'), 'bg-amber-50 text-amber-800 border-amber-200');
  assert.equal(getDifficultyBadgeClasses('advancedApplication'), 'bg-rose-50 text-rose-700 border-rose-200');
  assert.equal(getDifficultyLabel('advancedApplication'), 'Vận dụng cao');
});
