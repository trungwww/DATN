import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { QuizSet } from '../src/types';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const MAX_SVG_LENGTH = 100_000;
const MAX_SVG_NODES = 2_000;
const MAX_SVG_DEPTH = 32;

const ALLOWED_ELEMENTS = new Set([
  'svg',
  'g',
  'defs',
  'path',
  'line',
  'circle',
  'rect',
  'ellipse',
  'polygon',
  'polyline',
  'text',
  'tspan',
  'title',
  'desc',
  'marker',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
]);

const ALLOWED_ATTRIBUTES = new Set([
  'xmlns',
  'viewbox',
  'width',
  'height',
  'preserveaspectratio',
  'id',
  'x',
  'y',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x1',
  'x2',
  'y1',
  'y2',
  'd',
  'points',
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-opacity',
  'opacity',
  'transform',
  'font-size',
  'font-family',
  'font-weight',
  'text-anchor',
  'dominant-baseline',
  'dx',
  'dy',
  'textlength',
  'lengthadjust',
  'markerwidth',
  'markerheight',
  'refx',
  'refy',
  'orient',
  'markerunits',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'clip-path',
  'marker-start',
  'marker-mid',
  'marker-end',
]);

const NUMERIC_VALUE = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/;
const NUMERIC_LIST = /^[-+\d.eE,\s]+$/;
const LOCAL_REFERENCE = /^url\(#([A-Za-z_][\w.-]{0,127})\)$/;
const SAFE_PAINT =
  /^(?:none|currentColor|transparent|#[\da-f]{3,8}|[a-z]{1,24}|(?:rgb|rgba|hsl|hsla)\([\d.%+\-,\s]+\)|url\(#[A-Za-z_][\w.-]{0,127}\))$/i;

function isSafeAttribute(name: string, value: string): boolean {
  const normalizedName = name.toLowerCase();
  if (
    normalizedName.startsWith('on') ||
    normalizedName === 'style' ||
    normalizedName === 'href' ||
    normalizedName.includes(':') ||
    !ALLOWED_ATTRIBUTES.has(normalizedName) ||
    value.length > 60_000
  ) {
    return false;
  }

  if (normalizedName === 'xmlns') return value === SVG_NAMESPACE;
  if (normalizedName === 'viewbox') {
    return /^0\s+0\s+[1-9]\d{0,3}\s+[1-9]\d{0,3}$/.test(value.trim());
  }
  if (normalizedName === 'id') return /^[A-Za-z_][\w.-]{0,127}$/.test(value);
  if (normalizedName === 'd') {
    return /^[\s,.\dEe+\-MmZzLlHhVvCcSsQqTtAa]+$/.test(value);
  }
  if (normalizedName === 'points') return NUMERIC_LIST.test(value);
  if (['fill', 'stroke', 'stop-color'].includes(normalizedName)) {
    return SAFE_PAINT.test(value.trim());
  }
  if (['clip-path', 'marker-start', 'marker-mid', 'marker-end'].includes(normalizedName)) {
    return LOCAL_REFERENCE.test(value.trim());
  }
  if (['transform', 'gradienttransform'].includes(normalizedName)) {
    return /^(?:(?:translate|rotate|scale|matrix)\s*\([-+\d.eE,\s]+\)\s*)+$/i.test(value);
  }
  if (['fill-rule'].includes(normalizedName)) return /^(?:nonzero|evenodd)$/i.test(value);
  if (['stroke-linecap'].includes(normalizedName)) return /^(?:butt|round|square)$/i.test(value);
  if (['stroke-linejoin'].includes(normalizedName)) return /^(?:miter|round|bevel)$/i.test(value);
  if (['font-weight'].includes(normalizedName)) return /^(?:normal|bold|[1-9]00)$/i.test(value);
  if (['text-anchor'].includes(normalizedName)) return /^(?:start|middle|end)$/i.test(value);
  if (['lengthadjust'].includes(normalizedName)) return /^(?:spacing|spacingAndGlyphs)$/i.test(value);
  if (['gradientunits', 'markerunits'].includes(normalizedName)) {
    return /^(?:userSpaceOnUse|objectBoundingBox|strokeWidth)$/i.test(value);
  }
  if (normalizedName === 'orient') return /^(?:auto|auto-start-reverse|[-+\d.]+)$/i.test(value);
  if (normalizedName === 'preserveaspectratio') {
    return /^(?:none|x(?:Min|Mid|Max)Y(?:Min|Mid|Max)(?:\s+(?:meet|slice))?)$/i.test(value);
  }
  if (normalizedName === 'font-family') return /^[A-Za-z0-9 ,_-]{1,100}$/.test(value);
  if (normalizedName === 'stroke-dasharray') {
    return value === 'none' || NUMERIC_LIST.test(value);
  }
  if (normalizedName === 'offset') return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(value);
  if (normalizedName === 'font-size') {
    const fontSize = value.match(/^(\d+(?:\.\d*)?|\.\d+)(?:px)?$/i);
    return Boolean(fontSize && Number(fontSize[1]) >= 14 && Number(fontSize[1]) <= 16);
  }
  if (['width', 'height'].includes(normalizedName)) {
    return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:px|%)?$/i.test(value);
  }
  return NUMERIC_VALUE.test(value);
}

function sanitizeElement(
  element: Element,
  depth: number,
  nodeCount: { value: number }
): boolean {
  nodeCount.value += 1;
  if (
    depth > MAX_SVG_DEPTH ||
    nodeCount.value > MAX_SVG_NODES ||
    !ALLOWED_ELEMENTS.has(element.localName) ||
    (element.namespaceURI && element.namespaceURI !== SVG_NAMESPACE) ||
    element.prefix
  ) {
    return false;
  }

  const attributes = Array.from(element.attributes);
  for (const attribute of attributes) {
    if (!isSafeAttribute(attribute.name, attribute.value)) {
      element.removeAttributeNode(attribute);
    }
  }

  if (['path', 'line', 'circle', 'rect', 'ellipse', 'polygon', 'polyline'].includes(element.localName)) {
    element.setAttribute('stroke', '#0f172a');
    element.setAttribute('stroke-width', '2');
  }
  if (['text', 'tspan'].includes(element.localName)) {
    element.setAttribute('font-family', 'sans-serif');
    element.setAttribute('font-size', '14');
    element.setAttribute('font-weight', '600');
    element.setAttribute('fill', '#0f172a');
  }

  for (let index = element.childNodes.length - 1; index >= 0; index -= 1) {
    const child = element.childNodes.item(index);
    if (!child) continue;

    if (child.nodeType === 1) {
      if (!sanitizeElement(child as Element, depth + 1, nodeCount)) {
        element.removeChild(child);
      }
    } else if (child.nodeType !== 3) {
      element.removeChild(child);
    }
  }
  return true;
}

export function sanitizeDiagramSvg(value: unknown): string | null {
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > MAX_SVG_LENGTH ||
    /<!DOCTYPE|<!ENTITY/i.test(value)
  ) {
    return null;
  }

  const parserErrors: string[] = [];
  const document = new DOMParser({
    errorHandler: {
      error: (message) => parserErrors.push(String(message)),
      fatalError: (message) => parserErrors.push(String(message)),
    },
  }).parseFromString(value, 'image/svg+xml');
  const root = document.documentElement;
  if (
    parserErrors.length > 0 ||
    !root ||
    root.tagName !== 'svg' ||
    (root.namespaceURI && root.namespaceURI !== SVG_NAMESPACE)
  ) {
    return null;
  }

  if (!sanitizeElement(root, 0, { value: 0 })) return null;
  root.setAttribute('xmlns', SVG_NAMESPACE);
  root.setAttribute('viewBox', '0 0 420 280');
  root.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  try {
    return new XMLSerializer().serializeToString(root);
  } catch {
    return null;
  }
}

export function sanitizeQuizSetDiagrams(quizSet: QuizSet): QuizSet {
  return {
    ...quizSet,
    questions: quizSet.questions.map((question) => ({
      ...question,
      diagramSvg: sanitizeDiagramSvg(question.diagramSvg),
    })),
  };
}
