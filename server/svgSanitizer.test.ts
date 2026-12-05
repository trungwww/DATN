import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeDiagramSvg } from './svgSanitizer';

test('SVG sanitizer preserves diagram shapes and labels while removing active content', () => {
  const sanitized = sanitizeDiagramSvg(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" onload="alert(1)">' +
      '<line x1="20" y1="30" x2="180" y2="30" stroke="#1e293b" stroke-width="2"/>' +
      '<text x="20" y="60" font-size="15px">A &amp; B</text>' +
      '<script>alert(1)</script><iframe src="https://example.com"/>' +
      '<object data="https://example.com"/><image href="https://example.com/a.png"/>' +
      '<path d="M 1 1 L 20 20" onerror="alert(1)"/>' +
      '</svg>'
  );

  assert.ok(sanitized);
  assert.match(sanitized, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">/);
  assert.match(sanitized, /<line\b/);
  assert.match(sanitized, /<text\b[^>]*>A &amp; B<\/text>/);
  assert.match(sanitized, /<path\b/);
  assert.doesNotMatch(sanitized, /<script|<iframe|<object|<image|\bonload=|\bonerror=|https:/i);
});

test('SVG sanitizer normalizes recoverable XML and rejects non-SVG, DTD, and oversized input', () => {
  assert.match(sanitizeDiagramSvg('<svg><g></svg>') || '', /^<svg\b/);
  assert.equal(sanitizeDiagramSvg('<html><body>not svg</body></html>'), null);
  assert.equal(
    sanitizeDiagramSvg('<!DOCTYPE svg [<!ENTITY x "bad">]><svg xmlns="http://www.w3.org/2000/svg"/>'),
    null
  );
  assert.equal(sanitizeDiagramSvg(`<svg>${'x'.repeat(100_001)}</svg>`), null);
});

test('SVG sanitizer removes external paint references and unsupported attributes', () => {
  const sanitized = sanitizeDiagramSvg(
    '<svg xmlns="http://www.w3.org/2000/svg"><rect fill="url(https://example.com/a.svg#paint)" style="background:url(javascript:alert(1))" width="20" height="20"/></svg>'
  );

  assert.ok(sanitized);
  assert.doesNotMatch(sanitized, /url\(|style=/i);
  assert.match(sanitized, /<rect\b/);
});

test('SVG sanitizer enforces readable diagram strokes and label sizes', () => {
  const sanitized = sanitizeDiagramSvg(
    '<svg xmlns="http://www.w3.org/2000/svg"><line x1="0" y1="0" x2="10" y2="10"/><text x="10" y="20" font-size="40">label</text></svg>'
  );

  assert.ok(sanitized);
  assert.match(sanitized, /<line\b[^>]*stroke="#0f172a"[^>]*stroke-width="2"/);
  assert.match(sanitized, /<text\b[^>]*font-family="sans-serif"[^>]*font-size="14"[^>]*font-weight="600"[^>]*fill="#0f172a"/);
});

test('SVG sanitizer preserves safe local markers for diagram arrows', () => {
  const sanitized = sanitizeDiagramSvg(
    '<svg xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">' +
      '<path d="M 0 0 L 10 5 L 0 10 z" fill="#0f172a"/>' +
      '</marker></defs><line x1="40" y1="100" x2="200" y2="100" marker-end="url(#arrow)"/></svg>'
  );

  assert.ok(sanitized);
  assert.match(sanitized, /<marker\b[^>]*viewBox="0 0 10 10"/);
  assert.match(sanitized, /marker-end="url\(#arrow\)"/);
});
