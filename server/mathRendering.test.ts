import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MathText } from '../src/components/MathText';
import { QuestionDiagram } from '../src/components/QuestionDiagram';
import {
  getMathIllustrationFallback,
  getQuestionIllustration,
} from '../src/utils/mathIllustrations';
import { sanitizeDiagramSvg } from './svgSanitizer';
import { normalizeQuizTitle } from '../src/utils/quizTitle';
import { sanitizeTikzCode } from '../src/utils/tikzValidation';

test('normalizes generated Markdown headings in quiz titles only at the start', () => {
  assert.equal(normalizeQuizTitle('## toán12'), 'toán12');
  assert.equal(normalizeQuizTitle('Tiêu đề #12'), 'Tiêu đề #12');
});

test('renders inline math instead of leaving LaTeX delimiters visible', () => {
  const markup = renderToStaticMarkup(
    React.createElement(MathText, { text: String.raw`Tính $I = \frac{4}{3}$.` })
  );
  assert.match(markup, /class="katex"/);
  assert.match(markup, /<mfrac>/);
  assert.doesNotMatch(markup, /\$I/);
});

test('illustrates inscribed angles intercepting the same arc with shared chords', () => {
  const illustration = getMathIllustrationFallback(
    'Các góc nội tiếp cùng chắn một cung trong một đường tròn có tính chất gì?'
  );
  const svg = illustration?.diagramSvg ?? '';

  assert.ok(illustration?.needsImage);
  assert.match(svg, /viewBox="0 0 420 280"/);
  assert.match(svg, /<circle cx="210" cy="140" r="94\.202"/);
  assert.match(svg, /<line x1="135" y1="83" x2="285" y2="83"/);
  assert.match(svg, /<line x1="135" y1="197" x2="285" y2="83"/);
  assert.match(svg, /<line x1="135" y1="83" x2="285" y2="197"/);
  assert.match(svg, /<line x1="135" y1="197" x2="285" y2="197"/);
  assert.match(svg, /∠BEC = ∠BAC/);
});

test('uses chemistry-specific diagrams for common reaction questions', () => {
  const examples = [
    {
      prompt:
        'Khi đun nóng chất béo tristearin với dung dịch NaOH, hiện tượng và sản phẩm thu được sau phản ứng xà phòng hóa là gì?',
      labels: ['Tristearin', 'Glycerol', 'Natri stearat'],
    },
    {
      prompt:
        'Khi cho dung dịch glucozơ tác dụng với dung dịch AgNO3 trong NH3 đun nóng, hiện tượng quan sát được ở thành ống nghiệm là gì?',
      labels: ['Lớp Ag', 'Dung dịch', 'Đun nóng nhẹ'],
    },
    {
      prompt:
        'Phát biểu nào sau đây là đúng khi so sánh bản chất giữa phản ứng trùng hợp và trùng ngưng trong tổng hợp polime?',
      labels: ['Trùng hợp', 'Trùng ngưng', 'CH₂=CH₂', 'H₂O'],
    },
    {
      prompt:
        'Khi nhúng một thanh sắt (Fe) sạch vào dung dịch đồng(II) sulfate (CuSO4), hiện tượng hóa học quan sát được là gì?',
      labels: ['Fe + CuSO₄ → FeSO₄ + Cu', 'Cu bám đỏ nâu', 'FeSO₄ lục nhạt'],
    },
  ];

  for (const { prompt, labels } of examples) {
    const illustration = getMathIllustrationFallback(prompt);
    const sanitized = sanitizeDiagramSvg(illustration?.diagramSvg);
    assert.ok(sanitized);
    assert.match(sanitized, /viewBox="0 0 420 280"/);
    for (const label of labels) assert.ok(sanitized.includes(label), label);
  }
});

test('renders SVG fallbacks for prism and pyramid questions without requiring TikZ', () => {
  const questions = [
    'Tính thể tích khối lăng trụ.',
    'Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh a, SA vuông góc với mặt phẳng đáy và SA = a. Tính thể tích.',
    'Cho hình chóp S.ABCD có đáy ABCD là hình vuông. Tính thể tích.',
  ];

  for (const question of questions) {
    const illustration = getMathIllustrationFallback(question);
    assert.ok(illustration?.needsImage);
    assert.match(illustration.diagramSvg ?? '', /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.equal(illustration.tikzCode, undefined);
  }

  const triangularPyramid = getMathIllustrationFallback(questions[1]);
  assert.match(triangularPyramid?.diagramSvg ?? '', />C</);
  assert.doesNotMatch(triangularPyramid?.diagramSvg ?? '', />D</);
  assert.match(triangularPyramid?.diagramSvg ?? '', /M105 180 L295 180 L200 75 Z/);
  assert.match(triangularPyramid?.diagramSvg ?? '', /SA ⟂ \(ABC\)/);
  assert.match(triangularPyramid?.diagramSvg ?? '', />a</);
  assert.doesNotMatch(triangularPyramid?.diagramSvg ?? '', /stroke-dasharray/);

  const rightPyramid = getMathIllustrationFallback(
    'Cho hình chóp S.ABC có đáy ABC là tam giác vuông tại B, AB = a, BC = 2a. SA vuông góc với mặt phẳng đáy và SA = 3a.'
  );
  assert.match(rightPyramid?.diagramSvg ?? '', /M85 180 L285 180 L285 80 Z/);
  assert.match(rightPyramid?.diagramSvg ?? '', /M265 180 L265 160 L285 160/);
  assert.match(rightPyramid?.diagramSvg ?? '', />2a</);
  assert.match(rightPyramid?.diagramSvg ?? '', />3a</);

  const unspecifiedHeight = getMathIllustrationFallback(
    'Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh a. Tính thể tích.'
  );
  assert.doesNotMatch(unspecifiedHeight?.diagramSvg ?? '', /SA ⟂|M105 160 L125 160/);

  const selectedIllustration = getQuestionIllustration(
    { needsImage: true, tikzCode: String.raw`\draw (0,0)--(1,1);` },
    questions[1]
  );
  assert.equal(selectedIllustration?.diagramSvg, triangularPyramid?.diagramSvg);
  assert.equal(selectedIllustration?.tikzCode, undefined);
  const diagramMarkup = renderToStaticMarkup(
    React.createElement(QuestionDiagram, { svg: selectedIllustration?.diagramSvg })
  );
  assert.match(diagramMarkup, /data:image\/svg\+xml/);

  const existingSvg = { needsImage: true, diagramSvg: '<svg/>' };
  assert.equal(getQuestionIllustration(existingSvg, questions[1]), existingSvg);
  assert.equal(getMathIllustrationFallback('Tính tích phân xác định.'), undefined);
});

test('accepts safe TikZ code for algebraic graphs and geometric figures', () => {
  const examples = [
    String.raw`\begin{tikzpicture}
\begin{axis}[axis lines=middle,xlabel={$x$},ylabel={$y$},domain=-2:2,samples=20]
\addplot[blue,thick] {x^2};
\end{axis}
\end{tikzpicture}`,
    String.raw`\begin{tikzpicture}
\coordinate (A) at (0,0);
\coordinate (B) at (4,0);
\coordinate (C) at (1,3);
\draw[thick] (A)--(B)--(C)--cycle;
\node[below] at (A) {$A$};
\node[below] at (B) {$B$};
\node[above] at (C) {$C$};
\end{tikzpicture}`,
  ];

  for (const example of examples) {
    assert.ok(sanitizeTikzCode(example));
  }
});
