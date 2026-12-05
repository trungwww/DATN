import { QuestionIllustration } from '../types';

export function hasSameArcInscribedAngleTheorem(questionText: string): boolean {
  return (
    /góc nội tiếp/iu.test(questionText) &&
    /(?:cùng chắn|chắn cùng)\s+(?:một\s+)?cung/iu.test(questionText)
  );
}

function isSaponificationQuestion(questionText: string): boolean {
  return /tristearin/iu.test(questionText) && /naoh|xà\s*phòng\s*hóa|saponification/iu.test(questionText);
}

function isTollensGlucoseQuestion(questionText: string): boolean {
  return /glucoz|glucose/iu.test(questionText) &&
    /agno\s*_?\s*3|tollens|bạc/iu.test(questionText) &&
    /nh\s*_?\s*3|tollens|đun\s*nóng/iu.test(questionText);
}

function isPolymerComparisonQuestion(questionText: string): boolean {
  return /trùng\s*hợp/iu.test(questionText) && /trùng\s*ngưng/iu.test(questionText);
}

function isIronCopperSulfateQuestion(questionText: string): boolean {
  return /sắt|(?:^|\W)fe(?:$|\W)/iu.test(questionText) &&
    /cu\s*so\s*_?\s*4|đồng\s*\(ii\)\s*sulfate|đồng\s*sulfate/iu.test(questionText);
}

export function hasDeterministicDiagramFallback(questionText: string): boolean {
  return (
    hasSameArcInscribedAngleTheorem(questionText) ||
    isSaponificationQuestion(questionText) ||
    isTollensGlucoseQuestion(questionText) ||
    isPolymerComparisonQuestion(questionText) ||
    isIronCopperSulfateQuestion(questionText)
  );
}

