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

test('renders SVG fallbacks for prism and pyramid questions without requiring TikZ', () => {
  const questions = [
    'Tính thể tích khối lăng trụ.',
    'Cho hình chóp S.ABC có đáy ABC là tam giác đều. Tính thể tích.',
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
