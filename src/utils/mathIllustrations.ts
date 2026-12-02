import { QuestionIllustration } from '../types';

export function getMathIllustrationFallback(questionText: string): QuestionIllustration | undefined {
  if (/(?:khối|hình)\s+chóp/i.test(questionText)) {
    const hasTriangularBase =
      /S\s*[.,]?\s*ABC\b|đáy\s+ABC\b/i.test(questionText);

    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Sơ đồ minh họa khối chóp',
      diagramSvg: hasTriangularBase
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
<g fill="none" stroke="#1e293b" stroke-width="2">
<path d="M75 190 L325 190 L200 112 Z"/>
<path d="M200 40 L75 190 M200 40 L325 190 M200 40 L200 112"/>
</g>
<g fill="#1e293b" font-family="sans-serif" font-size="15px">
<text x="58" y="207">A</text><text x="328" y="207">B</text>
<text x="196" y="108">C</text><text x="205" y="39">S</text>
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