export function getMathIllustrationFallback(questionText: string): QuestionIllustration | undefined {
  if (hasSameArcInscribedAngleTheorem(questionText)) {
    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Hai góc nội tiếp cùng chắn cung BC',
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<circle cx="210" cy="140" r="94.202" fill="none" stroke="#0f172a" stroke-width="2"/>
<path d="M135 83 A94.202 94.202 0 0 0 135 197" fill="none" stroke="#f59e0b" stroke-width="4"/>
<line x1="135" y1="83" x2="285" y2="83" stroke="#2563eb" stroke-width="2"/>
<line x1="135" y1="197" x2="285" y2="83" stroke="#2563eb" stroke-width="2"/>
<line x1="135" y1="83" x2="285" y2="197" stroke="#16a34a" stroke-width="2"/>
<line x1="135" y1="197" x2="285" y2="197" stroke="#16a34a" stroke-width="2"/>
<path d="M271 83 A14 14 0 0 0 274 92" fill="none" stroke="#2563eb" stroke-width="2"/>
<path d="M271 197 A14 14 0 0 1 274 188" fill="none" stroke="#16a34a" stroke-width="2"/>
<circle cx="210" cy="140" r="3" fill="#0f172a"/>
<g font-family="sans-serif" font-size="14" font-weight="600" fill="#0f172a">
<text x="116" y="78">C</text><text x="116" y="214">B</text>
<text x="292" y="78">E</text><text x="292" y="214">A</text>
<text x="218" y="145">O</text>
<text x="255" y="101" fill="#2563eb">α</text>
<text x="255" y="181" fill="#16a34a">α</text>
<text x="210" y="264" text-anchor="middle">∠BEC = ∠BAC</text>
</g>
</svg>`,
    };
  }

  if (isSaponificationQuestion(questionText)) {
    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Sơ đồ phản ứng xà phòng hóa tristearin',
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<path d="M55 75 L155 75 L146 185 Q105 205 64 185 Z" fill="#fff" stroke="#0f172a" stroke-width="2"/>
<path d="M60 118 L150 118 L146 145 L62 145 Z" fill="#fef3c7" stroke="#0f172a" stroke-width="1.5"/>
<path d="M62 145 L146 145 L142 181 Q105 198 68 181 Z" fill="#dbeafe" stroke="#0f172a" stroke-width="1.5"/>
<path d="M78 207 Q105 193 132 207 M88 212 Q105 202 122 212" fill="none" stroke="#ea580c" stroke-width="3"/>
<text x="105" y="106" text-anchor="middle">Tristearin</text>
<text x="105" y="169" text-anchor="middle">NaOH</text>
<text x="105" y="236" text-anchor="middle">Đun nóng</text>
<line x1="170" y1="140" x2="238" y2="140" stroke="#0f172a" stroke-width="2"/>
<polygon points="238,134 250,140 238,146" fill="#0f172a"/>
<text x="210" y="125" text-anchor="middle">Δ</text>
<path d="M266 75 L366 75 L357 185 Q316 205 275 185 Z" fill="#fff" stroke="#0f172a" stroke-width="2"/>
<path d="M273 125 L359 125 L357 181 Q316 198 275 181 Z" fill="#dcfce7" stroke="#0f172a" stroke-width="1.5"/>
<circle cx="296" cy="139" r="3" fill="#0f172a"/><circle cx="337" cy="154" r="3" fill="#0f172a"/>
<text x="316" y="105" text-anchor="middle">Sản phẩm</text>
<text x="316" y="150" text-anchor="middle">Glycerol</text>
<text x="316" y="173" text-anchor="middle">Natri stearat</text>
<text x="210" y="260" text-anchor="middle">Chất béo + kiềm → glycerol + muối axit béo (xà phòng)</text>
</svg>`,
    };
  }

  if (isTollensGlucoseQuestion(questionText)) {
    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Phản ứng tráng bạc của glucose',
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<text x="210" y="54" text-anchor="middle">Glucose + thuốc thử Tollens, đun nóng</text>
<path d="M150 70 L150 185 A60 60 0 0 0 270 185 L270 70" fill="#fff" stroke="#0f172a" stroke-width="2"/>
<path d="M155 156 Q210 165 265 156 L265 184 A55 55 0 0 1 155 184 Z" fill="#dbeafe" stroke="#0f172a" stroke-width="1.5"/>
<path d="M153 98 L162 98 L162 163 Q158 168 153 164 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>
<path d="M258 98 L267 98 L267 164 Q262 168 258 163 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>
<path d="M158 184 Q210 194 262 184" fill="none" stroke="#cbd5e1" stroke-width="6"/>
<line x1="266" y1="113" x2="306" y2="97" stroke="#0f172a" stroke-width="1.5"/>
<text x="310" y="94">Lớp Ag</text>
<text x="210" y="179" text-anchor="middle">Dung dịch</text>
<path d="M187 218 Q210 203 233 218 M194 224 Q210 214 226 224" fill="none" stroke="#ea580c" stroke-width="3"/>
<text x="210" y="244" text-anchor="middle">Đun nóng nhẹ</text>
</svg>`,
    };
  }

  if (isPolymerComparisonQuestion(questionText)) {
    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'So sánh sơ đồ trùng hợp và trùng ngưng',
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<rect x="45" y="62" width="155" height="166" rx="8" fill="#eff6ff" stroke="#0f172a" stroke-width="2"/>
<rect x="220" y="62" width="155" height="166" rx="8" fill="#f0fdf4" stroke="#0f172a" stroke-width="2"/>
<text x="122" y="88" text-anchor="middle">Trùng hợp</text>
<text x="122" y="115" text-anchor="middle">n CH₂=CH₂</text>
<line x1="78" y1="139" x2="166" y2="139" stroke="#0f172a" stroke-width="2"/>
<polygon points="166,133 178,139 166,145" fill="#0f172a"/>
<text x="122" y="174" text-anchor="middle">[–CH₂–CH₂–]ₙ</text>
<text x="122" y="204" text-anchor="middle">Không tách phân tử nhỏ</text>
<text x="297" y="88" text-anchor="middle">Trùng ngưng</text>
<text x="297" y="115" text-anchor="middle">Monome đa chức</text>
<line x1="253" y1="139" x2="341" y2="139" stroke="#0f172a" stroke-width="2"/>
<polygon points="341,133 353,139 341,145" fill="#0f172a"/>
<text x="297" y="174" text-anchor="middle">Polyme + phân tử nhỏ</text>
<text x="297" y="204" text-anchor="middle">(ví dụ H₂O)</text>
</svg>`,
    };
  }

  if (isIronCopperSulfateQuestion(questionText)) {
    return {
      needsImage: true,
      imageType: 'diagram',
      caption: 'Phản ứng thế giữa sắt và đồng(II) sulfate',
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<text x="210" y="54" text-anchor="middle">Fe + CuSO₄ → FeSO₄ + Cu</text>
<path d="M118 82 L132 206 Q210 224 288 206 L302 82" fill="#fff" stroke="#0f172a" stroke-width="2"/>
<path d="M129 130 L291 130 L285 199 Q210 217 135 199 Z" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
<rect x="198" y="68" width="24" height="116" fill="#cbd5e1" stroke="#0f172a" stroke-width="2"/>
<rect x="195" y="130" width="30" height="54" fill="#b45309" stroke="#7c2d12" stroke-width="2"/>
<line x1="226" y1="157" x2="270" y2="157" stroke="#0f172a" stroke-width="1.5"/>
<text x="275" y="162">Cu bám đỏ nâu</text>
<text x="230" y="93">Fe</text>
<text x="210" y="240" text-anchor="middle">Dung dịch FeSO₄ lục nhạt</text>
<text x="210" y="260" text-anchor="middle">Đồng bám lên phần sắt nhúng trong dung dịch</text>
</svg>`,
    };
  }

  if (/(?:khối|hình)\s+chóp/i.test(questionText)) {
    const hasTriangularBase =
      /S\s*[.,]?\s*ABC\b|đáy\s+ABC\b/i.test(questionText);
    const isRightTriangleAtB = /tam giác vuông tại B/i.test(questionText);
    const isEquilateralBase = /tam giác đều/i.test(questionText);
    const hasPerpendicularHeight =
      /SA\s*(?:vuông\s+góc|\\perp|⊥).*?(?:mặt\s+phẳng|đáy|ABC)/iu.test(questionText);
    const apex = isRightTriangleAtB
      ? hasPerpendicularHeight
        ? { x: 85, y: 45 }
        : { x: 165, y: 45 }
      : hasPerpendicularHeight
        ? { x: 105, y: 45 }
        : { x: 200, y: 45 };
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
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<g fill="none" stroke="#0f172a" stroke-width="2">
<path d="M${base.a.x} ${base.a.y} L${base.b.x} ${base.b.y} L${base.c.x} ${base.c.y} Z"/>
<path d="M${apex.x} ${apex.y} L${base.a.x} ${base.a.y} M${apex.x} ${apex.y} L${base.b.x} ${base.b.y} M${apex.x} ${apex.y} L${base.c.x} ${base.c.y}"/>
${rightAngleMarkers}
</g>
<g fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="600">
<text x="${base.a.x - 17}" y="${base.a.y + 18}">A</text><text x="${base.b.x + 4}" y="${base.b.y + 18}">B</text>
<text x="${base.c.x + 4}" y="${base.c.y - 2}">C</text><text x="${apex.x - 7}" y="${apex.y - 2}">S</text>
${relationLabel}
${dimensionLabels}
</g>
</svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<g fill="none" stroke="#0f172a" stroke-width="2">
<path d="M85 190 L290 190 L340 140 L135 140 Z"/>
<path d="M190 35 L85 190 M190 35 L290 190 M190 35 L340 140"/>
<path d="M190 35 L135 140" stroke-dasharray="6 5"/>
</g>
<g fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="600">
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
      diagramSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280" preserveAspectRatio="xMidYMid meet">
<g fill="none" stroke="#0f172a" stroke-width="2">
<path d="M65 190 L220 190 L125 105 Z"/>
<path d="M180 135 L335 135 L240 50 Z"/>
<path d="M65 190 L180 135 M220 190 L335 135 M125 105 L240 50"/>
</g>
<g fill="#0f172a" font-family="sans-serif" font-size="14" font-weight="600">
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
