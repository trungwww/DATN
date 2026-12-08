import test from 'node:test';
import assert from 'node:assert/strict';
import { Question } from '../../src/types';
import { extractSvgLabels, findDiagramInconsistencies } from './diagramVerifier';

function makeQuestion(overrides: Partial<Question>): Question {
  return {
    id: 'q1',
    questionNumber: 1,
    questionText: '',
    options: [
      { key: 'A', text: '1 A' },
      { key: 'B', text: '2 A' },
      { key: 'C', text: '3 A' },
      { key: 'D', text: '4 A' },
    ],
    correctAnswer: 'B',
    explanation: 'Áp dụng định luật Ôm cho đoạn mạch nối tiếp.',
    difficulty: 'medium',
    topic: 'Mạch điện',
    ...overrides,
  } as Question;
}

const svg = (labels: string[]) =>
  `<svg viewBox="0 0 420 280"><line x1="40" y1="40" x2="380" y2="40"/>${labels
    .map((l, i) => `<text x="${50 + i * 30}" y="60">${l}</text>`)
    .join('')}</svg>`;

test('extractSvgLabels normalizes tspans and subscripts', () => {
  const labels = extractSvgLabels(
    '<svg><text>R<tspan baseline-shift="sub">1</tspan></text><text>H₂SO₄</text></svg>'
  );
  assert.deepEqual(labels, ['R1', 'H2SO4']);
});

test('flags missing geometry points and accepts complete labels', () => {
  const question = makeQuestion({ questionText: 'Cho tam giác ABC vuông tại A, đường cao AH.' });
  assert.match(findDiagramInconsistencies(question, svg(['A', 'B']))[0], /C/);
  assert.deepEqual(findDiagramInconsistencies(question, svg(['A', 'B', 'C', 'H'])), []);
});

test('flags figures that leak the answer or add unknown data', () => {
  const question = makeQuestion({
    questionText: 'Mạch gồm R1 = 4 Ω nối tiếp R2 = 2 Ω, hiệu điện thế 12 V. Cường độ dòng điện là?',
  });
  assert.deepEqual(findDiagramInconsistencies(question, svg(['R1 = 4 Ω', 'R2 = 2 Ω', '12 V'])), []);
  const leaked = findDiagramInconsistencies(question, svg(['R1', 'R2', 'I = 2 A']));
  assert.ok(leaked.some((issue) => issue.includes('lộ đáp án')));
  const foreign = findDiagramInconsistencies(question, svg(['R1', 'R2', '9 V']));
  assert.ok(foreign.some((issue) => issue.includes('9V')));
  assert.ok(findDiagramInconsistencies(question, svg(['R1'])).some((i) => i.includes('R2')));
});

test('flags chemical formulas absent from the question context', () => {
  const question = makeQuestion({
    questionText: 'Nhúng thanh Fe vào dung dịch CuSO₄. Hiện tượng quan sát được là gì?',
    options: [
      { key: 'A', text: 'Có Cu đỏ bám thanh sắt' },
      { key: 'B', text: 'Có khí bay ra' },
      { key: 'C', text: 'Có kết tủa trắng' },
      { key: 'D', text: 'Không hiện tượng' },
    ],
    correctAnswer: 'A',
    explanation: 'Fe khử Cu²⁺ tạo FeSO4.',
  });
  assert.deepEqual(findDiagramInconsistencies(question, svg(['Fe', 'CuSO₄'])), []);
  assert.ok(
    findDiagramInconsistencies(question, svg(['Fe', 'AgNO₃'])).some((i) => i.includes('AgNO3'))
  );
});
