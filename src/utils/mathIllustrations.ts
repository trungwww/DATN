import { QuestionIllustration } from '../types';

export function getMathIllustrationFallback(questionText: string): QuestionIllustration | undefined {
  if (/(?:khối|hình)\s+chóp/i.test(questionText)) {
    const hasTriangularBase =
      /S\s*[.,]?\s*ABC\b|đáy\s+ABC\b/i.test(questionText);
    const isRightTriangleAtB = /tam giác vuông tại B/i.test(questionText);
    const isEquilateralBase = /tam giác đều/i.test(questionText);
    const hasPerpendicularHeight =
      /SA\s*(?:vuông\s+góc|\\perp|⊥).*?(?:mặt\s+phẳng|đáy|ABC)/iu.test(questionText);
    const apex = isRightTriangleAtB
      ? hasPerpendicularHeight
        ? { x: 85, y: 40 }
        : { x: 165, y: 35 }
      : hasPerpendicularHeight
        ? { x: 105, y: 40 }
        : { x: 200, y: 35 };
    const base = isRightTriangleAtB
      ? { a: { x: 85, y: 180 }, b: { x: 285, y: 180 }, c: { x: 285, y: 80 } }
      : isEquilateralBase
        ? { a: { x: 105, y: 180 }, b: { x: 295, y: 180 }, c: { x: 200, y: 75 } }
        : { a: { x: 105, y: 180 }, b: { x: 295, y: 180 }, c: { x: 215, y: 90 } };
    const rightAngleMarkers = [
      isRightTriangleAtB ? 'M265 180 L265 160 L285 160' : '',
      hasPerpendicularHeight
        ? `M${base.a.x} ${base.a.y - 20} L${base.a.x + 20} ${base.a.y - 20} L${base.a.x + 20} ${base.a.y}`
        : '',
    ]
      .filter(Boolean)
      .map((path) => `<path d="${path}"/>`)
      .join('');
    const relationLabel = hasPerpendicularHeight
      ? '<text x="150" y="226">SA ⟂ (ABC)</text>'
      : '';
    const lengthLabel = (segment: string): string => {
      const measurement = questionText.match(
        new RegExp(`\\b${segment}\\s*=\\s*(\\d+(?:[.,]\\d+)?)?\\s*a\\b`, 'iu')
      );
      if (measurement) return `${measurement[1] || ''}a`;
      if (segment === 'AB' && isEquilateralBase && /tam giác đều\s+cạnh\s+a/iu.test(questionText)) {
        return 'a';
      }
      return '';
    };
    const dimensionLabels = [
      lengthLabel('AB') ? `<text x="190" y="205">${lengthLabel('AB')}</text>` : '',
      lengthLabel('BC') ? `<text x="${base.b.x + 8}" y="${(base.b.y + base.c.y) / 2}">${lengthLabel('BC')}</text>` : '',
      lengthLabel('SA') ? `<text x="${Math.min(apex.x, base.a.x) - 25}" y="${(apex.y + base.a.y) / 2}">${lengthLabel('SA')}</text>` : '',
    ]
      .filter(Boolean)
      .join('');

    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Sơ đồ minh họa khối chóp',
      diagramSvg: hasTriangularBase
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
<g fill="none" stroke="#1e293b" stroke-width="2">
<path d="M${base.a.x} ${base.a.y} L${base.b.x} ${base.b.y} L${base.c.x} ${base.c.y} Z"/>
<path d="M${apex.x} ${apex.y} L${base.a.x} ${base.a.y} M${apex.x} ${apex.y} L${base.b.x} ${base.b.y} M${apex.x} ${apex.y} L${base.c.x} ${base.c.y}"/>
${rightAngleMarkers}
</g>
<g fill="#1e293b" font-family="sans-serif" font-size="15px">
<text x="${base.a.x - 17}" y="${base.a.y + 18}">A</text><text x="${base.b.x + 4}" y="${base.b.y + 18}">B</text>
<text x="${base.c.x + 4}" y="${base.c.y - 2}">C</text><text x="${apex.x - 7}" y="${apex.y - 2}">S</text>
${relationLabel}
${dimensionLabels}
</g>
</svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
<g fill="none" stroke="#1e293b" stroke-width="2">
<path d="M85 190 L290 190 L340 140 L135 140 Z"/>
<path d="M190 35 L85 190 M190 35 L290 190 M190 35 L340 140"/>
<path d="M190 35 L135 140" stroke-dasharray="6 5"/>
</g>
<g fill="#1e293b" font-family="sans-serif" font-size="15px">
<text x="68" y="208">A</text><text x="292" y="208">B</text>
<text x="343" y="145">C</text><text x="117" y="145">D</text>
<text x="195" y="34">S</text>
</g>
</svg>`,
    };
  }

  if (/lăng\s+trụ/i.test(questionText)) {
    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Sơ đồ minh họa khối lăng trụ tam giác',
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
<g fill="none" stroke="#1e293b" stroke-width="2">
<path d="M65 190 L220 190 L125 105 Z"/>
<path d="M180 135 L335 135 L240 50 Z"/>
<path d="M65 190 L180 135 M220 190 L335 135 M125 105 L240 50"/>
</g>
<g fill="#1e293b" font-family="sans-serif" font-size="15px">
<text x="48" y="207">A</text><text x="222" y="208">B</text>
<text x="108" y="103">C</text><text x="164" y="135">A1</text>
<text x="338" y="140">B1</text><text x="228" y="48">C1</text>
</g>
</svg>`,
    };
  }

  return undefined;
}

export function getQuestionIllustration(
  illustration: QuestionIllustration | undefined,
  questionText: string | undefined
): QuestionIllustration | undefined {
  if (illustration?.diagramSvg?.trim() || !questionText) return illustration;
  return getMathIllustrationFallback(questionText) ?? illustration;
}
