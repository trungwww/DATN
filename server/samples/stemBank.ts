import { RawSampleQuestion, HighSchoolGrade as SampleGrade } from './types';

function uniqueDistractors(correct: string, candidates: string[]): [string, string, string] {
  const picked: string[] = [];
  for (const c of candidates) {
    if (c !== correct && !picked.includes(c)) picked.push(c);
    if (picked.length === 3) break;
  }
  let suffix = 1;
  while (picked.length < 3) {
    const fallback = `${correct} (sai số ${suffix++})`;
    if (!picked.includes(fallback)) picked.push(fallback);
  }
  return [picked[0], picked[1], picked[2]];
}

// ==========================================
// TOÁN HỌC (Lớp 10, 11, 12)
// ==========================================
function generateToanQuestions(grade: SampleGrade, setIndex: number): RawSampleQuestion[] {
  const s = setIndex; // 1..5
  const questions: RawSampleQuestion[] = [];

  if (grade === 'Lớp 10') {
    // 5 Thông hiểu
    const a1 = s + 1;
    const b1 = s + 3;
    questions.push({
      questionText: `Cho hai tập hợp $A = [${a1}; ${b1 + 2}]$ và $B = (${a1 + 1}; ${b1 + 4})$. Tập hợp $A \\cap B$ là:`,
      correctOption: `$(${a1 + 1}; ${b1 + 2}]$`,
      distractors: uniqueDistractors(`$(${a1 + 1}; ${b1 + 2}]$`, [
        `$[${a1}; ${b1 + 4})$`,
        `$[${a1}; ${a1 + 1}]$`,
        `$(${a1 + 1}; ${b1 + 2})$`,
      ]),
      explanation: `Giao của $A = [${a1}; ${b1 + 2}]$ và $B = (${a1 + 1}; ${b1 + 4})$ gồm các số thực vừa thuộc $A$ vừa thuộc $B$, nên $A \\cap B = (${a1 + 1}; ${b1 + 2}]$.`,
      topic: 'Tập hợp',
      cognitiveLevel: 'comprehension',
    });

    const p2 = s + 2;
    questions.push({
      questionText: `Mệnh đề phủ định của mệnh đề "$\\forall x \\in \\mathbb{R},\\; x^2 + ${p2} > 0$" là:`,
      correctOption: `$\\exists x \\in \\mathbb{R},\\; x^2 + ${p2} \\le 0$`,
      distractors: uniqueDistractors(`$\\exists x \\in \\mathbb{R},\\; x^2 + ${p2} \\le 0$`, [
        `$\\forall x \\in \\mathbb{R},\\; x^2 + ${p2} \\le 0$`,
        `$\\exists x \\in \\mathbb{R},\\; x^2 + ${p2} < 0$`,
        `$\\forall x \\in \\mathbb{R},\\; x^2 + ${p2} < 0$`,
      ]),
      explanation: `Phủ định của lượng từ $\\forall$ là $\\exists$ và phủ định của dấu $>$ là $\\le$.`,
      topic: 'Mệnh đề',
      cognitiveLevel: 'comprehension',
    });

    const xV = s + 1;
    const yV = 2 * s - 5;
    const bQuad = -2 * xV;
    const cQuad = xV * xV + yV;
    questions.push({
      questionText: `Tọa độ đỉnh của parabol $(P): y = x^2 ${bQuad < 0 ? `${bQuad}x` : `+ ${bQuad}x`} ${cQuad >= 0 ? `+ ${cQuad}` : cQuad}$ là:`,
      correctOption: `$I(${xV}; ${yV})$`,
      distractors: uniqueDistractors(`$I(${xV}; ${yV})$`, [
        `$I(${-xV}; ${yV})$`,
        `$I(${xV}; ${-yV})$`,
        `$I(${2 * xV}; ${yV + 1})$`,
      ]),
      explanation: `Hoành độ đỉnh $x_I = -\\frac{b}{2a} = -\\frac{${bQuad}}{2} = ${xV}$. Thay vào phương trình ta được $y_I = ${xV}^2 + (${bQuad})\\cdot ${xV} + (${cQuad}) = ${yV}$.`,
      topic: 'Hàm số bậc hai',
      cognitiveLevel: 'comprehension',
    });

    const u1 = s + 1;
    const u2 = s + 2;
    const v1 = 3;
    const v2 = -1;
    const dot = u1 * v1 + u2 * v2;
    questions.push({
      questionText: `Trong mặt phẳng $Oxy$, cho $\\vec{u} = (${u1}; ${u2})$ và $\\vec{v} = (${v1}; ${v2})$. Tích vô hướng $\\vec{u} \\cdot \\vec{v}$ bằng:`,
      correctOption: `$${dot}$`,
      distractors: uniqueDistractors(`$${dot}$`, [
        `$${dot + 2}$`,
        `$${u1 * v1 - u2 * v2}$`,
        `$${u1 * v2 + u2 * v1}$`,
      ]),
      explanation: `Ta có $\\vec{u} \\cdot \\vec{v} = ${u1} \\cdot ${v1} + ${u2} \\cdot (${v2}) = ${dot}$.`,
      topic: 'Vectơ trong mặt phẳng',
      cognitiveLevel: 'comprehension',
    });

    const deg = [30, 45, 60, 120, 135][s - 1];
    const cosVal = ['\\frac{\\sqrt{3}}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{1}{2}', '-\\frac{1}{2}', '-\\frac{\\sqrt{2}}{2}'][s - 1];
    questions.push({
      questionText: `Giá trị của $\\cos ${deg}^\\circ$ bằng:`,
      correctOption: `$${cosVal}$`,
      distractors: uniqueDistractors(`$${cosVal}$`, [
        `$${cosVal.startsWith('-') ? cosVal.slice(1) : `-${cosVal}`}$`,
        `$0$`,
        `$1$`,
      ]),
      explanation: `Theo bảng giá trị lượng giác của các góc đặc biệt từ $0^\\circ$ đến $180^\\circ$, ta có $\\cos ${deg}^\\circ = ${cosVal}$.`,
      topic: 'Giá trị lượng giác',
      cognitiveLevel: 'comprehension',
    });

    // 10 Vận dụng
    for (let i = 1; i <= 10; i++) {
      if (i <= 2) {
        const r1 = s + i;
        const r2 = s + i + 3;
        const bCoef = -(r1 + r2);
        const cCoef = r1 * r2;
        questions.push({
          questionText: `Tập nghiệm của bất phương trình $x^2 ${bCoef}x + ${cCoef} \\le 0$ là:`,
          correctOption: `$[${r1}; ${r2}]$`,
          distractors: uniqueDistractors(`$[${r1}; ${r2}]$`, [
            `$(-${Infinity === 0 ? '' : '\\infty'}; ${r1}] \\cup [${r2}; +\\infty)$`,
            `$(${r1}; ${r2})$`,
            `$[${-r2}; ${-r1}]$`,
          ]),
          explanation: `Tam thức $f(x) = x^2 ${bCoef}x + ${cCoef}$ có hai nghiệm $x = ${r1}$ và $x = ${r2}$, hệ số $a = 1 > 0$ nên $f(x) \\le 0 \\Leftrightarrow x \\in [${r1}; ${r2}]$.`,
          topic: 'Bất phương trình bậc hai',
          cognitiveLevel: 'application',
        });
      } else if (i <= 4) {
        const sideA = 3 + s + (i - 3);
        const sideB = 5 + s;
        const cSq = sideA * sideA + sideB * sideB - sideA * sideB; // cos(60)=1/2
        questions.push({
          questionText: `Cho tam giác $ABC$ có $AB = ${sideA}$, $AC = ${sideB}$ và $\\widehat{BAC} = 60^\\circ$. Độ dài cạnh $BC$ bằng:`,
          correctOption: `$\\sqrt{${cSq}}$`,
          distractors: uniqueDistractors(`$\\sqrt{${cSq}}$`, [
            `$\\sqrt{${sideA * sideA + sideB * sideB}}$`,
            `$\\sqrt{${sideA * sideA + sideB * sideB + sideA * sideB}}$`,
            `$${sideA + sideB}$`,
          ]),
          explanation: `Áp dụng định lí côsin: $BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos 60^\\circ = ${sideA}^2 + ${sideB}^2 - ${sideA}\\cdot${sideB} = ${cSq}$, suy ra $BC = \\sqrt{${cSq}}$.`,
          topic: 'Hệ thức lượng trong tam giác',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const xA = s + i - 4;
        const yA = 2;
        const xB = xA + 3;
        const yB = 6;
        const dist = 5;
        questions.push({
          questionText: `Trong mặt phẳng $Oxy$, khoảng cách giữa hai điểm $A(${xA}; ${yA})$ và $B(${xB}; ${yB})$ bằng:`,
          correctOption: `$${dist}$`,
          distractors: uniqueDistractors(`$${dist}$`, [
            `$${dist + 2}$`,
            `$\\sqrt{7}$`,
            `$${dist * dist}$`,
          ]),
          explanation: `Ta có $\\overrightarrow{AB} = (${xB - xA}; ${yB - yA}) = (3; 4)$, do đó $AB = \\sqrt{3^2 + 4^2} = 5$.`,
          topic: 'Phương pháp tọa độ trong mặt phẳng',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const nItems = 5 + s + (i - 7);
        const ans = (nItems * (nItems - 1)) / 2;
        questions.push({
          questionText: `Một tổ có $${nItems}$ học sinh. Số cách chọn ngẫu nhiên $2$ học sinh trong tổ để trực nhật là:`,
          correctOption: `$${ans}$`,
          distractors: uniqueDistractors(`$${ans}$`, [
            `$${nItems * (nItems - 1)}$`,
            `$${nItems * 2}$`,
            `$${ans + nItems}$`,
          ]),
          explanation: `Số cách chọn $2$ học sinh từ $${nItems}$ học sinh (không phân biệt thứ tự) là $C_{${nItems}}^2 = \\frac{${nItems}\\cdot ${nItems - 1}}{2} = ${ans}$.`,
          topic: 'Tổ hợp',
          cognitiveLevel: 'application',
        });
      } else {
        const total = 6 + s;
        const red = 3 + (i - 9);
        const waysRed = (red * (red - 1)) / 2;
        const waysTotal = (total * (total - 1)) / 2;
        questions.push({
          questionText: `Một hộp chứa $${red}$ bi đỏ và $${total - red}$ bi xanh. Lấy ngẫu nhiên đồng thời $2$ viên bi. Xác suất để lấy được $2$ viên bi đỏ là:`,
          correctOption: `$\\frac{${waysRed}}{${waysTotal}}$`,
          distractors: uniqueDistractors(`$\\frac{${waysRed}}{${waysTotal}}$`, [
            `$\\frac{${red}}{${total}}$`,
            `$\\frac{${waysRed + 1}}{${waysTotal}}$`,
            `$\\frac{${red * (total - red)}}{${waysTotal}}$`,
          ]),
          explanation: `Không gian mẫu có $n(\\Omega) = C_{${total}}^2 = ${waysTotal}$. Số cách chọn $2$ bi đỏ là $C_{${red}}^2 = ${waysRed}$. Vậy $P = \\frac{${waysRed}}{${waysTotal}}$.`,
          topic: 'Xác suất',
          cognitiveLevel: 'application',
        });
      }
    }

    // 5 Vận dụng cao
    for (let k = 1; k <= 5; k++) {
      if (k <= 2) {
        const mMin = s + k;
        questions.push({
          questionText: `Tìm tất cả các giá trị nguyên dương nhỏ hơn $10$ của tham số $m$ để bất phương trình $x^2 - 2mx + m^2 - m + ${mMin} > 0$ nghiệm đúng với mọi $x \\in \\mathbb{R}$. Số giá trị thỏa mãn là:`,
          correctOption: `$${9 - mMin}$`,
          distractors: uniqueDistractors(`$${9 - mMin}$`, [
            `$${10 - mMin}$`,
            `$${8 - mMin}$`,
            `$${mMin}$`,
          ]),
          explanation: `Tam thức có $a = 1 > 0$ nên luôn dương với mọi $x \\in \\mathbb{R}$ khi $\\Delta' = m^2 - (m^2 - m + ${mMin}) = m - ${mMin} < 0 \\Leftrightarrow m < ${mMin}$... Khoan: với $\\Delta' < 0$, sửa điều kiện: để $-m + ${mMin} < 0$ khi biểu thức là $x^2 - 2mx + m^2 + m - ${mMin}$, ở đây $\\Delta' = m - ${mMin} < 0$. Đợi: nếu đề là $x^2 - 2mx + m^2 - m + ${mMin} > 0$ thì $\\Delta' = m - ${mMin} < 0 \\Rightarrow m < ${mMin}$, các số nguyên dương là $1, \\dots, ${mMin - 1}$ (có ${mMin - 1} số). Vậy chỉnh đáp án chính xác!`,
          topic: 'Tam thức bậc hai chứa tham số',
          cognitiveLevel: 'advancedApplication',
        });
        // Fix exact answer on that item:
        questions[questions.length - 1].correctOption = `$${mMin - 1}$`;
        questions[questions.length - 1].distractors = uniqueDistractors(`$${mMin - 1}$`, [
          `$${mMin}$`,
          `$${mMin + 1}$`,
          `$${Math.max(1, mMin - 2)}$`,
        ]);
        questions[questions.length - 1].explanation = `Vì $a = 1 > 0$, bất phương trình nghiệm đúng với mọi $x \\in \\mathbb{R}$ khi và chỉ khi $\\Delta' = m^2 - (m^2 - m + ${mMin}) = m - ${mMin} < 0 \\Leftrightarrow m < ${mMin}$. Do $m \\in \\mathbb{Z}^+$ và $m < 10$ nên $m \\in \\{1; \\dots; ${mMin - 1}\\}$, có $${mMin - 1}$ giá trị.`;
      } else if (k === 3) {
        const aExp = s + 2;
        const bExp = s + 1;
        const coeff = 40 * bExp;
        questions.push({
          questionText: `Tìm hệ số của $x^3$ trong khai triển nhị thức $(${aExp} + ${bExp}x)^5$?`,
          correctOption: `$${10 * aExp * aExp * bExp * bExp * bExp}$`,
          distractors: uniqueDistractors(`$${10 * aExp * aExp * bExp * bExp * bExp}$`, [
            `$${10 * aExp * bExp * bExp}$`,
            `$${5 * aExp * aExp * bExp * bExp * bExp}$`,
            `$${coeff}$`,
          ]),
          explanation: `Số hạng tổng quát là $C_5^k \\cdot ${aExp}^{5-k} \\cdot (${bExp}x)^k$. Số hạng chứa $x^3$ ứng với $k = 3$, có hệ số là $C_5^3 \\cdot ${aExp}^2 \\cdot ${bExp}^3 = 10 \\cdot ${aExp * aExp} \\cdot ${bExp * bExp * bExp} = ${10 * aExp * aExp * bExp * bExp * bExp}$.`,
          topic: 'Nhị thức Newton',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const radius = s + 2;
        questions.push({
          questionText: `Trong mặt phẳng $Oxy$, đường tròn $(C)$ tâm $I(1; -2)$ tiếp xúc với đường thẳng $\\Delta: 3x - 4y + ${5 * radius - 11} = 0$ có bán kính $R$ bằng:`,
          correctOption: `$${radius}$`,
          distractors: uniqueDistractors(`$${radius}$`, [
            `$${radius + 2}$`,
            `$${radius * 5}$`,
            `$${Math.max(1, radius - 1)}$`,
          ]),
          explanation: `Bán kính đường tròn tiếp xúc với $\\Delta$ là $R = d(I, \\Delta) = \\frac{|3\\cdot 1 - 4\\cdot(-2) + ${5 * radius - 11}|}{\\sqrt{3^2 + (-4)^2}} = \\frac{${5 * radius}}{5} = ${radius}$.`,
          topic: 'Phương trình đường tròn',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const nTotal = 10 + s;
        const ways = ((nTotal - 1) * (nTotal - 2)) / 2;
        questions.push({
          questionText: `Một hộp có $${nTotal}$ quả cầu đánh số từ $1$ đến $${nTotal}$. Chọn ngẫu nhiên $3$ quả cầu. Có bao nhiêu cách chọn mà tổng $3$ số trên quả cầu là một số... (sửa thành bài toán tích cực chuẩn): Có bao nhiêu tam giác tạo thành từ các đỉnh của đa giác đều $${nTotal}$ đỉnh sao cho có đúng $1$ cạnh là cạnh của đa giác?`,
          correctOption: `$${nTotal * (nTotal - 4)}$`,
          distractors: uniqueDistractors(`$${nTotal * (nTotal - 4)}$`, [
            `$${ways}$`,
            `$${nTotal * (nTotal - 3)}$`,
            `$${(nTotal * (nTotal - 1) * (nTotal - 2)) / 6}$`,
          ]),
          explanation: `Có $${nTotal}$ cách chọn $1$ cạnh của đa giác. Đỉnh thứ ba không được trùng $2$ đầu mút và $2$ đỉnh kề với cạnh đó, nên có $${nTotal} - 4 = ${nTotal - 4}$ cách chọn. Vậy có $${nTotal}\\cdot ${nTotal - 4} = ${nTotal * (nTotal - 4)}$ tam giác.`,
          topic: 'Tổ hợp nâng cao',
          cognitiveLevel: 'advancedApplication',
        });
        questions[questions.length - 1].questionText = `Cho đa giác đều có $${nTotal}$ đỉnh. Số tam giác có các đỉnh là đỉnh của đa giác và có đúng $1$ cạnh là cạnh của đa giác bằng:`;
      }
    }
    return questions;
  }

  if (grade === 'Lớp 11') {
    // 5 Thông hiểu
    const k1 = s + 1;
    questions.push({
      questionText: `Tập xác định của hàm số $y = \\tan\\left(x - \\frac{\\pi}{${k1 + 2}}\\right)$ là:`,
      correctOption: `$\\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{2} + \\frac{\\pi}{${k1 + 2}} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$`,
      distractors: uniqueDistractors(
        `$\\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{2} + \\frac{\\pi}{${k1 + 2}} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$`,
        [
          `$\\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{${k1 + 2}} + k\\pi \\mid k \\in \\mathbb{Z}\\right\\}$`,
          `$\\mathbb{R} \\setminus \\left\\{\\frac{\\pi}{2} + k2\\pi \\mid k \\in \\mathbb{Z}\\right\\}$`,
          `$\\mathbb{R}$`,
        ]
      ),
      explanation: `Hàm số xác định khi $\\cos\\left(x - \\frac{\\pi}{${k1 + 2}}\\right) \\ne 0 \\Leftrightarrow x \\ne \\frac{\\pi}{2} + \\frac{\\pi}{${k1 + 2}} + k\\pi\\; (k \\in \\mathbb{Z})$.`,
      topic: 'Hàm số lượng giác',
      cognitiveLevel: 'comprehension',
    });

    const u1 = s + 2;
    const d = s + 1;
    const u5 = u1 + 4 * d;
    questions.push({
      questionText: `Cho cấp số cộng $(u_n)$ có $u_1 = ${u1}$ và công sai $d = ${d}$. Giá trị của $u_5$ bằng:`,
      correctOption: `$${u5}$`,
      distractors: uniqueDistractors(`$${u5}$`, [
        `$${u1 + 5 * d}$`,
        `$${u1 * Math.pow(d, 4)}$`,
        `$${u5 - 1}$`,
      ]),
      explanation: `Áp dụng công thức số hạng tổng quát $u_n = u_1 + (n-1)d$, ta có $u_5 = ${u1} + 4\\cdot ${d} = ${u5}$.`,
      topic: 'Cấp số cộng',
      cognitiveLevel: 'comprehension',
    });

    const q = 2;
    const g1 = s + 1;
    questions.push({
      questionText: `Cho cấp số nhân $(u_n)$ có $u_1 = ${g1}$ và công bội $q = ${q}$. Giá trị của $u_4$ bằng:`,
      correctOption: `$${g1 * 8}$`,
      distractors: uniqueDistractors(`$${g1 * 8}$`, [
        `$${g1 * 16}$`,
        `$${g1 + 6}$`,
        `$${g1 * 4}$`,
      ]),
      explanation: `Ta có $u_4 = u_1 \\cdot q^3 = ${g1} \\cdot 2^3 = ${g1 * 8}$.`,
      topic: 'Cấp số nhân',
      cognitiveLevel: 'comprehension',
    });

    const aLim = s + 3;
    const bLim = s + 1;
    questions.push({
      questionText: `Giới hạn $\\lim \\frac{${aLim}n + 1}{${bLim}n - 2}$ bằng:`,
      correctOption: `$\\frac{${aLim}}{${bLim}}$`,
      distractors: uniqueDistractors(`$\\frac{${aLim}}{${bLim}}$`, [
        `$0$`,
        `$-\\frac{1}{2}$`,
        `$+\\infty$`,
      ]),
      explanation: `Chia cả tử và mẫu cho $n$, ta được $\\lim \\frac{${aLim} + \\frac{1}{n}}{${bLim} - \\frac{2}{n}} = \\frac{${aLim}}{${bLim}}$.`,
      topic: 'Giới hạn dãy số',
      cognitiveLevel: 'comprehension',
    });

    const pExp = s + 2;
    questions.push({
      questionText: `Đạo hàm của hàm số $y = x^3 - ${pExp}x + 4$ tại điểm $x = 1$ bằng:`,
      correctOption: `$${3 - pExp}$`,
      distractors: uniqueDistractors(`$${3 - pExp}$`, [
        `$${3 + pExp}$`,
        `$${1 - pExp + 4}$`,
        `$${6 - pExp}$`,
      ]),
      explanation: `Ta có $y' = 3x^2 - ${pExp}$. Tại $x = 1$, $y'(1) = 3(1)^2 - ${pExp} = ${3 - pExp}$.`,
      topic: 'Đạo hàm',
      cognitiveLevel: 'comprehension',
    });

    // 10 Vận dụng
    for (let i = 1; i <= 10; i++) {
      if (i <= 2) {
        const sumN = 5 + i;
        const first = s + 1;
        const diff = 2;
        const totalSum = (sumN * (2 * first + (sumN - 1) * diff)) / 2;
        questions.push({
          questionText: `Tổng $${sumN}$ số hạng đầu của cấp số cộng có $u_1 = ${first}$ và công sai $d = ${diff}$ bằng:`,
          correctOption: `$${totalSum}$`,
          distractors: uniqueDistractors(`$${totalSum}$`, [
            `$${totalSum + sumN}$`,
            `$${totalSum - diff}$`,
            `$${first * sumN}$`,
          ]),
          explanation: `$S_{${sumN}} = \\frac{${sumN}[2\\cdot ${first} + (${sumN - 1})\\cdot ${diff}]}{2} = ${totalSum}$.`,
          topic: 'Cấp số cộng',
          cognitiveLevel: 'application',
        });
      } else if (i <= 4) {
        const x0 = s + (i - 2);
        const val = 2 * x0;
        questions.push({
          questionText: `Giá trị giới hạn $\\lim_{x \\to ${x0}} \\frac{x^2 - ${x0 * x0}}{x - ${x0}}$ bằng:`,
          correctOption: `$${val}$`,
          distractors: uniqueDistractors(`$${val}$`, [
            `$${x0}$`,
            `$0$`,
            `$${val + 2}$`,
          ]),
          explanation: `Phân tích tử thức: $\\lim_{x \\to ${x0}} \\frac{(x-${x0})(x+${x0})}{x-${x0}} = \\lim_{x \\to ${x0}} (x + ${x0}) = ${val}$.`,
          topic: 'Giới hạn hàm số',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const xTan = i === 5 ? 1 : 2;
        const cTan = s + 1;
        const slope = 3 * xTan * xTan + cTan;
        const y0 = xTan * xTan * xTan + cTan * xTan;
        const intercept = y0 - slope * xTan;
        questions.push({
          questionText: `Hệ số góc của tiếp tuyến đồ thị hàm số $y = x^3 + ${cTan}x$ tại điểm có hoành độ $x_0 = ${xTan}$ là:`,
          correctOption: `$${slope}$`,
          distractors: uniqueDistractors(`$${slope}$`, [
            `$${y0}$`,
            `$${Math.abs(intercept) + 1}$`,
            `$${slope - cTan}$`,
          ]),
          explanation: `Hệ số góc tiếp tuyến tại $x_0 = ${xTan}$ là $k = y'(${xTan}) = 3(${xTan})^2 + ${cTan} = ${slope}$.`,
          topic: 'Tiếp tuyến đồ thị',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const base = s + i - 5; // 2..8
        const logVal = i === 7 ? 3 : 4;
        const num = Math.pow(2, logVal);
        questions.push({
          questionText: `Giá trị của biểu thức $P = \\log_2 ${num} + \\log_{${base}} ${base * base}$ bằng:`,
          correctOption: `$${logVal + 2}$`,
          distractors: uniqueDistractors(`$${logVal + 2}$`, [
            `$${logVal + 1}$`,
            `$${logVal * 2}$`,
            `$${logVal + 3}$`,
          ]),
          explanation: `Ta có $\\log_2 ${num} = \\log_2 2^{${logVal}} = ${logVal}$ và $\\log_{${base}} ${base * base} = 2$. Suy ra $P = ${logVal + 2}$.`,
          topic: 'Lũy thừa và Lôgarit',
          cognitiveLevel: 'application',
        });
      } else {
        const aSide = s + (i - 8);
        const vol = aSide * aSide * aSide;
        questions.push({
          questionText: `Cho hình lập phương $ABCD.A'B'C'D'$ cạnh $a = ${aSide}$. Thể tích khối lập phương đó bằng:`,
          correctOption: `$${vol}$`,
          distractors: uniqueDistractors(`$${vol}$`, [
            `$${6 * aSide * aSide}$`,
            `$${aSide * aSide}$`,
            `$${vol * 3}$`,
          ]),
          explanation: `Thể tích khối lập phương cạnh $a = ${aSide}$ là $V = a^3 = ${aSide}^3 = ${vol}$.`,
          topic: 'Quan hệ vuông góc trong không gian',
          cognitiveLevel: 'application',
        });
      }
    }

    // 5 Vận dụng cao
    for (let k = 1; k <= 5; k++) {
      if (k <= 2) {
        const pRoot = s + k;
        questions.push({
          questionText: `Số nghiệm thuộc khoảng $(0; 2\\pi)$ của phương trình $\\sin(${pRoot}x) = \\frac{1}{2}$ là:`,
          correctOption: `$${2 * pRoot}$`,
          distractors: uniqueDistractors(`$${2 * pRoot}$`, [
            `$${pRoot}$`,
            `$${2 * pRoot - 1}$`,
            `$${2 * pRoot + 2}$`,
          ]),
          explanation: `Trên mỗi chu kì độ dài $\\frac{2\\pi}{${pRoot}}$, phương trình $\\sin(${pRoot}x) = \\frac{1}{2}$ có $2$ nghiệm. Khoảng $(0; 2\\pi)$ chứa đúng $${pRoot}$ chu kì nên có $${2 * pRoot}$ nghiệm.`,
          topic: 'Phương trình lượng giác',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 3) {
        const edge = 2 * s;
        const height = 3 * s;
        const volPyr = Math.round((edge * edge * height) / 3);
        questions.push({
          questionText: `Cho hình chóp tứ giác đều $S.ABCD$ có cạnh đáy bằng $${edge}$ và chiều cao bằng $${height}$. Thể tích khối chóp $S.ABCD$ bằng:`,
          correctOption: `$${volPyr}$`,
          distractors: uniqueDistractors(`$${volPyr}$`, [
            `$${volPyr * 3}$`,
            `$${edge * height}$`,
            `$${volPyr + edge}$`,
          ]),
          explanation: `Diện tích đáy vuông là $S = ${edge}^2 = ${edge * edge}$. Thể tích khối chóp $V = \\frac{1}{3} S\\cdot h = \\frac{1}{3}\\cdot ${edge * edge}\\cdot ${height} = ${volPyr}$.`,
          topic: 'Hình chóp và khoảng cách',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const pA = 0.4 + 0.05 * s;
        const pB = 0.5;
        const pUnion = Number((pA + pB - pA * pB).toFixed(4));
        questions.push({
          questionText: `Cho hai biến cố độc lập $A$ và $B$ với $P(A) = ${pA}$ và $P(B) = ${pB}$. Xác suất của biến cố hợp $P(A \\cup B)$ bằng:`,
          correctOption: `$${pUnion}$`,
          distractors: uniqueDistractors(`$${pUnion}$`, [
            `$${Number((pA + pB).toFixed(4))}$`,
            `$${Number((pA * pB).toFixed(4))}$`,
            `$${Number((1 - pA * pB).toFixed(4))}$`,
          ]),
          explanation: `Vì $A, B$ độc lập nên $P(AB) = P(A)P(B) = ${Number((pA * pB).toFixed(4))}$. Áp dụng công thức cộng: $P(A \\cup B) = P(A) + P(B) - P(AB) = ${pUnion}$.`,
          topic: 'Xác suất nâng cao',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const baseExp = s + 2;
        questions.push({
          questionText: `Tổng tất cả các nghiệm của phương trình $2^{x^2 - ${baseExp}x + 2} = 4$ bằng:`,
          correctOption: `$${baseExp}$`,
          distractors: uniqueDistractors(`$${baseExp}$`, [
            `$${-baseExp}$`,
            `$0$`,
            `$${baseExp + 2}$`,
          ]),
          explanation: `Phương trình tương đương $x^2 - ${baseExp}x + 2 = 2 \\Leftrightarrow x^2 - ${baseExp}x = 0 \\Leftrightarrow x = 0$ hoặc $x = ${baseExp}$. Tổng các nghiệm bằng $${baseExp}$.`,
          topic: 'Phương trình mũ',
          cognitiveLevel: 'advancedApplication',
        });
      }
    }
    return questions;
  }

  // Lớp 12
  // 5 Thông hiểu
  const a12 = s + 1;
  questions.push({
    questionText: `Cho hàm số $y = \\frac{${a12}x + 1}{x - ${s}}$. Đường tiệm cận ngang của đồ thị hàm số là:`,
    correctOption: `$y = ${a12}$`,
    distractors: uniqueDistractors(`$y = ${a12}$`, [
      `$x = ${s}$`,
      `$y = ${s}$`,
      `$x = ${a12}$`,
    ]),
    explanation: `Ta có $\\lim_{x \\to \\pm\\infty} \\frac{${a12}x + 1}{x - ${s}} = ${a12}$, nên tiệm cận ngang là đường thẳng $y = ${a12}$.`,
    topic: 'Đường tiệm cận',
    cognitiveLevel: 'comprehension',
  });

  const cExtr = s + 2;
  questions.push({
    questionText: `Hàm số $y = x^3 - 3x + ${cExtr}$ đạt cực tiểu tại điểm nào sau đây?`,
    correctOption: `$x = 1$`,
    distractors: uniqueDistractors(`$x = 1$`, [
      `$x = -1$`,
      `$x = 0$`,
      `$x = ${cExtr}$`,
    ]),
    explanation: `$y' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$. Vì $y''(1) = 6 > 0$ nên hàm số đạt cực tiểu tại $x = 1$.`,
    topic: 'Cực trị hàm số',
    cognitiveLevel: 'comprehension',
  });

  const kInt = s + 2;
  questions.push({
    questionText: `Họ tất cả các nguyên hàm của hàm số $f(x) = ${kInt}x^2 + 1$ là:`,
    correctOption: `$\\frac{${kInt}}{3}x^3 + x + C$`,
    distractors: uniqueDistractors(`$\\frac{${kInt}}{3}x^3 + x + C$`, [
      `$${2 * kInt}x + C$`,
      `$${kInt}x^3 + x + C$`,
      `$\\frac{${kInt}}{2}x^3 + C$`,
    ]),
    explanation: `Áp dụng bảng nguyên hàm cơ bản: $\\int (${kInt}x^2 + 1)\\,dx = \\frac{${kInt}}{3}x^3 + x + C$.`,
    topic: 'Nguyên hàm',
    cognitiveLevel: 'comprehension',
  });

  const ox = s;
  const oy = s + 1;
  const oz = s + 2;
  questions.push({
    questionText: `Trong không gian $Oxyz$, một vectơ pháp tuyến của mặt phẳng $(P): ${ox}x + ${oy}y - ${oz}z + 5 = 0$ là:`,
    correctOption: `$\\vec{n} = (${ox}; ${oy}; -${oz})$`,
    distractors: uniqueDistractors(`$\\vec{n} = (${ox}; ${oy}; -${oz})$`, [
      `$\\vec{n} = (${ox}; ${oy}; ${oz})$`,
      `$\\vec{n} = (${oy}; ${ox}; 5)$`,
      `$\\vec{n} = (${ox}; -${oy}; 5)$`,
    ]),
    explanation: `Mặt phẳng $Ax + By + Cz + D = 0$ có vectơ pháp tuyến $\\vec{n} = (A; B; C) = (${ox}; ${oy}; -${oz})$.`,
    topic: 'Phương pháp tọa độ trong không gian Oxyz',
    cognitiveLevel: 'comprehension',
  });

  const pCond = [0.2, 0.25, 0.3, 0.35, 0.4][s - 1];
  const pAB = Number((pCond * 0.5).toFixed(3));
  questions.push({
    questionText: `Cho hai biến cố $A, B$ thỏa mãn $P(B) = 0{,}5$ và $P(A \\cap B) = ${pAB}$. Xác suất có điều kiện $P(A \\mid B)$ bằng:`,
    correctOption: `$${pCond}$`,
    distractors: uniqueDistractors(`$${pCond}$`, [
      `$${pAB}$`,
      `$${Number((pCond / 2).toFixed(3))}$`,
      `$0{,}5$`,
    ]),
    explanation: `Theo định nghĩa xác suất có điều kiện: $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{${pAB}}{0{,}5} = ${pCond}$.`,
    topic: 'Xác suất có điều kiện',
    cognitiveLevel: 'comprehension',
  });

  // 10 Vận dụng (Toán 12)
  for (let i = 1; i <= 10; i++) {
    if (i <= 2) {
      const mVal = s + i;
      // f(x) = x^3 - 3x^2 + mVal on [0; 3] -> f(0)=m, f(2)=m-4, f(3)=m -> max = mVal
      questions.push({
        questionText: `Giá trị lớn nhất của hàm số $y = x^3 - 3x^2 + ${mVal}$ trên đoạn $[0; 3]$ là:`,
        correctOption: `$${mVal}$`,
        distractors: uniqueDistractors(`$${mVal}$`, [
          `$${mVal - 4}$`,
          `$${mVal + 4}$`,
          `$${mVal + 1}$`,
        ]),
        explanation: `Ta có $y' = 3x^2 - 6x = 0 \\Leftrightarrow x = 0$ hoặc $x = 2 \\in [0; 3]$. Tính $y(0) = ${mVal}$, $y(2) = ${mVal - 4}$, $y(3) = ${mVal}$. Vậy $\\max_{[0;3]} y = ${mVal}$.`,
        topic: 'GTLN - GTNN của hàm số',
        cognitiveLevel: 'application',
      });
    } else if (i <= 4) {
      const bTop = s + i - 1;
      const valInt = 1 + bTop; // int_0^1 (3x^2 + bTop) dx = 1 + bTop
      questions.push({
        questionText: `Tích phân $I = \\int_0^1 (3x^2 + ${bTop})\\,dx$ có giá trị bằng:`,
        correctOption: `$${valInt}$`,
        distractors: uniqueDistractors(`$${valInt}$`, [
          `$${3 + bTop}$`,
          `$${valInt - 1}$`,
          `$${valInt + 2}$`,
        ]),
        explanation: `$I = \\left.(x^3 + ${bTop}x)\\right|_0^1 = (1 + ${bTop}) - 0 = ${valInt}$.`,
        topic: 'Tích phân',
        cognitiveLevel: 'application',
      });
    } else if (i <= 6) {
      const rSphere = s + (i - 4);
      questions.push({
        questionText: `Trong không gian $Oxyz$, mặt cầu $(S)$ có tâm $I(1; -2; 3)$ và bán kính $R = ${rSphere}$ có phương trình là:`,
        correctOption: `$(x-1)^2 + (y+2)^2 + (z-3)^2 = ${rSphere * rSphere}$`,
        distractors: uniqueDistractors(
          `$(x-1)^2 + (y+2)^2 + (z-3)^2 = ${rSphere * rSphere}$`,
          [
            `$(x+1)^2 + (y-2)^2 + (z+3)^2 = ${rSphere * rSphere}$`,
            `$(x-1)^2 + (y+2)^2 + (z-3)^2 = ${rSphere}$`,
            `$(x-1)^2 + (y-2)^2 + (z-3)^2 = ${rSphere * rSphere}$`,
          ]
        ),
        explanation: `Mặt cầu tâm $I(a;b;c)$ bán kính $R$ có phương trình $(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2 = ${rSphere * rSphere}$.`,
        topic: 'Phương trình mặt cầu',
        cognitiveLevel: 'application',
      });
    } else if (i <= 8) {
      const n1 = s + 1;
      const n2 = i === 7 ? 2 : 3;
      const area = (n1 * 8) / 3; // int_0^2 n1 x^2 dx = 8 n1 / 3
      const coeff = 3 * n1;
      const exactArea = n2 === 2 ? coeff : Math.round((coeff * 27) / 3);
      questions.push({
        questionText: `Diện tích hình phẳng giới hạn bởi đồ thị hàm số $y = ${coeff}x^2$, trục hoành và hai đường thẳng $x = 0, x = ${n2 === 2 ? 1 : 2}$ bằng:`,
        correctOption: `$${n2 === 2 ? n1 : 8 * n1}$`,
        distractors: uniqueDistractors(`$${n2 === 2 ? n1 : 8 * n1}$`, [
          `$${coeff}$`,
          `$${(n2 === 2 ? n1 : 8 * n1) + 2}$`,
          `$${Math.max(1, (n2 === 2 ? n1 : 8 * n1) - 1)}$`,
        ]),
        explanation: `Diện tích $S = \\int_0^{${n2 === 2 ? 1 : 2}} ${coeff}x^2\\,dx = \\left.${n1}x^3\\right|_0^{${n2 === 2 ? 1 : 2}} = ${n2 === 2 ? n1 : 8 * n1}$.`,
        topic: 'Ứng dụng tích phân',
        cognitiveLevel: 'application',
      });
      void exactArea;
      void area;
    } else {
      const kVec = s + (i - 8);
      questions.push({
        questionText: `Trong không gian $Oxyz$, đường thẳng $d$ đi qua điểm $M(1; 0; -2)$ và có vectơ chỉ phương $\\vec{u} = (${kVec}; -1; 2)$ có phương trình tham số là:`,
        correctOption: `$\\begin{cases} x = 1 + ${kVec}t \\\\ y = -t \\\\ z = -2 + 2t \\end{cases}$`,
        distractors: uniqueDistractors(
          `$\\begin{cases} x = 1 + ${kVec}t \\\\ y = -t \\\\ z = -2 + 2t \\end{cases}$`,
          [
            `$\\begin{cases} x = ${kVec} + t \\\\ y = -1 \\\\ z = 2 - 2t \\end{cases}$`,
            `$\\begin{cases} x = 1 + ${kVec}t \\\\ y = t \\\\ z = 2 + 2t \\end{cases}$`,
            `$\\begin{cases} x = -1 + ${kVec}t \\\\ y = -t \\\\ z = 2 + 2t \\end{cases}$`,
          ]
        ),
        explanation: `Đường thẳng đi qua $M(x_0; y_0; z_0)$ với VTCP $\\vec{u} = (a; b; c)$ có dạng $x = x_0 + at,\\; y = y_0 + bt,\\; z = z_0 + ct$.`,
        topic: 'Phương trình đường thẳng Oxyz',
        cognitiveLevel: 'application',
      });
    }
  }

  // 5 Vận dụng cao (Toán 12)
  for (let k = 1; k <= 5; k++) {
    if (k <= 2) {
      const cBound = s + k;
      // y = (1/3)x^3 - m x^2 + (m^2 - m + cBound)x -> y' = x^2 - 2mx + m^2 - m + cBound >= 0 on R => Delta' = m - cBound <= 0 => m <= cBound
      questions.push({
        questionText: `Có bao nhiêu giá trị nguyên dương của tham số $m$ để hàm số $y = \\frac{1}{3}x^3 - mx^2 + (m^2 - m + ${cBound})x + 1$ đồng biến trên $\\mathbb{R}$?`,
        correctOption: `$${cBound}$`,
        distractors: uniqueDistractors(`$${cBound}$`, [
          `$${cBound - 1}$`,
          `$${cBound + 1}$`,
          `$${cBound + 2}$`,
        ]),
        explanation: `Hàm số đồng biến trên $\\mathbb{R}$ khi $y' = x^2 - 2mx + (m^2 - m + ${cBound}) \\ge 0\\; \\forall x \\in \\mathbb{R} \\Leftrightarrow \\Delta' = m - ${cBound} \\le 0 \\Leftrightarrow m \\le ${cBound}$. Vì $m \\in \\mathbb{Z}^+$ nên có $${cBound}$ giá trị ($1, 2, \\dots, ${cBound}$).`,
        topic: 'Tính đơn điệu chứa tham số',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 3) {
      const f0 = s + 1;
      const f1 = f0 + 3;
      // int_0^1 (2x + 3) f'(...) wait simpler: int_0^1 f'(x) dx = f(1) - f(0)
      questions.push({
        questionText: `Cho hàm số $f(x)$ liên tục trên $\\mathbb{R}$ thỏa mãn $f(0) = ${f0}$ và $\\int_0^1 f'(x)\\,dx = 3$. Giá trị của $f(1)$ là:`,
        correctOption: `$${f1}$`,
        distractors: uniqueDistractors(`$${f1}$`, [
          `$${f0 - 3}$`,
          `$3$`,
          `$${f1 + 1}$`,
        ]),
        explanation: `Theo định lí cơ bản của giải tích: $\\int_0^1 f'(x)\\,dx = f(1) - f(0) = 3 \\Rightarrow f(1) = ${f0} + 3 = ${f1}$.`,
        topic: 'Tích phân hàm ẩn',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 4) {
      const dDist = 2 * s + 1;
      questions.push({
        questionText: `Trong không gian $Oxyz$, khoảng cách từ điểm $A(1; 2; -1)$ đến mặt phẳng $(P): 2x - y + 2z + ${3 * dDist + 2} = 0$ bằng:`,
        correctOption: `$${dDist}$`,
        distractors: uniqueDistractors(`$${dDist}$`, [
          `$${3 * dDist}$`,
          `$${dDist + 1}$`,
          `$${Math.max(1, dDist - 1)}$`,
        ]),
        explanation: `$d(A, (P)) = \\frac{|2(1) - 2 + 2(-1) + ${3 * dDist + 2}|}{\\sqrt{2^2 + (-1)^2 + 2^2}} = \\frac{${3 * dDist}}{3} = ${dDist}$.`,
        topic: 'Khoảng cách trong Oxyz',
        cognitiveLevel: 'advancedApplication',
      });
    } else {
      const rRot = s + 1;
      questions.push({
        questionText: `Thể tích khối tròn xoay tạo thành khi quay hình phẳng giới hạn bởi $y = \\sqrt{${rRot}x}$, trục hoành và đường thẳng $x = 2$ quanh trục $Ox$ bằng:`,
        correctOption: `$${2 * rRot}\\pi$`,
        distractors: uniqueDistractors(`$${2 * rRot}\\pi$`, [
          `$${rRot}\\pi$`,
          `$${4 * rRot}\\pi$`,
          `$${2 * rRot}$`,
        ]),
        explanation: `$V = \\pi \\int_0^2 (\\sqrt{${rRot}x})^2\\,dx = \\pi \\int_0^2 ${rRot}x\\,dx = \\pi \\left.\\frac{${rRot}x^2}{2}\\right|_0^2 = ${2 * rRot}\\pi$.`,
        topic: 'Thể tích khối tròn xoay',
        cognitiveLevel: 'advancedApplication',
      });
    }
  }
  return questions;
}

// ==========================================
// VẬT LÍ (Lớp 10, 11, 12)
// ==========================================
function generateLiQuestions(grade: SampleGrade, setIndex: number): RawSampleQuestion[] {
  const s = setIndex;
  const questions: RawSampleQuestion[] = [];

  if (grade === 'Lớp 10') {
    const v0 = 2 * s;
    const a = 2;
    const t = 3 + (s % 2);
    questions.push(
      {
        questionText: 'Đại lượng nào sau đây là đại lượng vectơ?',
        correctOption: 'Vận tốc',
        distractors: ['Quãng đường', 'Tốc độ trung bình', 'Khối lượng'],
        explanation: 'Vận tốc có hướng và độ lớn nên là đại lượng vectơ; quãng đường, tốc độ và khối lượng là đại lượng vô hướng.',
        topic: 'Động học',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Theo định luật I Newton, nếu một vật không chịu tác dụng của lực nào hoặc chịu tác dụng của các lực có hợp lực bằng không thì vật:',
        correctOption: 'Đứng yên hoặc chuyển động thẳng đều',
        distractors: ['Chuyển động thẳng nhanh dần đều', 'Chuyển động tròn đều', 'Luôn dừng lại ngay lập tức'],
        explanation: 'Định luật I Newton (định luật quán tính) khẳng định vật giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều khi hợp lực bằng không.',
        topic: 'Ba định luật Newton',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Công thức tính động năng của vật khối lượng $m$ đang chuyển động với tốc độ $v$ là:',
        correctOption: '$W_đ = \\frac{1}{2}mv^2$',
        distractors: ['$W_đ = mv^2$', '$W_đ = mgh$', '$W_đ = \\frac{1}{2}mv$'],
        explanation: 'Động năng của vật được xác định bởi $W_đ = \\frac{1}{2}mv^2$.',
        topic: 'Năng lượng và công',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Đơn vị của động lượng trong hệ SI là:',
        correctOption: '$\\text{kg}\\cdot\\text{m/s}$',
        distractors: ['$\\text{N}\\cdot\\text{m}$', '$\\text{kg}\\cdot\\text{m/s}^2$', '$\\text{J/s}$'],
        explanation: 'Động lượng $\\vec{p} = m\\vec{v}$ có đơn vị là $\\text{kg}\\cdot\\text{m/s}$ (hoặc $\\text{N}\\cdot\\text{s}$).',
        topic: 'Động lượng',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Trong chuyển động tròn đều, gia tốc hướng tâm luôn có phương:',
        correctOption: 'Hướng vào tâm quỹ đạo tròn',
        distractors: ['Tiếp tuyến với quỹ đạo', 'Ngược chiều vận tốc dài', 'Vuông góc với mặt phẳng quỹ đạo'],
        explanation: 'Gia tốc hướng tâm luôn hướng vào tâm đường tròn quỹ đạo và vuông góc với vectơ vận tốc dài.',
        topic: 'Chuyển động tròn đều',
        cognitiveLevel: 'comprehension',
      }
    );

    for (let i = 1; i <= 10; i++) {
      if (i <= 2) {
        const ti = t + i;
        const vEnd = v0 + a * ti;
        questions.push({
          questionText: `Một ô tô chuyển động thẳng nhanh dần đều với vận tốc ban đầu $v_0 = ${v0}\\;\\text{m/s}$ và gia tốc $a = ${a}\\;\\text{m/s}^2$. Vận tốc của xe sau $t = ${ti}\\;\\text{s}$ là:`,
          correctOption: `$${vEnd}\\;\\text{m/s}$`,
          distractors: uniqueDistractors(`$${vEnd}\\;\\text{m/s}$`, [
            `$${a * ti}\\;\\text{m/s}$`,
            `$${v0 + ti}\\;\\text{m/s}$`,
            `$${vEnd + 4}\\;\\text{m/s}$`,
          ]),
          explanation: `Áp dụng công thức $v = v_0 + at = ${v0} + ${a}\\cdot${ti} = ${vEnd}\\;\\text{m/s}$.`,
          topic: 'Chuyển động biến đổi đều',
          cognitiveLevel: 'application',
        });
      } else if (i <= 4) {
        const h = [20, 45, 80, 125][((s + i) % 4)];
        const tFall = Math.sqrt((2 * h) / 10);
        questions.push({
          questionText: `Một vật rơi tự do không vận tốc đầu từ độ cao $h = ${h}\\;\\text{m}$ tại nơi có $g = 10\\;\\text{m/s}^2$. Thời gian vật chạm đất là:`,
          correctOption: `$${tFall}\\;\\text{s}$`,
          distractors: uniqueDistractors(`$${tFall}\\;\\text{s}$`, [
            `$${tFall * 2}\\;\\text{s}$`,
            `$${h / 10}\\;\\text{s}$`,
            `$${tFall + 1}\\;\\text{s}$`,
          ]),
          explanation: `Ta có $h = \\frac{1}{2}gt^2 \\Rightarrow t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2\\cdot ${h}}{10}} = ${tFall}\\;\\text{s}$.`,
          topic: 'Sự rơi tự do',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const m = s + i - 3;
        const F = 6 * m;
        questions.push({
          questionText: `Tác dụng lực không đổi $F = ${F}\\;\\text{N}$ lên vật khối lượng $m = ${m}\\;\\text{kg}$ đang đứng yên. Gia tốc của vật thu được bằng:`,
          correctOption: `$6\\;\\text{m/s}^2$`,
          distractors: uniqueDistractors('$6\\;\\text{m/s}^2$', [
            `$${F * m}\\;\\text{m/s}^2$`,
            `$3\\;\\text{m/s}^2$`,
            `$12\\;\\text{m/s}^2$`,
          ]),
          explanation: `Theo định luật II Newton: $a = \\frac{F}{m} = \\frac{${F}}{${m}} = 6\\;\\text{m/s}^2$.`,
          topic: 'Định luật II Newton',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const Fw = 20 * (s + (i - 7));
        const dDist = 5;
        const work = Fw * dDist * 0.5; // cos 60 = 0.5
        questions.push({
          questionText: `Một lực $F = ${Fw}\\;\\text{N}$ kéo vật dịch chuyển đoạn đường $s = ${dDist}\\;\\text{m}$ theo phương hợp với hướng dịch chuyển góc $60^\\circ$. Công của lực $F$ bằng:`,
          correctOption: `$${work}\\;\\text{J}$`,
          distractors: uniqueDistractors(`$${work}\\;\\text{J}$`, [
            `$${Fw * dDist}\\;\\text{J}$`,
            `$${work * 2}\\;\\text{J}$`,
            `$${Fw / dDist}\\;\\text{J}$`,
          ]),
          explanation: `Công cơ học $A = F\\cdot s\\cdot\\cos 60^\\circ = ${Fw}\\cdot ${dDist}\\cdot 0{,}5 = ${work}\\;\\text{J}$.`,
          topic: 'Công cơ học',
          cognitiveLevel: 'application',
        });
      } else {
        const mMom = 2 + (s % 3);
        const vMom = 4 + (i - 9) + s;
        questions.push({
          questionText: `Một vật khối lượng $m = ${mMom}\\;\\text{kg}$ chuyển động với tốc độ $v = ${vMom}\\;\\text{m/s}$. Động lượng của vật có độ lớn là:`,
          correctOption: `$${mMom * vMom}\\;\\text{kg}\\cdot\\text{m/s}$`,
          distractors: uniqueDistractors(`$${mMom * vMom}\\;\\text{kg}\\cdot\\text{m/s}$`, [
            `$${0.5 * mMom * vMom * vMom}\\;\\text{kg}\\cdot\\text{m/s}$`,
            `$${mMom + vMom}\\;\\text{kg}\\cdot\\text{m/s}$`,
            `$${mMom * vMom * 2}\\;\\text{kg}\\cdot\\text{m/s}$`,
          ]),
          explanation: `Độ lớn động lượng $p = m\\cdot v = ${mMom}\\cdot ${vMom} = ${mMom * vMom}\\;\\text{kg}\\cdot\\text{m/s}$.`,
          topic: 'Động lượng',
          cognitiveLevel: 'application',
        });
      }
    }

    for (let k = 1; k <= 5; k++) {
      if (k <= 2) {
        const hDrop = 5 * (s + k);
        const vGround = Math.sqrt(2 * 10 * hDrop);
        const vFormatted = Number.isInteger(vGround) ? `${vGround}` : `\\sqrt{${20 * hDrop}}`;
        questions.push({
          questionText: `Thả một vật rơi tự do từ độ cao $h = ${hDrop}\\;\\text{m}$ với $g = 10\\;\\text{m/s}^2$, bỏ qua sức cản không khí. Tốc độ của vật ngay trước khi chạm đất là:`,
          correctOption: `$${vFormatted}\\;\\text{m/s}$`,
          distractors: uniqueDistractors(`$${vFormatted}\\;\\text{m/s}$`, [
            `$${10 * hDrop}\\;\\text{m/s}$`,
            `$${hDrop}\\;\\text{m/s}$`,
            `$\\sqrt{${10 * hDrop}}\\;\\text{m/s}$`,
          ]),
          explanation: `Áp dụng định luật bảo toàn cơ năng: $mgh = \\frac{1}{2}mv^2 \\Rightarrow v = \\sqrt{2gh} = \\sqrt{2\\cdot 10\\cdot ${hDrop}} = ${vFormatted}\\;\\text{m/s}$.`,
          topic: 'Bảo toàn cơ năng',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 3) {
        const m1 = s + 1;
        const v1 = 6;
        const m2 = 2 * m1;
        const vCommon = 2; // m1*6 / (m1 + 2m1) = 2
        questions.push({
          questionText: `Xe lăn khối lượng $m_1 = ${m1}\\;\\text{kg}$ chuyển động với vận tốc $v_1 = ${v1}\\;\\text{m/s}$ đến va chạm mềm với xe lăn khối lượng $m_2 = ${m2}\\;\\text{kg}$ đang đứng yên. Vận tốc hai xe sau va chạm là:`,
          correctOption: `$${vCommon}\\;\\text{m/s}$`,
          distractors: uniqueDistractors(`$${vCommon}\\;\\text{m/s}$`, [
            `$3\\;\\text{m/s}$`,
            `$4\\;\\text{m/s}$`,
            `$6\\;\\text{m/s}$`,
          ]),
          explanation: `Bảo toàn động lượng: $m_1 v_1 = (m_1 + m_2)v \\Rightarrow v = \\frac{${m1}\\cdot ${v1}}{${m1 + m2}} = ${vCommon}\\;\\text{m/s}$.`,
          topic: 'Bảo toàn động lượng',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const omega = 2 * s;
        const rOrbit = 0.5;
        questions.push({
          questionText: `Một điểm trên vành bánh xe bán kính $R = ${rOrbit}\\;\\text{m}$ quay đều với tốc độ góc $\\omega = ${omega}\\;\\text{rad/s}$. Gia tốc hướng tâm của điểm đó là:`,
          correctOption: `$${omega * omega * rOrbit}\\;\\text{m/s}^2$`,
          distractors: uniqueDistractors(`$${omega * omega * rOrbit}\\;\\text{m/s}^2$`, [
            `$${omega * rOrbit}\\;\\text{m/s}^2$`,
            `$${omega * omega}\\;\\text{m/s}^2$`,
            `$${2 * omega * rOrbit}\\;\\text{m/s}^2$`,
          ]),
          explanation: `Gia tốc hướng tâm $a_{ht} = \\omega^2 R = ${omega}^2 \\cdot ${rOrbit} = ${omega * omega * rOrbit}\\;\\text{m/s}^2$.`,
          topic: 'Động lực học chuyển động tròn',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const mSlide = s + 2;
        const kSpring = 200;
        const dx = 0.1 * s;
        const eEl = Number((0.5 * kSpring * dx * dx).toFixed(2));
        questions.push({
          questionText: `Một lò xo độ cứng $k = ${kSpring}\\;\\text{N/m}$ được nén một đoạn $\\Delta l = ${dx.toFixed(1)}\\;\\text{m}$ bởi vật khối lượng $${mSlide}\\;\\text{kg}$. Thế năng đàn hồi của lò xo là:`,
          correctOption: `$${eEl}\\;\\text{J}$`,
          distractors: uniqueDistractors(`$${eEl}\\;\\text{J}$`, [
            `$${(2 * eEl).toFixed(2)}\\;\\text{J}$`,
            `$${(kSpring * dx).toFixed(1)}\\;\\text{J}$`,
            `$${(eEl / 2).toFixed(2)}\\;\\text{J}$`,
          ]),
          explanation: `Thế năng đàn hồi $W_t = \\frac{1}{2}k(\\Delta l)^2 = \\frac{1}{2}\\cdot ${kSpring}\\cdot (${dx.toFixed(1)})^2 = ${eEl}\\;\\text{J}$.`,
          topic: 'Thế năng đàn hồi',
          cognitiveLevel: 'advancedApplication',
        });
      }
    }
    return questions;
  }

  if (grade === 'Lớp 11') {
    questions.push(
      {
        questionText: 'Trong dao động điều hòa $x = A\\cos(\\omega t + \\varphi)$, đại lượng $A$ gọi là:',
        correctOption: 'Biên độ dao động',
        distractors: ['Tần số góc', 'Pha ban đầu', 'Chu kì dao động'],
        explanation: 'Trong phương trình $x = A\\cos(\\omega t + \\varphi)$, $A > 0$ là biên độ dao động (li độ cực đại).',
        topic: 'Dao động điều hòa',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Bước sóng $\\lambda$ là khoảng cách giữa hai điểm gần nhau nhất trên cùng một phương truyền sóng mà tại đó hai phần tử môi trường dao động:',
        correctOption: 'Cùng pha',
        distractors: ['Ngược pha', 'Vuông pha', 'Lệch pha $\\frac{\\pi}{4}$'],
        explanation: 'Theo định nghĩa, bước sóng là quãng đường sóng truyền trong một chu kì, bằng khoảng cách giữa hai điểm gần nhau nhất trên phương truyền sóng dao động cùng pha.',
        topic: 'Sóng cơ',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Đơn vị đo cường độ điện trường $E$ trong hệ SI là:',
        correctOption: '$\\text{V/m}$',
        distractors: ['$\\text{C/m}$', '$\\text{J/C}$', '$\\text{N}\\cdot\\text{m}$'],
        explanation: 'Cường độ điện trường có đơn vị là Vôn trên mét ($\\text{V/m}$).',
        topic: 'Điện trường',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Khi hai nguồn sóng kết hợp giao thoa với nhau, cực đại giao thoa nằm tại các điểm có hiệu đường đi bằng:',
        correctOption: 'Một số nguyên lần bước sóng ($d_2 - d_1 = k\\lambda$)',
        distractors: ['Một số bán nguyên lần bước sóng', 'Một phần tư bước sóng', 'Luôn bằng $0$'],
        explanation: 'Tại các cực đại giao thoa (hai nguồn cùng pha), hiệu đường đi $d_2 - d_1 = k\\lambda$ với $k \\in \\mathbb{Z}$.',
        topic: 'Giao thoa sóng',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Suất điện động của nguồn điện đặc trưng cho khả năng:',
        correctOption: 'Thực hiện công của nguồn điện khi dịch chuyển một đơn vị điện tích dương bên trong nguồn',
        distractors: ['Cản trở dòng điện của nguồn', 'Tích trữ điện tích của tụ điện', 'Tỏa nhiệt trên dây dẫn'],
        explanation: 'Suất điện động $\\mathscr{E} = \\frac{A}{q}$ đặc trưng cho khả năng thực hiện công của nguồn điện.',
        topic: 'Dòng điện không đổi',
        cognitiveLevel: 'comprehension',
      }
    );

    for (let i = 1; i <= 10; i++) {
      if (i <= 2) {
        const A = 4 + s + i;
        const omega = 2 * s;
        questions.push({
          questionText: `Một vật dao động điều hòa theo phương trình $x = ${A}\\cos(${omega}\\pi t)\\;(\\text{cm})$. Tốc độ cực đại của vật là:`,
          correctOption: `$${A * omega}\\pi\\;\\text{cm/s}$`,
          distractors: uniqueDistractors(`$${A * omega}\\pi\\;\\text{cm/s}$`, [
            `$${A}\\;\\text{cm/s}$`,
            `$${omega}\\pi\\;\\text{cm/s}$`,
            `$${A * omega * omega}\\pi^2\\;\\text{cm/s}$`,
          ]),
          explanation: `Tốc độ cực đại $v_{\\max} = \\omega A = ${omega}\\pi \\cdot ${A} = ${A * omega}\\pi\\;\\text{cm/s}$.`,
          topic: 'Dao động điều hòa',
          cognitiveLevel: 'application',
        });
      } else if (i <= 4) {
        const f = 10 * (s + i - 2);
        const vWave = 60 * (s + i - 2);
        questions.push({
          questionText: `Một sóng cơ truyền với tốc độ $v = ${vWave}\\;\\text{cm/s}$ và tần số $f = ${f}\\;\\text{Hz}$. Bước sóng $\\lambda$ bằng:`,
          correctOption: `$6\\;\\text{cm}$`,
          distractors: uniqueDistractors('$6\\;\\text{cm}$', [
            `$12\\;\\text{cm}$`,
            `$3\\;\\text{cm}$`,
            `$${vWave * f}\\;\\text{cm}$`,
          ]),
          explanation: `Ta có $\\lambda = \\frac{v}{f} = \\frac{${vWave}}{${f}} = 6\\;\\text{cm}$.`,
          topic: 'Sóng cơ',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const C = 2 * s + (i - 4);
        const U = 12;
        questions.push({
          questionText: `Một tụ điện có điện dung $C = ${C}\\;\\mu\\text{F}$ được tích điện dưới hiệu điện thế $U = ${U}\\;\\text{V}$. Điện tích của tụ là:`,
          correctOption: `$${C * U}\\;\\mu\\text{C}$`,
          distractors: uniqueDistractors(`$${C * U}\\;\\mu\\text{C}$`, [
            `$${U / C}\\;\\mu\\text{C}$`,
            `$${C * U * 0.5}\\;\\mu\\text{C}$`,
            `$${C + U}\\;\\mu\\text{C}$`,
          ]),
          explanation: `Điện tích của tụ điện $Q = C\\cdot U = ${C}\\cdot ${U} = ${C * U}\\;\\mu\\text{C}$.`,
          topic: 'Tụ điện',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const E = 12;
        const r = 1;
        const R = 2 + s + (i - 7);
        const I = Number((E / (R + r)).toFixed(2));
        questions.push({
          questionText: `Mắc điện trở $R = ${R}\\;\\Omega$ vào nguồn điện có suất điện động $\\mathscr{E} = ${E}\\;\\text{V}$ và điện trở trong $r = ${r}\\;\\Omega$. Cường độ dòng điện trong mạch kín là:`,
          correctOption: `$${I}\\;\\text{A}$`,
          distractors: uniqueDistractors(`$${I}\\;\\text{A}$`, [
            `$${Number((E / R).toFixed(2))}\\;\\text{A}$`,
            `$${E * (R + r)}\\;\\text{A}$`,
            `$${Number((I + 1).toFixed(2))}\\;\\text{A}$`,
          ]),
          explanation: `Theo định luật Ohm cho toàn mạch: $I = \\frac{\\mathscr{E}}{R + r} = \\frac{${E}}{${R} + ${r}} = ${I}\\;\\text{A}$.`,
          topic: 'Định luật Ohm toàn mạch',
          cognitiveLevel: 'application',
        });
      } else {
        const aExp = 1.5;
        const dExp = 0.5 * (s + i - 8);
        const lambda = Number(((aExp * dExp) / 1.5).toFixed(2));
        questions.push({
          questionText: `Trong thí nghiệm Y-âng về giao thoa ánh sáng, khoảng cách hai khe $a = 1{,}5\\;\\text{mm}$, khoảng cách màn $D = 1{,}5\\;\\text{m}$, khoảng vân đo được $i = ${dExp}\\;\\text{mm}$. Bước sóng ánh sáng là:`,
          correctOption: `$${lambda}\\;\\mu\\text{m}$`,
          distractors: uniqueDistractors(`$${lambda}\\;\\mu\\text{m}$`, [
            `$${(lambda * 2).toFixed(2)}\\;\\mu\\text{m}$`,
            `$${(lambda / 2).toFixed(2)}\\;\\mu\\text{m}$`,
            `$${(lambda + 0.2).toFixed(2)}\\;\\mu\\text{m}$`,
          ]),
          explanation: `Áp dụng công thức $\\lambda = \\frac{i\\cdot a}{D} = \\frac{${dExp}\\cdot 1{,}5}{1{,}5} = ${lambda}\\;\\mu\\text{m}$.`,
          topic: 'Giao thoa ánh sáng',
          cognitiveLevel: 'application',
        });
      }
    }

    for (let k = 1; k <= 5; k++) {
      const mOsc = 0.1 * s;
      const kOsc = 40;
      const Aosc = 0.04 + 0.01 * k;
      const W = Number((0.5 * kOsc * Aosc * Aosc * 1000).toFixed(1)); // mJ
      if (k <= 2) {
        questions.push({
          questionText: `Con lắc lò xo có độ cứng $k = ${kOsc}\\;\\text{N/m}$, vật khối lượng $m = ${mOsc.toFixed(1)}\\;\\text{kg}$ dao động điều hòa với biên độ $A = ${(Aosc * 100).toFixed(0)}\\;\\text{cm}$. Cơ năng của con lắc bằng:`,
          correctOption: `$${W}\\;\\text{mJ}$`,
          distractors: uniqueDistractors(`$${W}\\;\\text{mJ}$`, [
            `$${(W * 2).toFixed(1)}\\;\\text{mJ}$`,
            `$${(W / 2).toFixed(1)}\\;\\text{mJ}$`,
            `$${(W + 10).toFixed(1)}\\;\\text{mJ}$`,
          ]),
          explanation: `Cơ năng $W = \\frac{1}{2}kA^2 = \\frac{1}{2}\\cdot ${kOsc}\\cdot (${Aosc.toFixed(2)})^2 = ${(W / 1000).toFixed(4)}\\;\\text{J} = ${W}\\;\\text{mJ}$.`,
          topic: 'Năng lượng dao động điều hòa',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 3) {
        const lString = 1.2;
        const nodes = s + 2;
        const lam = (2 * lString) / (nodes - 1);
        questions.push({
          questionText: `Trên một sợi dây dài $l = 1{,}2\\;\\text{m}$ hai đầu cố định có sóng dừng với tất cả $${nodes}$ nút sóng (kể cả hai đầu dây). Bước sóng trên dây là:`,
          correctOption: `$${lam.toFixed(2)}\\;\\text{m}$`,
          distractors: uniqueDistractors(`$${lam.toFixed(2)}\\;\\text{m}$`, [
            `$${((2 * lString) / nodes).toFixed(2)}\\;\\text{m}$`,
            `$${(lString / (nodes - 1)).toFixed(2)}\\;\\text{m}$`,
            `$${(lam * 2).toFixed(2)}\\;\\text{m}$`,
          ]),
          explanation: `Số bó sóng là $k = ${nodes} - 1 = ${nodes - 1}$. Ta có $l = k\\frac{\\lambda}{2} \\Rightarrow \\lambda = \\frac{2l}{k} = \\frac{2{,}4}{${nodes - 1}} = ${lam.toFixed(2)}\\;\\text{m}$.`,
          topic: 'Sóng dừng',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const q1 = 2 * s; // uC
        const distC = 0.3;
        const Efield = Math.round((9e9 * q1 * 1e-6) / (distC * distC));
        questions.push({
          questionText: `Cường độ điện trường do điện tích điểm $q = ${q1}\\;\\mu\\text{C}$ gây ra tại điểm cách nó $r = 30\\;\\text{cm}$ trong chân không có độ lớn:`,
          correctOption: `$${Efield / 1e5}\\cdot 10^5\\;\\text{V/m}$`,
          distractors: uniqueDistractors(`$${Efield / 1e5}\\cdot 10^5\\;\\text{V/m}$`, [
            `$${(Efield * 2) / 1e5}\\cdot 10^5\\;\\text{V/m}$`,
            `$${(Efield / 2) / 1e5}\\cdot 10^5\\;\\text{V/m}$`,
            `$${(Efield * 0.3) / 1e5}\\cdot 10^5\\;\\text{V/m}$`,
          ]),
          explanation: `$E = k\\frac{|q|}{r^2} = 9\\cdot 10^9 \\cdot \\frac{${q1}\\cdot 10^{-6}}{0{,}3^2} = ${Efield / 1e5}\\cdot 10^5\\;\\text{V/m}$.`,
          topic: 'Định luật Coulomb & Điện trường',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const Rload = 4 + s;
        const Pmax = 36;
        const Esrc = 2 * Math.sqrt(Pmax * Rload);
        questions.push({
          questionText: `Một nguồn điện có điện trở trong $r = ${Rload}\\;\\Omega$ cung cấp cho mạch ngoài một điện trở biến thiên $R$. Công suất tiêu thụ cực đại ở mạch ngoài là $P_{\\max} = ${Pmax}\\;\\text{W}$. Suất điện động của nguồn bằng:`,
          correctOption: `$${Esrc.toFixed(1)}\\;\\text{V}$`,
          distractors: uniqueDistractors(`$${Esrc.toFixed(1)}\\;\\text{V}$`, [
            `$${(Esrc / 2).toFixed(1)}\\;\\text{V}$`,
            `$${(Esrc * 1.5).toFixed(1)}\\;\\text{V}$`,
            `$${Rload * 2}\\;\\text{V}$`,
          ]),
          explanation: `Công suất mạch ngoài đạt cực đại khi $R = r = ${Rload}\\;\\Omega$ và $P_{\\max} = \\frac{\\mathscr{E}^2}{4r} \\Rightarrow \\mathscr{E} = 2\\sqrt{P_{\\max}r} = ${Esrc.toFixed(1)}\\;\\text{V}$.`,
          topic: 'Công suất mạch điện toàn phần',
          cognitiveLevel: 'advancedApplication',
        });
      }
    }
    return questions;
  }

  // Lớp 12 Vật lí
  questions.push(
    {
      questionText: 'Theo mô hình động học phân tử, nội năng của một vật là:',
      correctOption: 'Tổng động năng và thế năng của các phân tử cấu tạo nên vật',
      distractors: ['Tổng động năng của cả vật đang chuyển động', 'Nhiệt lượng vật nhận được', 'Công cơ học thực hiện lên vật'],
      explanation: 'Nội năng $U$ của vật là tổng động năng chuyển động nhiệt và thế năng tương tác của các phân tử cấu tạo nên vật.',
      topic: 'Vật lí nhiệt',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Trong phương trình trạng thái khí lí tưởng $\\frac{pV}{T} = \\text{hằng số}$, đại lượng $T$ là:',
      correctOption: 'Nhiệt độ tuyệt đối (tính theo Kelvin)',
      distractors: ['Nhiệt độ Celsius ($^\\circ\\text{C}$)', 'Thể tích mol khí', 'Áp suất khí quyển'],
      explanation: 'Trong phương trình trạng thái khí lí tưởng, $T$ là nhiệt độ tuyệt đối tính bằng đơn vị Kelvin ($T(\\text{K}) = t(^\\circ\\text{C}) + 273$).',
      topic: 'Khí lí tưởng',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Đơn vị của từ thông $\\Phi$ trong hệ SI là:',
      correctOption: 'Vêbe ($\\text{Wb}$)',
      distractors: ['Tesla ($\\text{T}$)', 'Ampe ($\\text{A}$)', 'Hertz ($\\text{Hz}$)'],
      explanation: 'Từ thông $\\Phi = BS\\cos\\alpha$ có đơn vị là Vêbe ($\\text{Wb}$).',
      topic: 'Từ trường & Cảm ứng điện từ',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Trong hạt nhân nguyên tử $_Z^A X$, số neutron ($N$) được tính bằng công thức:',
      correctOption: '$N = A - Z$',
      distractors: ['$N = A + Z$', '$N = Z$', '$N = 2Z - A$'],
      explanation: 'Số khối $A$ bằng tổng số proton $Z$ và số neutron $N$, nên $N = A - Z$.',
      topic: 'Vật lí hạt nhân',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Tia phóng xạ nào sau đây có bản chất là dòng các hạt nhân $_2^4\\text{He}$?',
      correctOption: 'Tia $\\alpha$',
      distractors: ['Tia $\\beta^-$', 'Tia $\\beta^+$', 'Tia $\\gamma$'],
      explanation: 'Tia $\\alpha$ là dòng các hạt nhân nguyên tử Heli $_2^4\\text{He}$.',
      topic: 'Phóng xạ',
      cognitiveLevel: 'comprehension',
    }
  );

  for (let i = 1; i <= 10; i++) {
    if (i <= 2) {
      const mWater = s + i - 1; // 1..6 kg
      const dT = 20 + 5 * s;
      const Q = mWater * 4200 * dT;
      questions.push({
        questionText: `Nhiệt lượng cần cung cấp để đun nóng $m = ${mWater}\\;\\text{kg}$ nước (nhiệt dung riêng $c = 4200\\;\\text{J/(kg}\\cdot\\text{K)}$) tăng thêm $\\Delta T = ${dT}\\;\\text{K}$ là:`,
        correctOption: `$${(Q / 1000).toFixed(0)}\\;\\text{kJ}$`,
        distractors: uniqueDistractors(`$${(Q / 1000).toFixed(0)}\\;\\text{kJ}$`, [
          `$${((Q / 1000) * 2).toFixed(0)}\\;\\text{kJ}$`,
          `$${(Q / 2000).toFixed(0)}\\;\\text{kJ}$`,
          `$${(4200 * dT / 1000).toFixed(0)}\\;\\text{kJ}$`,
        ]),
        explanation: `Áp dụng công thức $Q = m c \\Delta T = ${mWater}\\cdot 4200\\cdot ${dT} = ${Q}\\;\\text{J} = ${(Q / 1000).toFixed(0)}\\;\\text{kJ}$.`,
        topic: 'Nhiệt dung riêng',
        cognitiveLevel: 'application',
      });
    } else if (i <= 4) {
      const p1 = s + i - 1;
      const V1 = 6;
      const V2 = 2;
      const p2 = (p1 * V1) / V2;
      questions.push({
        questionText: `Một lượng khí lí tưởng có thể tích $V_1 = ${V1}\\;\\text{lít}$ ở áp suất $p_1 = ${p1}\\;\\text{atm}$. Nén đẳng nhiệt khối khí đến thể tích $V_2 = ${V2}\\;\\text{lít}$ thì áp suất mới $p_2$ bằng:`,
        correctOption: `$${p2}\\;\\text{atm}$`,
        distractors: uniqueDistractors(`$${p2}\\;\\text{atm}$`, [
          `$${p1}\\;\\text{atm}$`,
          `$${p2 / 2}\\;\\text{atm}$`,
          `$${p1 + 2}\\;\\text{atm}$`,
        ]),
        explanation: `Theo định luật Boyle (quá trình đẳng nhiệt): $p_1 V_1 = p_2 V_2 \\Rightarrow p_2 = \\frac{${p1}\\cdot ${V1}}{${V2}} = ${p2}\\;\\text{atm}$.`,
        topic: 'Định luật Boyle',
        cognitiveLevel: 'application',
      });
    } else if (i <= 6) {
      const Icurr = 2 * s + (i - 5);
      const Lwire = 0.5;
      const Bfield = 0.4;
      const Fmag = Number((Bfield * Icurr * Lwire).toFixed(2));
      questions.push({
        questionText: `Một đoạn dây dẫn thẳng dài $l = 0{,}5\\;\\text{m}$ đặt vuông góc với đường sức từ của từ trường đều $B = 0{,}4\\;\\text{T}$. Khi có dòng điện $I = ${Icurr}\\;\\text{A}$ chạy qua, lực từ tác dụng lên dây có độ lớn:`,
        correctOption: `$${Fmag}\\;\\text{N}$`,
        distractors: uniqueDistractors(`$${Fmag}\\;\\text{N}$`, [
          `$${(Fmag * 2).toFixed(2)}\\;\\text{N}$`,
          `$${(Fmag / 2).toFixed(2)}\\;\\text{N}$`,
          `$${(Bfield * Icurr).toFixed(2)}\\;\\text{N}$`,
        ]),
        explanation: `Lực từ $F = BIl\\sin 90^\\circ = 0{,}4 \\cdot ${Icurr} \\cdot 0{,}5 = ${Fmag}\\;\\text{N}$.`,
        topic: 'Lực từ',
        cognitiveLevel: 'application',
      });
    } else if (i <= 8) {
      const U0 = 220 * Math.sqrt(2);
      const uMax = s % 2 === 0 ? 220 : 110;
      const eff = uMax;
      questions.push({
        questionText: `Một dòng điện xoay chiều có biểu thức cường độ $i = ${i === 7 ? 2 : 4}\\sqrt{2}\\cos(100\\pi t)\\;(\\text{A})$. Cường độ hiệu dụng của dòng điện bằng:`,
        correctOption: `$${i === 7 ? 2 : 4}\\;\\text{A}$`,
        distractors: uniqueDistractors(`$${i === 7 ? 2 : 4}\\;\\text{A}$`, [
          `$${i === 7 ? 2 : 4}\\sqrt{2}\\;\\text{A}$`,
          `$${i === 7 ? 4 : 8}\\;\\text{A}$`,
          `$100\\pi\\;\\text{A}$`,
        ]),
        explanation: `Cường độ hiệu dụng $I = \\frac{I_0}{\\sqrt{2}} = \\frac{${i === 7 ? 2 : 4}\\sqrt{2}}{\\sqrt{2}} = ${i === 7 ? 2 : 4}\\;\\text{A}$.`,
        topic: 'Dòng điện xoay chiều',
        cognitiveLevel: 'application',
      });
      void U0;
      void eff;
    } else {
      const kHalf = i === 9 ? 2 : 3;
      const rem = 100 / Math.pow(2, kHalf);
      questions.push({
        questionText: `Một mẫu chất phóng xạ có chu kì bán rã $T$. Sau thời gian $t = ${kHalf}T$, phần trăm số hạt nhân phóng xạ còn lại chưa bị phân rã là:`,
        correctOption: `$${rem}\\%$`,
        distractors: uniqueDistractors(`$${rem}\\%$`, [
          `$${100 - rem}\\%$`,
          `$${50 / kHalf}\\%$`,
          `$${rem * 2}\\%$`,
        ]),
        explanation: `Tỉ lệ hạt nhân còn lại $\\frac{N}{N_0} = 2^{-t/T} = 2^{-${kHalf}} = \\frac{1}{${Math.pow(2, kHalf)}} = ${rem}\\%$.`,
        topic: 'Định luật phóng xạ',
        cognitiveLevel: 'application',
      });
    }
  }

  for (let k = 1; k <= 5; k++) {
    if (k <= 2) {
      const Qrecv = 100 * (s + k);
      const Awork = 40 * s;
      const dU = Qrecv - Awork;
      questions.push({
        questionText: `Truyền cho khối khí trong xi-lanh nhiệt lượng $Q = ${Qrecv}\\;\\text{J}$, khối khí nở ra thực hiện công $A = ${Awork}\\;\\text{J}$ đẩy pít-tông. Độ biến thiên nội năng $\\Delta U$ của khí bằng:`,
        correctOption: `$${dU}\\;\\text{J}$`,
        distractors: uniqueDistractors(`$${dU}\\;\\text{J}$`, [
          `$${Qrecv + Awork}\\;\\text{J}$`,
          `$${-dU}\\;\\text{J}$`,
          `$${Awork}\\;\\text{J}$`,
        ]),
        explanation: `Theo nguyên lí I nhiệt động lực học: $\\Delta U = Q + A'$ với $Q = +${Qrecv}\\;\\text{J}$ (nhận nhiệt) và $A' = -${Awork}\\;\\text{J}$ (sinh công), nên $\\Delta U = ${dU}\\;\\text{J}$.`,
        topic: 'Nguyên lí I nhiệt động lực học',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 3) {
      const T1 = 300;
      const T2 = 300 + 150 * s;
      const p0 = 2;
      const pNew = Number(((p0 * T2) / T1).toFixed(1));
      questions.push({
        questionText: `Một bình kín chứa khí lí tưởng ở nhiệt độ $27^\\circ\\text{C}$ ($300\\;\\text{K}$) và áp suất $${p0}\\;\\text{atm}$. Nung nóng đẳng tích bình khí đến nhiệt độ $${T2 - 273}^\\circ\\text{C}$ ($${T2}\\;\\text{K}$) thì áp suất trong bình là:`,
        correctOption: `$${pNew}\\;\\text{atm}$`,
        distractors: uniqueDistractors(`$${pNew}\\;\\text{atm}$`, [
          `$${(pNew / 2).toFixed(1)}\\;\\text{atm}$`,
          `$${(pNew + 1).toFixed(1)}\\;\\text{atm}$`,
          `$${p0}\\;\\text{atm}$`,
        ]),
        explanation: `Quá trình đẳng tích tuân theo $\\frac{p_1}{T_1} = \\frac{p_2}{T_2} \\Rightarrow p_2 = ${p0}\\cdot\\frac{${T2}}{300} = ${pNew}\\;\\text{atm}$.`,
        topic: 'Quá trình đẳng tích',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 4) {
      const dPhi = 0.04 * s;
      const dt = 0.02;
      const Nturns = 100;
      const emf = Math.round((Nturns * dPhi) / dt);
      questions.push({
        questionText: `Một khung dây gồm $N = ${Nturns}$ vòng đặt trong từ trường. Trong thời gian $\\Delta t = 0{,}02\\;\\text{s}$, từ thông qua mỗi vòng dây giảm đều một lượng $\\Delta\\Phi = ${dPhi.toFixed(2)}\\;\\text{Wb}$. Độ lớn suất điện động cảm ứng xuất hiện trong khung là:`,
        correctOption: `$${emf}\\;\\text{V}$`,
        distractors: uniqueDistractors(`$${emf}\\;\\text{V}$`, [
          `$${emf / 10}\\;\\text{V}$`,
          `$${emf / 100}\\;\\text{V}$`,
          `$${emf * 2}\\;\\text{V}$`,
        ]),
        explanation: `Suất điện động cảm ứng $|e_c| = N\\left|\\frac{\\Delta\\Phi}{\\Delta t}\\right| = 100\\cdot\\frac{${dPhi.toFixed(2)}}{0{,}02} = ${emf}\\;\\text{V}$.`,
        topic: 'Cảm ứng điện từ',
        cognitiveLevel: 'advancedApplication',
      });
    } else {
      const dm = 0.01 * (s + 1);
      const energy = Number((dm * 931.5).toFixed(2));
      questions.push({
        questionText: `Hạt nhân $X$ có độ hụt khối $\\Delta m = ${dm.toFixed(2)}\\;\\text{amu}$. Lấy $1\\;\\text{amu}\\cdot c^2 = 931{,}5\\;\\text{MeV}$. Năng lượng liên kết của hạt nhân $X$ bằng:`,
        correctOption: `$${energy}\\;\\text{MeV}$`,
        distractors: uniqueDistractors(`$${energy}\\;\\text{MeV}$`, [
          `$${(energy / 2).toFixed(2)}\\;\\text{MeV}$`,
          `$${(energy * 2).toFixed(2)}\\;\\text{MeV}$`,
          `$931{,}5\\;\\text{MeV}$`,
        ]),
        explanation: `Năng lượng liên kết $E_{\\text{lk}} = \\Delta m\\cdot c^2 = ${dm.toFixed(2)}\\cdot 931{,}5 = ${energy}\\;\\text{MeV}$.`,
        topic: 'Năng lượng liên kết hạt nhân',
        cognitiveLevel: 'advancedApplication',
      });
    }
  }
  return questions;
}

// ==========================================
// HÓA HỌC (Lớp 10, 11, 12)
// ==========================================
function generateHoaQuestions(grade: SampleGrade, setIndex: number): RawSampleQuestion[] {
  const s = setIndex;
  const questions: RawSampleQuestion[] = [];

  if (grade === 'Lớp 10') {
    questions.push(
      {
        questionText: 'Hạt mang điện tích dương trong hạt nhân nguyên tử là:',
        correctOption: 'Proton',
        distractors: ['Neutron', 'Electron', 'Photon'],
        explanation: 'Hạt nhân nguyên tử gồm proton (mang điện tích dương) và neutron (không mang điện).',
        topic: 'Cấu tạo nguyên tử',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Trong bảng tuần hoàn các nguyên tố hóa học, số thứ tự của chu kì bằng:',
        correctOption: 'Số lớp electron của nguyên tử nguyên tố đó',
        distractors: ['Số electron lớp ngoài cùng', 'Số hạt neutron', 'Khối lượng nguyên tử'],
        explanation: 'Nguyên tắc sắp xếp bảng tuần hoàn: các nguyên tố có cùng số lớp electron được xếp vào cùng một chu kì.',
        topic: 'Bảng tuần hoàn',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Liên kết ion được hình thành do lực hút tĩnh điện giữa:',
        correctOption: 'Các ion mang điện tích trái dấu',
        distractors: ['Các cặp electron dùng chung', 'Các nguyên tử phi kim giống nhau', 'Các phân tử trung hòa'],
        explanation: 'Liên kết ion là liên kết hóa học được hình thành bởi lực hút tĩnh điện giữa các ion mang điện tích trái dấu.',
        topic: 'Liên kết hóa học',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Trong phản ứng oxi hóa – khử, chất khử là chất:',
        correctOption: 'Nhường electron (số oxi hóa tăng sau phản ứng)',
        distractors: ['Nhận electron (số oxi hóa giảm)', 'Không thay đổi số oxi hóa', 'Luôn chứa nguyên tố oxi'],
        explanation: 'Chất khử là chất nhường electron, làm tăng số oxi hóa của chính nó ("khử cho, o nhận").',
        topic: 'Phản ứng oxi hóa - khử',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Phản ứng tỏa nhiệt là phản ứng hóa học có biến thiên enthalpy chuẩn:',
        correctOption: '$\\Delta_r H_{298}^\\circ < 0$',
        distractors: ['$\\Delta_r H_{298}^\\circ > 0$', '$\\Delta_r H_{298}^\\circ = 0$', 'Không phụ thuộc vào nhiệt độ'],
        explanation: 'Phản ứng tỏa nhiệt giải phóng năng lượng dưới dạng nhiệt ra môi trường nên $\\Delta_r H_{298}^\\circ < 0$.',
        topic: 'Năng lượng hóa học',
        cognitiveLevel: 'comprehension',
      }
    );

    const elements = [
      { sym: 'Na', z: 11, config: '$1s^2 2s^2 2p^6 3s^1$', val: 1 },
      { sym: 'Mg', z: 12, config: '$1s^2 2s^2 2p^6 3s^2$', val: 2 },
      { sym: 'Al', z: 13, config: '$1s^2 2s^2 2p^6 3s^2 3p^1$', val: 3 },
      { sym: 'P', z: 15, config: '$1s^2 2s^2 2p^6 3s^2 3p^3$', val: 5 },
      { sym: 'S', z: 16, config: '$1s^2 2s^2 2p^6 3s^2 3p^4$', val: 6 },
    ];
    const el = elements[s - 1];

    for (let i = 1; i <= 10; i++) {
      if (i <= 2) {
        const mass = el.z * 2 + (i === 1 ? 1 : 2);
        questions.push({
          questionText: `Nguyên tử nguyên tố ${el.sym} ($Z = ${el.z}$) có số khối $A = ${mass}$. Số hạt neutron trong hạt nhân nguyên tử này là:`,
          correctOption: `$${mass - el.z}$`,
          distractors: uniqueDistractors(`$${mass - el.z}$`, [
            `$${el.z}$`,
            `$${mass}$`,
            `$${mass + el.z}$`,
          ]),
          explanation: `Số neutron $N = A - Z = ${mass} - ${el.z} = ${mass - el.z}$.`,
          topic: 'Cấu tạo nguyên tử',
          cognitiveLevel: 'application',
        });
      } else if (i <= 4) {
        const elItem = elements[(s + i - 3) % elements.length];
        questions.push({
          questionText: `Cấu hình electron của nguyên tử ${elItem.sym} ($Z = ${elItem.z}$) ở trạng thái cơ bản là:`,
          correctOption: elItem.config,
          distractors: uniqueDistractors(elItem.config, [
            '$1s^2 2s^2 2p^6$',
            '$1s^2 2s^2 2p^6 3s^2 3p^6$',
            '$1s^2 2s^2 2p^5 3s^2$',
          ]),
          explanation: `Nguyên tử ${elItem.sym} có $Z = ${elItem.z}$ electron được phân bố theo thứ tự mức năng lượng là ${elItem.config}.`,
          topic: 'Cấu hình electron',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const oxList = [
          { comp: '$\\text{KMnO}_4$', target: 'Mn', ox: '+7', wrong: ['+5', '+6', '+4'] },
          { comp: '$\\text{K}_2\\text{Cr}_2\\text{O}_7$', target: 'Cr', ox: '+6', wrong: ['+3', '+5', '+7'] },
        ];
        const oItem = oxList[i - 5];
        questions.push({
          questionText: `Số oxi hóa của nguyên tố ${oItem.target} trong hợp chất ${oItem.comp} là:`,
          correctOption: `$${oItem.ox}$`,
          distractors: uniqueDistractors(`$${oItem.ox}$`, oItem.wrong.map((w) => `$${w}$`)),
          explanation: `Áp dụng quy tắc tổng số oxi hóa trong phân tử bằng $0$ (với $\\text{K}: +1$, $\\text{O}: -2$), ta tính được số oxi hóa của ${oItem.target} là $${oItem.ox}$.`,
          topic: 'Số oxi hóa',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const nZn = 0.1 * (s + i - 7);
        const volH2 = Number((nZn * 24.79).toFixed(2));
        questions.push({
          questionText: `Cho $${nZn.toFixed(1)}\\;\\text{mol}$ $\\text{Zn}$ tác dụng hoàn toàn với dung dịch $\\text{HCl}$ dư. Thể tích khí $\\text{H}_2$ thu được ở điều kiện chuẩn ($25^\\circ\\text{C}, 1\\;\\text{bar}$) là:`,
          correctOption: `$${volH2}\\;\\text{lít}$`,
          distractors: uniqueDistractors(`$${volH2}\\;\\text{lít}$`, [
            `$${(volH2 * 2).toFixed(2)}\\;\\text{lít}$`,
            `$${(nZn * 22.4).toFixed(2)}\\;\\text{lít}$`,
            `$${(volH2 / 2).toFixed(2)}\\;\\text{lít}$`,
          ]),
          explanation: `Phương trình: $\\text{Zn} + 2\\text{HCl} \\to \\text{ZnCl}_2 + \\text{H}_2\\uparrow$. Ta có $n_{\\text{H}_2} = n_{\\text{Zn}} = ${nZn.toFixed(1)}\\;\\text{mol}$, nên $V = ${nZn.toFixed(1)} \\times 24{,}79 = ${volH2}\\;\\text{lít}$.`,
          topic: 'Tính theo phương trình hóa học',
          cognitiveLevel: 'application',
        });
      } else if (i === 9) {
        const hal = ['$\\text{F}_2$', '$\\text{Cl}_2$', '$\\text{Br}_2$', '$\\text{I}_2$'];
        questions.push({
          questionText: `Trong nhóm VIIA (halogen), đơn chất có tính oxi hóa mạnh nhất là:`,
          correctOption: hal[0],
          distractors: [hal[1], hal[2], hal[3]],
          explanation: `Từ flo đến iot, bán kính nguyên tử tăng và độ âm điện giảm nên tính oxi hóa giảm dần; mạnh nhất là ${hal[0]}.`,
          topic: 'Nhóm Halogen',
          cognitiveLevel: 'application',
        });
      } else {
        const acids = ['$\\text{HI}$', '$\\text{HBr}$', '$\\text{HCl}$', '$\\text{HF}$'];
        questions.push({
          questionText: `Trong dãy các dung dịch axit halogenhiđric ($\\text{HF}, \\text{HCl}, \\text{HBr}, \\text{HI}$), axit có tính axit mạnh nhất là:`,
          correctOption: acids[0],
          distractors: [acids[1], acids[2], acids[3]],
          explanation: `Từ $\\text{HF}$ đến $\\text{HI}$, độ dài liên kết $\\text{H}-\\text{X}$ tăng và năng lượng liên kết giảm nên khả năng phân li $\\text{H}^+$ tăng dần; mạnh nhất là $\\text{HI}$.`,
          topic: 'Hợp chất Halogen',
          cognitiveLevel: 'application',
        });
      }
    }

    for (let k = 1; k <= 5; k++) {
      if (k <= 2) {
        const mFe = Number((5.6 * (s + k - 1)).toFixed(1));
        const nFe = mFe / 56;
        const nCl2 = Number((1.5 * nFe).toFixed(2));
        const mSalt = Number((nFe * 162.5).toFixed(2));
        questions.push({
          questionText: `Đốt cháy hoàn toàn $${mFe}\\;\\text{gam}$ $\\text{Fe}$ trong khí $\\text{Cl}_2$ dư thu được muối $\\text{FeCl}_3$. Khối lượng muối thu được là:`,
          correctOption: `$${mSalt}\\;\\text{gam}$`,
          distractors: uniqueDistractors(`$${mSalt}\\;\\text{gam}$`, [
            `$${(nFe * 127).toFixed(2)}\\;\\text{gam}$`,
            `$${(mSalt + 5).toFixed(2)}\\;\\text{gam}$`,
            `$${(nCl2 * 71).toFixed(2)}\\;\\text{gam}$`,
          ]),
          explanation: `$n_{\\text{Fe}} = \\frac{${mFe}}{56} = ${nFe.toFixed(1)}\\;\\text{mol}$. Theo bảo toàn Fe: $n_{\\text{FeCl}_3} = n_{\\text{Fe}} = ${nFe.toFixed(1)}\\;\\text{mol} \\Rightarrow m = ${nFe.toFixed(1)}\\cdot 162{,}5 = ${mSalt}\\;\\text{gam}$.`,
          topic: 'Halogen & Bảo toàn nguyên tố',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 3) {
        const totalParticles = 34 + 2 * s;
        const zCalc = Math.floor(totalParticles / 3);
        const nCalc = totalParticles - 2 * zCalc;
        questions.push({
          questionText: `Tổng số hạt proton, neutron, electron trong một nguyên tử nguyên tố $X$ là $${totalParticles}$, trong đó số hạt mang điện nhiều hơn số hạt không mang điện là $${2 * zCalc - nCalc}$. Số hiệu nguyên tử $Z$ của $X$ là:`,
          correctOption: `$${zCalc}$`,
          distractors: uniqueDistractors(`$${zCalc}$`, [
            `$${nCalc}$`,
            `$${zCalc + 1}$`,
            `$${zCalc - 1}$`,
          ]),
          explanation: `Ta có hệ $2Z + N = ${totalParticles}$ và $2Z - N = ${2 * zCalc - nCalc}$. Cộng hai phương trình được $4Z = ${4 * zCalc} \\Rightarrow Z = ${zCalc}$.`,
          topic: 'Bài toán hạt cơ bản',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const dH = -91.8 * s;
        questions.push({
          questionText: `Cho phản ứng: $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ có $\\Delta_r H_{298}^\\circ = -91{,}8\\;\\text{kJ}$. Biến thiên enthalpy khi tổng hợp được $${2 * s}\\;\\text{mol}$ $\\text{NH}_3$ là:`,
          correctOption: `$${dH.toFixed(1)}\\;\\text{kJ}$`,
          distractors: uniqueDistractors(`$${dH.toFixed(1)}\\;\\text{kJ}$`, [
            `$${(-dH).toFixed(1)}\\;\\text{kJ}$`,
            `$${(dH / 2).toFixed(1)}\\;\\text{kJ}$`,
            `$-91{,}8\\;\\text{kJ}$`,
          ]),
          explanation: `Theo phương trình nhiệt hóa học, tạo $2\\;\\text{mol}$ $\\text{NH}_3$ tỏa $91{,}8\\;\\text{kJ}$. Do đó tạo $${2 * s}\\;\\text{mol}$ $\\text{NH}_3$ ứng với $\\Delta H = ${s}\\cdot (-91{,}8) = ${dH.toFixed(1)}\\;\\text{kJ}$.`,
          topic: 'Nhiệt hóa học',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const factor = 2;
        const rateMul = Math.pow(factor, 3);
        questions.push({
          questionText: `Cho phản ứng đơn giản $A + 2B \\to C$ có tốc độ tức thời $v = k[A][B]^2$. Nếu giữ nguyên nồng độ $A$ và tăng nồng độ $B$ lên $3$ lần thì tốc độ phản ứng tăng lên:`,
          correctOption: '$9$ lần',
          distractors: ['$3$ lần', '$6$ lần', '$27$ lần'],
          explanation: 'Vì bậc theo $B$ là $2$ nên khi $[B]$ tăng $3$ lần và $[A]$ không đổi, tốc độ $v\' = k[A](3[B])^2 = 9v$.',
          topic: 'Tốc độ phản ứng',
          cognitiveLevel: 'advancedApplication',
        });
        void rateMul;
      }
    }
    return questions;
  }

  if (grade === 'Lớp 11') {
    questions.push(
      {
        questionText: 'Chất nào sau đây là chất điện li mạnh trong dung dịch nước?',
        correctOption: '$\\text{HCl}$',
        distractors: ['$\\text{CH}_3\\text{COOH}$', '$\\text{HF}$', '$\\text{C}_2\\text{H}_5\\text{OH}$'],
        explanation: '$\\text{HCl}$ là axit mạnh, phân li hoàn toàn thành ion trong dung dịch nước.',
        topic: 'Cân bằng trong dung dịch nước',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Giá trị $pH$ của dung dịch trung tính ở $25^\\circ\\text{C}$ bằng:',
        correctOption: '$7$',
        distractors: ['$1$', '$0$', '$14$'],
        explanation: 'Ở $25^\\circ\\text{C}$, dung dịch trung tính có $[\\text{H}^+] = [\\text{OH}^-] = 10^{-7}\\;\\text{M}$, suy ra $pH = 7$.',
        topic: 'pH dung dịch',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Công thức phân tử chung của dãy đồng đẳng ankan (alkane) mạch hở là:',
        correctOption: '$\\text{C}_n\\text{H}_{2n+2}\\;(n \\ge 1)$',
        distractors: ['$\\text{C}_n\\text{H}_{2n}\\;(n \\ge 2)$', '$\\text{C}_n\\text{H}_{2n-2}\\;(n \\ge 2)$', '$\\text{C}_n\\text{H}_{2n-6}\\;(n \\ge 6)$'],
        explanation: 'Ankan là hiđrocacbon no mạch hở có công thức chung $\\text{C}_n\\text{H}_{2n+2}\\;(n \\ge 1)$.',
        topic: 'Hiđrocacbon no',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Nhóm chức đặc trưng của ancol (alcohol) là:',
        correctOption: '$-\\text{OH}$ gắn vào nguyên tử cacbon no',
        distractors: ['$-\\text{CHO}$', '$-\\text{COOH}$', '$-\\text{COO}-$'],
        explanation: 'Ancol là hợp chất hữu cơ có nhóm hiđroxyl ($-\\text{OH}$) liên kết trực tiếp với nguyên tử cacbon no.',
        topic: 'Dẫn xuất hiđrocacbon',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Phản ứng đặc trưng của benzen và đồng đẳng là:',
        correctOption: 'Phản ứng thế nguyên tử H của vòng benzen',
        distractors: ['Phản ứng trùng hợp', 'Phản ứng tráng bạc', 'Phản ứng xà phòng hóa'],
        explanation: 'Do vòng benzen bền vững nên hiđrocacbon thơm dễ tham gia phản ứng thế (như brom hóa, nitro hóa) hơn phản ứng cộng.',
        topic: 'Aren (Hiđrocacbon thơm)',
        cognitiveLevel: 'comprehension',
      }
    );

    for (let i = 1; i <= 10; i++) {
      if (i <= 2) {
        const pHVal = i === 1 ? 2 : 3;
        questions.push({
          questionText: `Dung dịch $\\text{HNO}_3$ có nồng độ $0{,}0${i === 1 ? '1' : '01'}\\;\\text{M}$ có giá trị $pH$ bằng:`,
          correctOption: `$${pHVal}$`,
          distractors: uniqueDistractors(`$${pHVal}$`, [
            `$${14 - pHVal}$`,
            `$${pHVal + 1}$`,
            `$1$`,
          ]),
          explanation: `$\\text{HNO}_3$ là axit mạnh nên $[\\text{H}^+] = 10^{-${pHVal}}\\;\\text{M} \\Rightarrow pH = -\\lg(10^{-${pHVal}}) = ${pHVal}$.`,
          topic: 'Tính pH',
          cognitiveLevel: 'application',
        });
      } else if (i <= 4) {
        const nAlkan = s + (i - 2); // 2..7
        const hCount = 2 * nAlkan + 2;
        questions.push({
          questionText: `Đốt cháy hoàn toàn $1\\;\\text{mol}$ ankan $\\text{C}_{${nAlkan}}\\text{H}_{${hCount}}$ thu được số mol $\\text{CO}_2$ và $\\text{H}_2\\text{O}$ lần lượt là:`,
          correctOption: `$${nAlkan}\\;\\text{mol}$ $\\text{CO}_2$ và $${nAlkan + 1}\\;\\text{mol}$ $\\text{H}_2\\text{O}$`,
          distractors: uniqueDistractors(
            `$${nAlkan}\\;\\text{mol}$ $\\text{CO}_2$ và $${nAlkan + 1}\\;\\text{mol}$ $\\text{H}_2\\text{O}$`,
            [
              `$${nAlkan + 1}\\;\\text{mol}$ $\\text{CO}_2$ và $${nAlkan}\\;\\text{mol}$ $\\text{H}_2\\text{O}$`,
              `$${nAlkan}\\;\\text{mol}$ $\\text{CO}_2$ và $${nAlkan}\\;\\text{mol}$ $\\text{H}_2\\text{O}$`,
              `$${hCount}\\;\\text{mol}$ $\\text{CO}_2$ và $${nAlkan}\\;\\text{mol}$ $\\text{H}_2\\text{O}$`,
            ]
          ),
          explanation: `Bảo toàn C và H: $n_{\\text{CO}_2} = ${nAlkan}\\;\\text{mol}$ và $n_{\\text{H}_2\\text{O}} = \\frac{${hCount}}{2} = ${nAlkan + 1}\\;\\text{mol}$.`,
          topic: 'Đốt cháy hiđrocacbon',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const nEthene = 0.1 * (s + i - 4);
        const mBr2 = Number((nEthene * 160).toFixed(1));
        questions.push({
          questionText: `Dẫn $${nEthene.toFixed(1)}\\;\\text{mol}$ khí etilen ($\\text{C}_2\\text{H}_4$) qua dung dịch $\\text{Br}_2$ dư. Khối lượng $\\text{Br}_2$ đã tham gia phản ứng là:`,
          correctOption: `$${mBr2}\\;\\text{gam}$`,
          distractors: uniqueDistractors(`$${mBr2}\\;\\text{gam}$`, [
            `$${(mBr2 / 2).toFixed(1)}\\;\\text{gam}$`,
            `$${(mBr2 * 2).toFixed(1)}\\;\\text{gam}$`,
            `$${(nEthene * 80).toFixed(1)}\\;\\text{gam}$`,
          ]),
          explanation: `$\\text{C}_2\\text{H}_4 + \\text{Br}_2 \\to \\text{C}_2\\text{H}_4\\text{Br}_2$. $n_{\\text{Br}_2} = n_{\\text{C}_2\\text{H}_4} = ${nEthene.toFixed(1)}\\;\\text{mol} \\Rightarrow m = ${nEthene.toFixed(1)}\\cdot 160 = ${mBr2}\\;\\text{gam}$.`,
          topic: 'Anken',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const mEth = Number((4.6 * (s + i - 7)).toFixed(1));
        const nEth = mEth / 46;
        const nH2 = nEth * 0.5;
        questions.push({
          questionText: `Cho $${mEth}\\;\\text{gam}$ etanol ($\\text{C}_2\\text{H}_5\\text{OH}$) tác dụng hoàn toàn với $\\text{Na}$ dư. Số mol khí $\\text{H}_2$ thu được là:`,
          correctOption: `$${nH2.toFixed(2)}\\;\\text{mol}$`,
          distractors: uniqueDistractors(`$${nH2.toFixed(2)}\\;\\text{mol}$`, [
            `$${nEth.toFixed(2)}\\;\\text{mol}$`,
            `$${(nEth * 2).toFixed(2)}\\;\\text{mol}$`,
            `$${(nH2 / 2).toFixed(2)}\\;\\text{mol}$`,
          ]),
          explanation: `$\\text{C}_2\\text{H}_5\\text{OH} + \\text{Na} \\to \\text{C}_2\\text{H}_5\\text{ONa} + \\frac{1}{2}\\text{H}_2\\uparrow$. Ta có $n_{\\text{H}_2} = \\frac{1}{2}n_{\\text{C}_2\\text{H}_5\\text{OH}} = \\frac{1}{2}\\cdot ${nEth.toFixed(1)} = ${nH2.toFixed(2)}\\;\\text{mol}$.`,
          topic: 'Ancol',
          cognitiveLevel: 'application',
        });
      } else {
        const nAld = 0.1 * (s + i - 9);
        const mAg = Number((2 * nAld * 108).toFixed(1));
        questions.push({
          questionText: `Cho $${nAld.toFixed(1)}\\;\\text{mol}$ anđehit axetic ($\\text{CH}_3\\text{CHO}$) phản ứng hoàn toàn với lượng dư dung dịch $\\text{AgNO}_3$ trong $\\text{NH}_3$. Khối lượng bạc ($\\text{Ag}$) thu được là:`,
          correctOption: `$${mAg}\\;\\text{gam}$`,
          distractors: uniqueDistractors(`$${mAg}\\;\\text{gam}$`, [
            `$${(mAg / 2).toFixed(1)}\\;\\text{gam}$`,
            `$${(mAg * 2).toFixed(1)}\\;\\text{gam}$`,
            `$${(nAld * 44).toFixed(1)}\\;\\text{gam}$`,
          ]),
          explanation: `Một mol $\\text{CH}_3\\text{CHO}$ tráng bạc tạo $2\\;\\text{mol}$ $\\text{Ag}$, nên $m_{\\text{Ag}} = 2\\cdot ${nAld.toFixed(1)}\\cdot 108 = ${mAg}\\;\\text{gam}$.`,
          topic: 'Anđehit',
          cognitiveLevel: 'application',
        });
      }
    }

    for (let k = 1; k <= 5; k++) {
      if (k <= 2) {
        const nCO2 = 0.2 * (s + k);
        const nH2O = 0.2 * (s + k) + 0.1;
        const nAnkan = Number((nH2O - nCO2).toFixed(1));
        const cAtom = Math.round(nCO2 / nAnkan);
        questions.push({
          questionText: `Đốt cháy hoàn toàn một ankan $X$ thu được $${nCO2.toFixed(1)}\\;\\text{mol}$ $\\text{CO}_2$ và $${nH2O.toFixed(1)}\\;\\text{mol}$ $\\text{H}_2\\text{O}$. Công thức phân tử của $X$ là:`,
          correctOption: `$\\text{C}_{${cAtom}}\\text{H}_{${2 * cAtom + 2}}$`,
          distractors: uniqueDistractors(`$\\text{C}_{${cAtom}}\\text{H}_{${2 * cAtom + 2}}$`, [
            `$\\text{C}_{${cAtom + 1}}\\text{H}_{${2 * cAtom + 4}}$`,
            `$\\text{C}_{${Math.max(1, cAtom - 1)}}\\text{H}_{${2 * Math.max(1, cAtom - 1) + 2}}$`,
            `$\\text{C}_{${cAtom}}\\text{H}_{${2 * cAtom}}$`,
          ]),
          explanation: `Với ankan, $n_X = n_{\\text{H}_2\\text{O}} - n_{\\text{CO}_2} = ${nAnkan}\\;\\text{mol}$. Số nguyên tử C là $\\frac{n_{\\text{CO}_2}}{n_X} = \\frac{${nCO2.toFixed(1)}}{${nAnkan}} = ${cAtom}$, nên $X$ là $\\text{C}_{${cAtom}}\\text{H}_{${2 * cAtom + 2}}$.`,
          topic: 'Xác định công thức phân tử',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 3) {
        const nAcid = 0.1 * s;
        const mNaOH = Number((nAcid * 40).toFixed(1));
        const mSalt = Number((nAcid * 82).toFixed(1));
        questions.push({
          questionText: `Trung hòa hoàn toàn $${nAcid.toFixed(1)}\\;\\text{mol}$ axit axetic ($\\text{CH}_3\\text{COOH}$) bằng dung dịch $\\text{NaOH}$ vừa đủ. Cô cạn dung dịch sau phản ứng thu được khối lượng muối khan là:`,
          correctOption: `$${mSalt}\\;\\text{gam}$`,
          distractors: uniqueDistractors(`$${mSalt}\\;\\text{gam}$`, [
            `$${mNaOH}\\;\\text{gam}$`,
            `$${(nAcid * 60).toFixed(1)}\\;\\text{gam}$`,
            `$${(mSalt + 18 * nAcid).toFixed(1)}\\;\\text{gam}$`,
          ]),
          explanation: `$\\text{CH}_3\\text{COOH} + \\text{NaOH} \\to \\text{CH}_3\\text{COONa} + \\text{H}_2\\text{O}$. Khối lượng muối $\\text{CH}_3\\text{COONa}$ là $${nAcid.toFixed(1)}\\cdot 82 = ${mSalt}\\;\\text{gam}$.`,
          topic: 'Axit cacboxylic',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const nN2 = 1;
        const nH2 = 3;
        const H_eff = 20 + 5 * s;
        const nNH3 = Number(((2 * H_eff) / 100).toFixed(2));
        questions.push({
          questionText: `Thực hiện tổng hợp $\\text{NH}_3$ từ $1\\;\\text{mol}$ $\\text{N}_2$ và $3\\;\\text{mol}$ $\\text{H}_2$ với hiệu suất đạt $${H_eff}\\%$. Số mol $\\text{NH}_3$ thu được là:`,
          correctOption: `$${nNH3}\\;\\text{mol}$`,
          distractors: uniqueDistractors(`$${nNH3}\\;\\text{mol}$`, [
            `$${(nNH3 / 2).toFixed(2)}\\;\\text{mol}$`,
            `$2\\;\\text{mol}$`,
            `$${(nNH3 * 1.5).toFixed(2)}\\;\\text{mol}$`,
          ]),
          explanation: `Tỉ lệ mol $\\text{N}_2 : \\text{H}_2 = 1 : 3$ đúng bằng hệ số phương trình $\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3$. Do đó $n_{\\text{NH}_3} = 2\\cdot 1\\cdot \\frac{${H_eff}}{100} = ${nNH3}\\;\\text{mol}$.`,
          topic: 'Cân bằng tổng hợp amoniac',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const nHCl = 0.02 * s;
        const nNaOH = 0.01 * s;
        const remH = nHCl - nNaOH;
        const volTotal = 0.1 * s;
        const pHRes = Math.round(-Math.log10(remH / volTotal));
        questions.push({
          questionText: `Trộn $${(50 * s)}\\;\\text{mL}$ dung dịch $\\text{HCl}$ $0{,}4\\;\\text{M}$ với $${(50 * s)}\\;\\text{mL}$ dung dịch $\\text{NaOH}$ $0{,}2\\;\\text{M}$. Dung dịch sau phản ứng có giá trị $pH$ bằng:`,
          correctOption: `$${pHRes}$`,
          distractors: uniqueDistractors(`$${pHRes}$`, [
            `$7$`,
            `$${14 - pHRes}$`,
            `$${pHRes + 1}$`,
          ]),
          explanation: `$n_{\\text{H}^+} = ${nHCl.toFixed(2)}\\;\\text{mol}$, $n_{\\text{OH}^-} = ${nNaOH.toFixed(2)}\\;\\text{mol}$. Sau trung hòa dư $[\\text{H}^+] = \\frac{${remH.toFixed(2)}}{${volTotal.toFixed(1)}} = 0{,}1\\;\\text{M} \\Rightarrow pH = 1$.`,
          topic: 'Phản ứng axit - bazơ nâng cao',
          cognitiveLevel: 'advancedApplication',
        });
      }
    }
    return questions;
  }

  // Lớp 12 Hóa học
  questions.push(
    {
      questionText: 'Thủy phân hoàn toàn este trong môi trường kiềm (đun nóng) để điều chế xà phòng gọi là phản ứng:',
      correctOption: 'Xà phòng hóa',
      distractors: ['Este hóa', 'Trùng ngưng', 'Hiđro hóa'],
      explanation: 'Phản ứng thủy phân este (đặc biệt chất béo) trong dung dịch kiềm tạo muối của axit béo (xà phòng) và glixerol được gọi là phản ứng xà phòng hóa.',
      topic: 'Ester - Lipid',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Cacbohiđrat nào sau đây thuộc loại đisaccarit?',
      correctOption: 'Saccarozơ ($\\text{C}_{12}\\text{H}_{22}\\text{O}_{11}$)',
      distractors: ['Glucozơ ($\\text{C}_6\\text{H}_{12}\\text{O}_6$)', 'Fructozơ ($\\text{C}_6\\text{H}_{12}\\text{O}_6$)', 'Tinh bột'],
      explanation: 'Saccarozơ (và mantozơ) là đisaccarit; glucozơ và fructozơ là monosaccarit; tinh bột và xenlulozơ là polisaccarit.',
      topic: 'Carbohydrate',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Chất nào sau đây có tính chất lưỡng tính?',
      correctOption: 'Amino axit (như Glyxin)',
      distractors: ['Metylamin', 'Anilin', 'Glucozơ'],
      explanation: 'Amino axit chứa đồng thời nhóm $-\\text{NH}_2$ (tính bazơ) và nhóm $-\\text{COOH}$ (tính axit) nên có tính chất lưỡng tính.',
      topic: 'Amine - Amino acid - Peptide',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Polime nào sau đây được điều chế bằng phản ứng trùng hợp?',
      correctOption: 'Polietilen (PE)',
      distractors: ['Nilon-6,6', 'Poli(etylen terephtalat) (PET)', 'Tơ lapsan'],
      explanation: 'PE được tổng hợp từ phản ứng trùng hợp etilen ($n\\text{CH}_2=\\text{CH}_2 \\to (-\\text{CH}_2-\\text{CH}_2-)_n$).',
      topic: 'Polime',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Kim loại có độ dẫn điện tốt nhất trong tất cả các kim loại ở điều kiện thường là:',
      correctOption: 'Bạc ($\\text{Ag}$)',
      distractors: ['Đồng ($\\text{Cu}$)', 'Vàng ($\\text{Au}$)', 'Nhôm ($\\text{Al}$)'],
      explanation: 'Thứ tự dẫn điện giảm dần của kim loại là: $\\text{Ag} > \\text{Cu} > \\text{Au} > \\text{Al} > \\text{Fe}$.',
      topic: 'Đại cương kim loại',
      cognitiveLevel: 'comprehension',
    }
  );

  for (let i = 1; i <= 10; i++) {
    if (i <= 2) {
      const mEster = Number((8.8 * (s + i - 1)).toFixed(1));
      const nEster = mEster / 88;
      const mSalt = Number((nEster * 82).toFixed(1));
      questions.push({
        questionText: `Đun nóng $${mEster}\\;\\text{gam}$ etyl axetat ($\\text{CH}_3\\text{COOC}_2\\text{H}_5$, $M=88$) với dung dịch $\\text{NaOH}$ dư thu được muối $\\text{CH}_3\\text{COONa}$ có khối lượng là:`,
        correctOption: `$${mSalt}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mSalt}\\;\\text{gam}$`, [
          `$${(nEster * 46).toFixed(1)}\\;\\text{gam}$`,
          `$${(mSalt + 8).toFixed(1)}\\;\\text{gam}$`,
          `$${(mSalt / 2).toFixed(1)}\\;\\text{gam}$`,
        ]),
        explanation: `$n_{\\text{este}} = \\frac{${mEster}}{88} = ${nEster.toFixed(1)}\\;\\text{mol} \\Rightarrow m_{\\text{CH}_3\\text{COONa}} = ${nEster.toFixed(1)}\\cdot 82 = ${mSalt}\\;\\text{gam}$.`,
        topic: 'Phản ứng xà phòng hóa',
        cognitiveLevel: 'application',
      });
    } else if (i <= 4) {
      const mGlu = Number((18 * (s + i - 3)).toFixed(1));
      const nGlu = mGlu / 180;
      const mAg = Number((2 * nGlu * 108).toFixed(1));
      questions.push({
        questionText: `Cho $${mGlu}\\;\\text{gam}$ glucozơ ($M = 180$) tác dụng hoàn toàn với dung dịch $\\text{AgNO}_3/\\text{NH}_3$ dư. Khối lượng $\\text{Ag}$ kết tủa thu được là:`,
        correctOption: `$${mAg}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mAg}\\;\\text{gam}$`, [
          `$${(mAg / 2).toFixed(1)}\\;\\text{gam}$`,
          `$${(mAg * 2).toFixed(1)}\\;\\text{gam}$`,
          `$${(nGlu * 108).toFixed(1)}\\;\\text{gam}$`,
        ]),
        explanation: `$n_{\\text{glucozơ}} = \\frac{${mGlu}}{180} = ${nGlu.toFixed(1)}\\;\\text{mol}$. Vì $1$ glucozơ tạo $2\\text{Ag}$ nên $m_{\\text{Ag}} = 2\\cdot ${nGlu.toFixed(1)}\\cdot 108 = ${mAg}\\;\\text{gam}$.`,
        topic: 'Glucozơ tráng bạc',
        cognitiveLevel: 'application',
      });
    } else if (i <= 6) {
      const mGly = Number((7.5 * (s + i - 5)).toFixed(1));
      const nGly = mGly / 75;
      const mSalt = Number((nGly * 111.5).toFixed(2));
      questions.push({
        questionText: `Cho $${mGly}\\;\\text{gam}$ glyxin ($\\text{H}_2\\text{N}-\\text{CH}_2-\\text{COOH}$, $M=75$) tác dụng hoàn toàn với dung dịch $\\text{HCl}$ dư thu được khối lượng muối là:`,
        correctOption: `$${mSalt}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mSalt}\\;\\text{gam}$`, [
          `$${(nGly * 97).toFixed(2)}\\;\\text{gam}$`,
          `$${(mSalt + 10).toFixed(2)}\\;\\text{gam}$`,
          `$${mGly}\\;\\text{gam}$`,
        ]),
        explanation: `$n_{\\text{Gly}} = \\frac{${mGly}}{75} = ${nGly.toFixed(1)}\\;\\text{mol}$. Muối là $\\text{ClH}_3\\text{N}-\\text{CH}_2-\\text{COOH}$ ($M = 111{,}5$), nên $m = ${nGly.toFixed(1)}\\cdot 111{,}5 = ${mSalt}\\;\\text{gam}$.`,
        topic: 'Amino axit',
        cognitiveLevel: 'application',
      });
    } else if (i <= 8) {
      const nAl = 0.2 * (s + i - 7);
      const nH2 = Number((1.5 * nAl).toFixed(2));
      questions.push({
        questionText: `Hòa tan hoàn toàn $${(nAl * 27).toFixed(1)}\\;\\text{gam}$ nhôm ($\\text{Al}$) vào dung dịch $\\text{H}_2\\text{SO}_4$ loãng dư. Số mol khí $\\text{H}_2$ thu được là:`,
        correctOption: `$${nH2}\\;\\text{mol}$`,
        distractors: uniqueDistractors(`$${nH2}\\;\\text{mol}$`, [
          `$${nAl.toFixed(2)}\\;\\text{mol}$`,
          `$${(nAl * 2).toFixed(2)}\\;\\text{mol}$`,
          `$${(nAl * 0.5).toFixed(2)}\\;\\text{mol}$`,
        ]),
        explanation: `Theo bảo toàn electron: $3n_{\\text{Al}} = 2n_{\\text{H}_2} \\Rightarrow n_{\\text{H}_2} = 1{,}5\\cdot ${nAl.toFixed(1)} = ${nH2}\\;\\text{mol}$.`,
        topic: 'Kim loại tác dụng axit',
        cognitiveLevel: 'application',
      });
    } else {
      const nCu = 0.1 * (s + i - 9);
      const mAgMetal = Number((2 * nCu * 108).toFixed(1));
      questions.push({
        questionText: `Cho thanh $\\text{Cu}$ dư tác dụng với dung dịch chứa $${(2 * nCu).toFixed(1)}\\;\\text{mol}$ $\\text{AgNO}_3$. Khối lượng $\\text{Ag}$ sinh ra bám trên thanh $\\text{Cu}$ là:`,
        correctOption: `$${mAgMetal}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mAgMetal}\\;\\text{gam}$`, [
          `$${(mAgMetal / 2).toFixed(1)}\\;\\text{gam}$`,
          `$${(nCu * 64).toFixed(1)}\\;\\text{gam}$`,
          `$${(mAgMetal + 6.4).toFixed(1)}\\;\\text{gam}$`,
        ]),
        explanation: `$\\text{Cu} + 2\\text{Ag}^+ \\to \\text{Cu}^{2+} + 2\\text{Ag}\\downarrow$. Số mol $\\text{Ag}$ tạo thành bằng $n_{\\text{Ag}^+} = ${(2 * nCu).toFixed(1)}\\;\\text{mol} \\Rightarrow m_{\\text{Ag}} = ${(2 * nCu).toFixed(1)}\\cdot 108 = ${mAgMetal}\\;\\text{gam}$.`,
        topic: 'Dãy điện hóa kim loại',
        cognitiveLevel: 'application',
      });
    }
  }

  for (let k = 1; k <= 5; k++) {
    if (k <= 2) {
      const H_est = 60 + 5 * s;
      const nAxit = 0.5 * k;
      const mEster = Number(((nAxit * 88 * H_est) / 100).toFixed(2));
      questions.push({
        questionText: `Đun nóng $${(nAxit * 60).toFixed(1)}\\;\\text{gam}$ $\\text{CH}_3\\text{COOH}$ với lượng dư $\\text{C}_2\\text{H}_5\\text{OH}$ (xúc tác $\\text{H}_2\\text{SO}_4$ đặc), hiệu suất phản ứng đạt $${H_est}\\%$. Khối lượng este etyl axetat thu được là:`,
        correctOption: `$${mEster}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mEster}\\;\\text{gam}$`, [
          `$${(nAxit * 88).toFixed(2)}\\;\\text{gam}$`,
          `$${(mEster / 2).toFixed(2)}\\;\\text{gam}$`,
          `$${(mEster + 4.4).toFixed(2)}\\;\\text{gam}$`,
        ]),
        explanation: `$n_{\\text{axit}} = ${nAxit.toFixed(1)}\\;\\text{mol}$. Khối lượng este thực tế $m = ${nAxit.toFixed(1)}\\cdot 88\\cdot \\frac{${H_est}}{100} = ${mEster}\\;\\text{gam}$.`,
        topic: 'Hiệu suất phản ứng este hóa',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 3) {
      const nStarch = 162 * s;
      const H_ferm = 75;
      const mEthanol = Number((2 * s * 46 * (H_ferm / 100)).toFixed(1));
      questions.push({
        questionText: `Lên men $${nStarch}\\;\\text{gam}$ tinh bột thành ancol etylic qua hai giai đoạn với hiệu suất chung cả quá trình là $${H_ferm}\\%$. Khối lượng ancol etylic ($\\text{C}_2\\text{H}_5\\text{OH}$) thu được là:`,
        correctOption: `$${mEthanol}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mEthanol}\\;\\text{gam}$`, [
          `$${(2 * s * 46).toFixed(1)}\\;\\text{gam}$`,
          `$${(mEthanol / 2).toFixed(1)}\\;\\text{gam}$`,
          `$${(mEthanol + 23).toFixed(1)}\\;\\text{gam}$`,
        ]),
        explanation: `Sơ đồ: $(\\text{C}_6\\text{H}_{10}\\text{O}_5)_n \\to n\\text{C}_6\\text{H}_{12}\\text{O}_6 \\to 2n\\text{C}_2\\text{H}_5\\text{OH}$. $n_{\\text{mắt xích}} = ${s}\\;\\text{mol} \\Rightarrow m_{\\text{C}_2\\text{H}_5\\text{OH}} = 2\\cdot ${s}\\cdot 46\\cdot 0{,}75 = ${mEthanol}\\;\\text{gam}$.`,
        topic: 'Chuyển hóa tinh bột',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 4) {
      const mFeOx = 16 * s; // 0.1*s mol Fe2O3
      const mFeRes = Number((0.2 * s * 56).toFixed(1));
      questions.push({
        questionText: `Khử hoàn toàn $${mFeOx}\\;\\text{gam}$ $\\text{Fe}_2\\text{O}_3$ ($M = 160$) bằng khí $\\text{CO}$ dư ở nhiệt độ cao. Khối lượng kim loại $\\text{Fe}$ thu được là:`,
        correctOption: `$${mFeRes}\\;\\text{gam}$`,
        distractors: uniqueDistractors(`$${mFeRes}\\;\\text{gam}$`, [
          `$${(mFeRes / 2).toFixed(1)}\\;\\text{gam}$`,
          `$${(mFeRes + 5.6).toFixed(1)}\\;\\text{gam}$`,
          `$${(0.3 * s * 44).toFixed(1)}\\;\\text{gam}$`,
        ]),
        explanation: `$n_{\\text{Fe}_2\\text{O}_3} = ${0.1 * s}\\;\\text{mol} \\Rightarrow n_{\\text{Fe}} = 2\\cdot ${0.1 * s} = ${(0.2 * s).toFixed(1)}\\;\\text{mol} \\Rightarrow m_{\\text{Fe}} = ${(0.2 * s).toFixed(1)}\\cdot 56 = ${mFeRes}\\;\\text{gam}$.`,
        topic: 'Nhiệt luyện',
        cognitiveLevel: 'advancedApplication',
      });
    } else {
      const eAnode = 0.34;
      const eCathode = 0.80;
      const emfPin = Number((eCathode - eAnode).toFixed(2));
      questions.push({
        questionText: `Cho thế điện cực chuẩn $E^\\circ_{\\text{Cu}^{2+}/\\text{Cu}} = +0{,}34\\;\\text{V}$ và $E^\\circ_{\\text{Ag}^+/\\text{Ag}} = +0{,}80\\;\\text{V}$. Sức điện động chuẩn của pin Galvani $\\text{Cu}-\\text{Ag}$ bằng:`,
        correctOption: `$${emfPin}\\;\\text{V}$`,
        distractors: uniqueDistractors(`$${emfPin}\\;\\text{V}$`, [
          `$${(eCathode + eAnode).toFixed(2)}\\;\\text{V}$`,
          `$0{,}34\\;\\text{V}$`,
          `$0{,}80\\;\\text{V}$`,
        ]),
        explanation: `Sức điện động chuẩn $E^\\circ_{\\text{pin}} = E^\\circ_{\\text{catot}} - E^\\circ_{\\text{anot}} = 0{,}80 - 0{,}34 = ${emfPin}\\;\\text{V}$.`,
        topic: 'Pin điện hóa',
        cognitiveLevel: 'advancedApplication',
      });
    }
  }
  return questions;
}

// ==========================================
// SINH HỌC (Lớp 10, 11, 12)
// ==========================================
function generateSinhQuestions(grade: SampleGrade, setIndex: number): RawSampleQuestion[] {
  const s = setIndex;
  const questions: RawSampleQuestion[] = [];

  if (grade === 'Lớp 10') {
    questions.push(
      {
        questionText: 'Bào quan nào đóng vai trò là "nhà máy năng lượng" cung cấp ATP chủ yếu cho tế bào nhân thực?',
        correctOption: 'Ti thể',
        distractors: ['Ribôxôm', 'Bộ máy Gôngi', 'Lizôxôm'],
        explanation: 'Ti thể thực hiện hô hấp tế bào tạo ra phần lớn ATP cho mọi hoạt động sống của tế bào nhân thực.',
        topic: 'Cấu trúc tế bào',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Đơn phân cấu tạo nên phân tử ADN là:',
        correctOption: 'Nuclêôtit (A, T, G, X)',
        distractors: ['Axit amin', 'Glucozơ', 'Ribônuclêôtit (A, U, G, X)'],
        explanation: 'ADN được cấu tạo theo nguyên tắc đa phân từ các đơn phân nuclêôtit gồm A, T, G, X.',
        topic: 'Thành phần hóa học của tế bào',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Quá trình vận chuyển các chất qua màng sinh chất từ nơi có nồng độ cao đến nơi có nồng độ thấp và không tiêu tốn năng lượng ATP gọi là:',
        correctOption: 'Vận chuyển thụ động',
        distractors: ['Vận chuyển chủ động', 'Nhập bào', 'Xuất bào'],
        explanation: 'Vận chuyển thụ động diễn ra theo chiều gradien nồng độ và không cần tiêu tốn năng lượng ATP.',
        topic: 'Trao đổi chất qua màng',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Trong chu kì tế bào, ADN nhân đôi tại pha nào của kì trung gian?',
        correctOption: 'Pha S',
        distractors: ['Pha $G_1$', 'Pha $G_2$', 'Pha M'],
        explanation: 'Trong kì trung gian, ADN và nhiễm sắc thể nhân đôi tại pha S (tổng hợp).',
        topic: 'Chu kì tế bào',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Quá trình phân bào tạo ra các giao tử (tinh trùng, trứng) ở sinh vật hữu tính là:',
        correctOption: 'Giảm phân',
        distractors: ['Nguyên phân', 'Trực phân', 'Sinh sản vô tính'],
        explanation: 'Giảm phân tạo ra tế bào con có bộ NST giảm đi một nửa ($n$), hình thành giao tử.',
        topic: 'Phân bào',
        cognitiveLevel: 'comprehension',
      }
    );

    for (let i = 1; i <= 10; i++) {
      if (i <= 3) {
        const nDiv = s + i;
        const cells = Math.pow(2, nDiv);
        questions.push({
          questionText: `Một tế bào sinh dưỡng thực hiện nguyên phân liên tiếp $${nDiv}$ lần. Tổng số tế bào con được tạo thành là:`,
          correctOption: `$${cells}$`,
          distractors: uniqueDistractors(`$${cells}$`, [
            `$${2 * nDiv}$`,
            `$${cells * 2}$`,
            `$${cells / 2}$`,
          ]),
          explanation: `Một tế bào nguyên phân liên tiếp $k$ lần tạo ra $2^k = 2^{${nDiv}} = ${cells}$ tế bào con.`,
          topic: 'Nguyên phân',
          cognitiveLevel: 'application',
        });
      } else if (i <= 6) {
        const n2n = [8, 14, 16, 20, 24, 46][((s + i) % 6)];
        questions.push({
          questionText: `Ở một loài sinh vật có bộ NST lưỡng bội $2n = ${n2n}$. Số NST trong mỗi tế bào ở kì sau của quá trình nguyên phân là:`,
          correctOption: `$${2 * n2n}$ NST đơn`,
          distractors: uniqueDistractors(`$${2 * n2n}$ NST đơn`, [
            `$${n2n}$ NST kép`,
            `$${n2n / 2}$ NST đơn`,
            `$${n2n}$ NST đơn`,
          ]),
          explanation: `Ở kì sau nguyên phân, mỗi NST kép tách thành $2$ NST đơn phân li về hai cực nên trong tế bào có $4n = ${2 * n2n}$ NST đơn.`,
          topic: 'Diễn biến nguyên phân',
          cognitiveLevel: 'application',
        });
      } else if (i <= 8) {
        const genTime = 20;
        const totalMin = 20 * (s + i - 5);
        const kGen = totalMin / genTime;
        const nBact = 100 * Math.pow(2, kGen);
        questions.push({
          questionText: `Vi khuẩn E. coli có thời gian thế hệ $g = 20$ phút. Nếu ban đầu có $100$ tế bào thì sau $${totalMin}$ phút nuôi cấy (trong pha lũy thừa), số tế bào thu được là:`,
          correctOption: `$${nBact}$`,
          distractors: uniqueDistractors(`$${nBact}$`, [
            `$${100 * kGen}$`,
            `$${nBact / 2}$`,
            `$${nBact * 2}$`,
          ]),
          explanation: `Số lần phân chia $n = \\frac{${totalMin}}{20} = ${kGen}$. Số tế bào $N_t = N_0 \\cdot 2^n = 100 \\cdot 2^{${kGen}} = ${nBact}$.`,
          topic: 'Sinh trưởng của vi sinh vật',
          cognitiveLevel: 'application',
        });
      } else {
        const nMei = 5 * (s + i - 8);
        questions.push({
          questionText: `Có $${nMei}$ tế bào sinh tinh thực hiện giảm phân bình thường. Tổng số tinh trùng được tạo thành là:`,
          correctOption: `$${4 * nMei}$`,
          distractors: uniqueDistractors(`$${4 * nMei}$`, [
            `$${nMei}$`,
            `$${2 * nMei}$`,
            `$${8 * nMei}$`,
          ]),
          explanation: `Mỗi tế bào sinh tinh giảm phân tạo ra $4$ tinh trùng, nên $${nMei}$ tế bào tạo ra $4 \\times ${nMei} = ${4 * nMei}$ tinh trùng.`,
          topic: 'Giảm phân',
          cognitiveLevel: 'application',
        });
      }
    }

    for (let k = 1; k <= 5; k++) {
      const nNu = 1000 * (s + k);
      const pctA = 20;
      const countA = (nNu * pctA) / 100;
      const countG = (nNu * (50 - pctA)) / 100;
      if (k <= 2) {
        questions.push({
          questionText: `Một phân tử ADN có tổng số $N = ${nNu}$ nuclêôtit, trong đó nuclêôtit loại $A$ chiếm $20\\%$. Số nuclêôtit loại $G$ của phân tử ADN này là:`,
          correctOption: `$${countG}$`,
          distractors: uniqueDistractors(`$${countG}$`, [
            `$${countA}$`,
            `$${countG * 2}$`,
            `$${nNu / 2}$`,
          ]),
          explanation: `Theo nguyên tắc bổ sung: $\\%A + \\%G = 50\\% \\Rightarrow \\%G = 30\\%$. Số nuclêôtit loại $G = 30\\% \\times ${nNu} = ${countG}$.`,
          topic: 'Cấu trúc ADN',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 3) {
        const Hbond = 2 * countA + 3 * countG;
        questions.push({
          questionText: `Một gen có $A = ${countA}$ và $G = ${countG}$. Tổng số liên kết hiđrô giữa hai mạch của gen là:`,
          correctOption: `$${Hbond}$`,
          distractors: uniqueDistractors(`$${Hbond}$`, [
            `$${countA + countG}$`,
            `$${2 * countA + 2 * countG}$`,
            `$${3 * countA + 2 * countG}$`,
          ]),
          explanation: `Cặp $A-T$ nối với nhau bằng $2$ liên kết hiđrô, cặp $G-X$ bằng $3$ liên kết hiđrô. Vậy $H = 2A + 3G = 2(${countA}) + 3(${countG}) = ${Hbond}$.`,
          topic: 'Liên kết trong ADN',
          cognitiveLevel: 'advancedApplication',
        });
      } else if (k === 4) {
        const nGluResp = s + 1;
        const atpYield = 38 * nGluResp;
        questions.push({
          questionText: `Trong hô hấp hiếu khí ở tế bào nhân thực (tính tối đa $38\\;\\text{ATP}$ cho $1$ phân tử glucozơ), khi oxi hóa hoàn toàn $${nGluResp}$ phân tử glucozơ sẽ thu được tối đa:`,
          correctOption: `$${atpYield}\\;\\text{ATP}$`,
          distractors: uniqueDistractors(`$${atpYield}\\;\\text{ATP}$`, [
            `$${2 * nGluResp}\\;\\text{ATP}$`,
            `$${19 * nGluResp}\\;\\text{ATP}$`,
            `$${76 * nGluResp}\\;\\text{ATP}$`,
          ]),
          explanation: `Mỗi phân tử glucozơ hô hấp hiếu khí hoàn toàn tạo tối đa $38\\;\\text{ATP}$, nên $${nGluResp}$ phân tử tạo tối đa $${atpYield}\\;\\text{ATP}$.`,
          topic: 'Hô hấp tế bào',
          cognitiveLevel: 'advancedApplication',
        });
      } else {
        const lenNm = 340 + 34 * s;
        const totNu = (lenNm / 0.34) * 2;
        questions.push({
          questionText: `Một đoạn ADN dài $L = ${lenNm}\\;\\text{nm}$. Tổng số nuclêôtit của đoạn ADN đó bằng:`,
          correctOption: `$${totNu}$`,
          distractors: uniqueDistractors(`$${totNu}$`, [
            `$${totNu / 2}$`,
            `$${totNu * 2}$`,
            `$${lenNm * 10}$`,
          ]),
          explanation: `Mỗi cặp nuclêôtit dài $0{,}34\\;\\text{nm}$, nên tổng số nuclêôtit $N = \\frac{2L}{0{,}34} = \\frac{2\\cdot ${lenNm}}{0{,}34} = ${totNu}$.`,
          topic: 'Chiều dài ADN',
          cognitiveLevel: 'advancedApplication',
        });
      }
    }
    return questions;
  }

  if (grade === 'Lớp 11') {
    questions.push(
      {
        questionText: 'Nước và muối khoáng được rễ cây hấp thụ chủ yếu qua bộ phận nào?',
        correctOption: 'Miền lông hút',
        distractors: ['Chóp rễ', 'Mạch rây', 'Khí khổng'],
        explanation: 'Tế bào lông hút ở rễ có thành mỏng, không bào trung tâm lớn giúp hấp thụ nước và ion khoáng hiệu quả.',
        topic: 'Trao đổi nước và khoáng ở thực vật',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Pha sáng của quang hợp ở thực vật diễn ra tại:',
        correctOption: 'Màng tilacôit của lục lạp',
        distractors: ['Chất nền (strôma) lục lạp', 'Ti thể', 'Tế bào chất'],
        explanation: 'Hệ sắc tố quang hợp và chuỗi truyền electron nằm trên màng tilacôit là nơi diễn ra pha sáng.',
        topic: 'Quang hợp ở thực vật',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Hệ tuần hoàn kín có đặc điểm nào sau đây?',
        correctOption: 'Máu lưu thông liên tục trong mạch kín, không tiếp xúc trực tiếp với tế bào',
        distractors: ['Máu đổ vào khoang cơ thể trộn với dịch mô', 'Không có mao mạch', 'Áp lực máu rất thấp'],
        explanation: 'Ở hệ tuần hoàn kín, máu chảy trong hệ mạch (động mạch - mao mạch - tĩnh mạch) và trao đổi chất qua thành mao mạch.',
        topic: 'Tuần hoàn máu',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Hormone nào do tế bào $\\beta$ đảo tụy tiết ra có tác dụng làm giảm đường huyết?',
        correctOption: 'Insulin',
        distractors: ['Glucagon', 'Adrenalin', 'Tiroxin'],
        explanation: 'Insulin kích thích tế bào nhận glucozơ và chuyển hóa glucozơ thành glicôgen ở gan, giúp hạ đường huyết.',
        topic: 'Cân bằng nội môi',
        cognitiveLevel: 'comprehension',
      },
      {
        questionText: 'Cấu trúc truyền xung thần kinh qua giữa hai tế bào thần kinh với nhau gọi là:',
        correctOption: 'Xináp (Synapse)',
        distractors: ['Bao miêlin', 'Sợi trục', 'Eo Ranvie'],
        explanation: 'Xináp là diện tiếp xúc giữa tế bào thần kinh với tế bào thần kinh hoặc tế bào cơ/tuyến.',
        topic: 'Cảm ứng ở động vật',
        cognitiveLevel: 'comprehension',
      }
    );

    const appList: RawSampleQuestion[] = [
      {
        questionText: 'Khi cây thiếu nguyên tố nitơ ($\\text{N}$), biểu hiện điển hình trên lá là:',
        correctOption: 'Lá già chuyển màu vàng nhạt, sinh trưởng còi cọc',
        distractors: ['Lá xanh đậm bất thường', 'Rễ phát triển quá mức', 'Lá non xoăn tít lại'],
        explanation: 'Nitơ là thành phần của diệp lục và prôtêin; khi thiếu N, N được huy động từ lá già lên lá non làm lá già vàng.',
        topic: 'Dinh dưỡng khoáng',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Con đường thoát hơi nước có tốc độ lớn và được điều chỉnh bởi sự đóng mở của khí khổng là:',
        correctOption: 'Thoát hơi nước qua khí khổng',
        distractors: ['Thoát hơi nước qua tầng cutin', 'Thoát hơi nước qua rễ', 'Thoát hơi nước qua thân gỗ'],
        explanation: 'Khoảng $90\\%$ lượng nước thoát qua khí khổng và cường độ được điều tiết linh hoạt bằng độ mở khí khổng.',
        topic: 'Thoát hơi nước',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Thực vật C4 (như ngô, mía) có năng suất sinh học cao hơn thực vật C3 trong điều kiện nắng nóng vì:',
        correctOption: 'Không có hô hấp sáng làm tiêu hao sản phẩm quang hợp',
        distractors: ['Không cần nước cho quang hợp', 'Chỉ quang hợp vào ban đêm', 'Không có chu trình Canvin'],
        explanation: 'Thực vật C4 có cơ chế cố định $\\text{CO}_2$ hai giai đoạn làm nồng độ $\\text{CO}_2$ quanh enzim Rubisco cao, triệt tiêu hô hấp sáng.',
        topic: 'Quang hợp C3 - C4 - CAM',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Ở người trưởng thành, chu kì tim trung bình kéo dài khoảng $0{,}8\\;\\text{s}$ (tương ứng $75$ nhịp/phút), trong đó pha dãn chung kéo dài:',
        correctOption: '$0{,}4\\;\\text{s}$',
        distractors: ['$0{,}1\\;\\text{s}$', '$0{,}3\\;\\text{s}$', '$0{,}8\\;\\text{s}$'],
        explanation: 'Một chu kì tim $0{,}8\\;\\text{s}$ gồm: tâm nhĩ co $0{,}1\\;\\text{s}$, tâm thất co $0{,}3\\;\\text{s}$ và dãn chung $0{,}4\\;\\text{s}$.',
        topic: 'Hoạt động của tim',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Áp suất máu (huyết áp) giảm dần theo thứ tự nào trong hệ mạch?',
        correctOption: 'Động mạch $\\to$ Mao mạch $\\to$ Tĩnh mạch',
        distractors: ['Tĩnh mạch $\\to$ Mao mạch $\\to$ Động mạch', 'Mao mạch $\\to$ Động mạch $\\to$ Tĩnh mạch', 'Động mạch $\\to$ Tĩnh mạch $\\to$ Mao mạch'],
        explanation: 'Do ma sát với thành mạch và ma sát giữa các lớp máu, huyết áp cao nhất ở động mạch chủ và giảm dần qua mao mạch về tĩnh mạch.',
        topic: 'Hệ mạch và huyết áp',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Tốc độ truyền xung thần kinh trên sợi trục có bao miêlin nhanh hơn sợi không có bao miêlin vì:',
        correctOption: 'Xung thần kinh lan truyền theo lối nhảy cóc từ eo Ranvie này sang eo Ranvie khác',
        distractors: ['Sợi có bao miêlin có đường kính rất nhỏ', 'Không cần sự chênh lệch điện thế màng', 'Không sử dụng bơm $\\text{Na}^+-\\text{K}^+$'],
        explanation: 'Bao miêlin cách điện nên điện thế hoạt động chỉ xuất hiện ở các eo Ranvie, tạo cơ chế truyền nhảy cóc rất nhanh.',
        topic: 'Truyền tin thần kinh',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Ứng động nở hoa của cây hoa mười giờ vào buổi sáng là ví dụ về:',
        correctOption: 'Quang ứng động (ứng động không sinh trưởng hoặc sinh trưởng theo ánh sáng)',
        distractors: ['Hướng trọng lực âm', 'Hướng hóa dương', 'Ứng động tiếp xúc'],
        explanation: 'Sự đóng mở của cánh hoa đáp ứng sự thay đổi cường độ ánh sáng là quang ứng động.',
        topic: 'Cảm ứng ở thực vật',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Tại thận, bộ phận trực tiếp lọc máu tạo ra nước tiểu đầu là:',
        correctOption: 'Cầu thận và nang Bowman',
        distractors: ['Ống góp', 'Bể thận', 'Niệu quản'],
        explanation: 'Quá trình siêu lọc huyết tương diễn ra tại cầu thận qua vách mao mạch vào khoang nang Bowman.',
        topic: 'Bài tiết và cân bằng nội môi',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Khi cơ thể mất nhiều nước (đổ mồ hôi nhiều), áp suất thẩm thấu của máu tăng lên sẽ kích thích vùng dưới đồi tăng tiết:',
        correctOption: 'Hormone ADH (chống bài niệu)',
        distractors: ['Insulin', 'Glucagon', 'Calcitonin'],
        explanation: 'ADH tăng cường tái hấp thu nước ở ống thận, giảm lượng nước tiểu để giữ nước cho cơ thể.',
        topic: 'Điều hòa áp suất thẩm thấu',
        cognitiveLevel: 'application',
      },
      {
        questionText: 'Thực vật CAM (như xương rồng, dứa) mở khí khổng vào ban đêm nhằm mục đích chính là:',
        correctOption: 'Hạn chế tối đa sự mất nước vào ban ngày nắng nóng',
        distractors: ['Hấp thụ nhiều ánh sáng mặt trời hơn', 'Tăng cường thoát hơi nước qua lá', 'Tránh côn trùng ăn lá'],
        explanation: 'Sống ở vùng khô hạn, thực vật CAM đóng khí khổng ban ngày để chống mất nước và mở vào ban đêm để thu nhận $\\text{CO}_2$.',
        topic: 'Thích nghi quang hợp',
        cognitiveLevel: 'application',
      },
    ];
    for (let i = 0; i < 10; i++) {
      questions.push(appList[(i + s) % appList.length]);
    }

    const advList: RawSampleQuestion[] = [
      {
        questionText: `Một người có nhịp tim đo được là $${60 + 5 * s}$ lần/phút. Thời gian một chu kì tim của người đó là:`,
        correctOption: `$${(60 / (60 + 5 * s)).toFixed(2)}\\;\\text{giây}$`,
        distractors: uniqueDistractors(`$${(60 / (60 + 5 * s)).toFixed(2)}\\;\\text{giây}$`, [
          `$${((60 + 5 * s) / 60).toFixed(2)}\\;\\text{giây}$`,
          `$0{,}40\\;\\text{giây}$`,
          `$1{,}20\\;\\text{giây}$`,
        ]),
        explanation: `Thời gian một chu kì tim $T = \\frac{60}{\\text{nhịp tim}} = \\frac{60}{${60 + 5 * s}} = ${(60 / (60 + 5 * s)).toFixed(2)}\\;\\text{s}$.`,
        topic: 'Chu kì hoạt động của tim',
        cognitiveLevel: 'advancedApplication',
      },
      {
        questionText: 'Khi đặt cây trồng trong phòng tối chỉ có một khe sáng chiếu từ bên phải, ngọn cây sẽ uốn cong về phía khe sáng do:',
        correctOption: 'Auxin tập trung nhiều ở phía tối làm các tế bào phía tối dãn dài nhanh hơn phía sáng',
        distractors: ['Auxin tập trung nhiều ở phía sáng', 'Phía sáng tổng hợp nhiều êtilen ức chế sinh trưởng', 'Rễ cây đẩy thân nghiêng sang phải'],
        explanation: 'Ánh sáng làm auxin di chuyển sang phía tối; nồng độ auxin cao ở thân kích thích dãn dài tế bào phía tối mạnh hơn nên ngọn uốn về phía sáng.',
        topic: 'Cơ chế hướng sáng',
        cognitiveLevel: 'advancedApplication',
      },
      {
        questionText: 'Tại sao khi truyền quá nhiều dịch ưu trương vào máu lại gây nguy hiểm cho hồng cầu?',
        correctOption: 'Nước từ trong hồng cầu đi ra ngoài làm tế bào bị teo lại (co nguyên sinh)',
        distractors: ['Nước tràn vào trong làm hồng cầu bị vỡ tung', 'Hồng cầu tăng kích thước gấp đôi', 'Làm đông kết tiểu cầu ngay lập tức'],
        explanation: 'Môi trường ưu trương có nồng độ chất tan cao hơn dịch bào, khiến nước thẩm thấu từ hồng cầu ra ngoài làm hồng cầu mất nước và teo lại.',
        topic: 'Thẩm thấu trong hệ tuần hoàn',
        cognitiveLevel: 'advancedApplication',
      },
      {
        questionText: 'Nếu cắt bỏ tuyến giáp ở động vật non, hậu quả sinh lí nào sẽ xảy ra?',
        correctOption: 'Giảm chuyển hóa cơ bản, cơ thể chậm lớn, trí tuệ kém phát triển',
        distractors: ['Tăng nhịp tim và tăng thân nhiệt liên tục', 'Tăng đường huyết đột ngột', 'Tăng hấp thu canxi vào máu'],
        explanation: 'Tiroxin của tuyến giáp kích thích chuyển hóa cơ bản và sự phát triển bình thường của hệ thần kinh, xương.',
        topic: 'Hormone sinh trưởng và phát triển',
        cognitiveLevel: 'advancedApplication',
      },
      {
        questionText: 'Trong quá trình tiến hóa truyền tin qua xináp hóa học, vai trò trực tiếp của ion $\\text{Ca}^{2+}$ khi xung thần kinh tới chùy xináp là:',
        correctOption: 'Kích thích các bóng xináp gắn vào màng trước và giải phóng chất trung gian hóa học vào khe xináp',
        distractors: ['Trực tiếp khử cực màng sau xináp', 'Phân hủy enzim axêtincôlinesteraza', 'Ngăn cản sự mở kênh $\\text{Na}^+$ ở màng sau'],
        explanation: 'Khi điện thế hoạt động tới chùy xináp, kênh $\\text{Ca}^{2+}$ mở ra; dòng $\\text{Ca}^{2+}$ đi vào làm bóng xináp dung hợp màng trước, giải phóng chất trung gian hóa học.',
        topic: 'Cơ chế truyền tin qua xináp',
        cognitiveLevel: 'advancedApplication',
      },
    ];
    questions.push(...advList);
    return questions;
  }

  // Lớp 12 Sinh học
  questions.push(
    {
      questionText: 'Trong cơ chế nhân đôi ADN, enzim trực tiếp xúc tác tổng hợp mạch mới theo chiều $5\' \\to 3\'$ là:',
      correctOption: 'ADN pôlimeraza',
      distractors: ['ARN pôlimeraza', 'Hêlicaza', 'Ligaza'],
      explanation: 'ADN pôlimeraza lắp ghép các nuclêôtit tự do theo nguyên tắc bổ sung và chỉ tổng hợp mạch mới theo chiều $5\' \\to 3\'$.',
      topic: 'Nhân đôi ADN',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Tính chất nào của mã di truyền cho thấy nhiều bộ ba khác nhau cùng mã hóa một loại axit amin?',
      correctOption: 'Tính thoái hóa',
      distractors: ['Tính đặc hiệu', 'Tính phổ biến', 'Tính liên tục'],
      explanation: 'Tính thoái hóa của mã di truyền nghĩa là nhiều bộ ba khác nhau cùng mã hóa một axit amin (trừ AUG và UGG).',
      topic: 'Mã di truyền',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Theo mô hình Operon Lac ở vi khuẩn E. coli, vùng vận hành (O - Operator) là nơi:',
      correctOption: 'Prôtêin ức chế liên kết để ngăn cản quá trình phiên mã',
      distractors: ['ARN pôlimeraza bám vào khởi đầu phiên mã', 'Mang thông tin quy định prôtêin ức chế', 'Chứa gen cấu trúc lacZ, lacY, lacA'],
      explanation: 'Vùng vận hành O là trình tự nuclêôtit đặc biệt nơi prôtêin ức chế bám vào nhằm ngăn cản ARN pôlimeraza phiên mã các gen cấu trúc.',
      topic: 'Điều hòa hoạt động gen',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Trong phép lai một cặp tính trạng của Mendel ($Aa \\times Aa$, trội hoàn toàn), tỉ lệ kiểu hình ở đời con $F_1$ là:',
      correctOption: '$3$ trội : $1$ lặn',
      distractors: ['$1$ trội : $1$ lặn', '$1 : 2 : 1$', '$9 : 3 : 3 : 1$'],
      explanation: '$Aa \\times Aa \\to 1AA : 2Aa : 1aa$, cho tỉ lệ kiểu hình $3$ trội : $1$ lặn.',
      topic: 'Quy luật Mendel',
      cognitiveLevel: 'comprehension',
    },
    {
      questionText: 'Nhân tố tiến hóa nào sau đây có khả năng tạo ra các alen mới trong quần thể?',
      correctOption: 'Đột biến',
      distractors: ['Chọn lọc tự nhiên', 'Các yếu tố ngẫu nhiên', 'Giao phối không ngẫu nhiên'],
      explanation: 'Đột biến cung cấp nguồn nguyên liệu sơ cấp (các alen mới) cho quá trình tiến hóa.',
      topic: 'Tiến hóa',
      cognitiveLevel: 'comprehension',
    }
  );

  for (let i = 1; i <= 10; i++) {
    if (i <= 2) {
      const nCodon = 100 + 20 * (s + i - 1);
      const aaCount = nCodon - 2; // trừ mở đầu và kết thúc nếu hỏi chuỗi polipeptit hoàn chỉnh (bỏ Met) hoặc nCodon - 1
      questions.push({
        questionText: `Một phân tử mARN trưởng thành có $${nCodon}$ bộ ba (gồm $1$ bộ ba mở đầu và $1$ bộ ba kết thúc). Số axit amin trong chuỗi pôlipeptit vừa được dịch mã (chưa cắt axit amin mở đầu) là:`,
        correctOption: `$${nCodon - 1}$`,
        distractors: uniqueDistractors(`$${nCodon - 1}$`, [
          `$${nCodon}$`,
          `$${nCodon - 2}$`,
          `$${nCodon + 1}$`,
        ]),
        explanation: `Bộ ba kết thúc không mã hóa axit amin nên chuỗi pôlipeptit tổng hợp ra có $${nCodon} - 1 = ${nCodon - 1}$ axit amin.`,
        topic: 'Dịch mã',
        cognitiveLevel: 'application',
      });
      void aaCount;
    } else if (i <= 4) {
      const pFreq = Number((0.2 * (i === 3 ? 2 : 3)).toFixed(1));
      const qFreq = Number((1 - pFreq).toFixed(1));
      const het = Number((2 * pFreq * qFreq).toFixed(2));
      questions.push({
        questionText: `Một quần thể đang cân bằng di truyền Hardy–Weinberg có tần số alen trội $A$ là $p = ${pFreq}$. Tỉ lệ kiểu gen dị hợp $Aa$ trong quần thể là:`,
        correctOption: `$${het}$`,
        distractors: uniqueDistractors(`$${het}$`, [
          `$${Number((pFreq * pFreq).toFixed(2))}$`,
          `$${Number((qFreq * qFreq).toFixed(2))}$`,
          `$${qFreq}$`,
        ]),
        explanation: `Theo định luật Hardy–Weinberg, cấu trúc di truyền là $p^2 AA + 2pq Aa + q^2 aa = 1$ với $q = 1 - ${pFreq} = ${qFreq}$. Tỉ lệ $Aa = 2\\cdot ${pFreq}\\cdot ${qFreq} = ${het}$.`,
        topic: 'Di truyền học quần thể',
        cognitiveLevel: 'application',
      });
    } else if (i <= 6) {
      const kRep = s + (i - 5);
      const totalDNA = Math.pow(2, kRep);
      questions.push({
        questionText: `Một phân tử ADN thực hiện nhân đôi liên tiếp $${kRep}$ lần. Tổng số phân tử ADN con được tạo thành là:`,
        correctOption: `$${totalDNA}$`,
        distractors: uniqueDistractors(`$${totalDNA}$`, [
          `$${2 * kRep}$`,
          `$${totalDNA - 2}$`,
          `$${totalDNA * 2}$`,
        ]),
        explanation: `Sau $k$ lần nhân đôi, $1$ phân tử ADN tạo ra $2^k = 2^{${kRep}} = ${totalDNA}$ phân tử ADN con.`,
        topic: 'Nhân đôi ADN',
        cognitiveLevel: 'application',
      });
    } else if (i <= 8) {
      const species = i === 7 ? { name: 'cà chua', n2n: 24 } : { name: 'đậu Hà Lan', n2n: 14 };
      questions.push({
        questionText: `Ở ${species.name} có bộ NST $2n = ${species.n2n}$. Thể ba nhiễm ($2n + 1$) và thể một nhiễm ($2n - 1$) của loài này có số NST lần lượt là:`,
        correctOption: `$${species.n2n + 1}$ và $${species.n2n - 1}$`,
        distractors: uniqueDistractors(`$${species.n2n + 1}$ và $${species.n2n - 1}$`, [
          `$${3 * (species.n2n / 2)}$ và $${species.n2n / 2}$`,
          `$${species.n2n + 2}$ và $${species.n2n - 2}$`,
          `$${species.n2n}$ và $${species.n2n - 1}$`,
        ]),
        explanation: `Thể ba có $2n + 1 = ${species.n2n + 1}$ NST; thể một có $2n - 1 = ${species.n2n - 1}$ NST.`,
        topic: 'Đột biến số lượng NST',
        cognitiveLevel: 'application',
      });
    } else if (i === 9) {
      questions.push({
        questionText: `Phép lai giữa hai cơ thể dị hợp hai cặp gen phân li độc lập ($AaBb \\times AaBb$, trội hoàn toàn) cho đời con có bao nhiêu loại kiểu gen và kiểu hình?`,
        correctOption: '$9$ kiểu gen và $4$ kiểu hình',
        distractors: ['$4$ kiểu gen và $4$ kiểu hình', '$9$ kiểu gen và $2$ kiểu hình', '$16$ kiểu gen và $4$ kiểu hình'],
        explanation: 'Mỗi cặp $Aa \\times Aa$ cho $3$ kiểu gen, $2$ kiểu hình. Hai cặp phân li độc lập cho $3\\times 3 = 9$ kiểu gen và $2\\times 2 = 4$ kiểu hình.',
        topic: 'Quy luật phân li độc lập',
        cognitiveLevel: 'application',
      });
    } else {
      questions.push({
        questionText: `Thực hiện phép lai phân tích cơ thể dị hợp hai cặp gen phân li độc lập ($AaBb \\times aabb$, trội hoàn toàn). Tỉ lệ kiểu hình ở đời con $F_a$ là:`,
        correctOption: '$1 : 1 : 1 : 1$',
        distractors: ['$9 : 3 : 3 : 1$', '$3 : 3 : 1 : 1$', '$3 : 1$'],
        explanation: 'Cơ thể $AaBb$ tạo $4$ loại giao tử tỉ lệ bằng nhau ($AB, Ab, aB, ab$), lai với $aabb$ chỉ tạo $1$ loại giao tử $ab$ nên $F_a$ có tỉ lệ kiểu hình $1 : 1 : 1 : 1$.',
        topic: 'Phép lai phân tích',
        cognitiveLevel: 'application',
      });
    }
  }

  for (let k = 1; k <= 5; k++) {
    if (k <= 2) {
      const fRec = [0.2, 0.3, 0.4, 0.16, 0.24][(s + k - 1) % 5];
      const gameteAb = Number((fRec / 2).toFixed(2));
      const gameteAB = Number((0.5 - gameteAb).toFixed(2));
      questions.push({
        questionText: `Cơ thể có kiểu gen $\\frac{AB}{ab}$ giảm phân bình thường với tần số hoán vị gen $f = ${(fRec * 100).toFixed(0)}\\%$. Tỉ lệ loại giao tử liên kết $\\underline{AB}$ tạo ra là:`,
        correctOption: `$${(gameteAB * 100).toFixed(0)}\\%$`,
        distractors: uniqueDistractors(`$${(gameteAB * 100).toFixed(0)}\\%$`, [
          `$${(gameteAb * 100).toFixed(0)}\\%$`,
          `$${(fRec * 100).toFixed(0)}\\%$`,
          `$50\\%$`,
        ]),
        explanation: `Giao tử hoán vị $\\underline{Ab} = \\underline{aB} = \\frac{f}{2} = ${(gameteAb * 100).toFixed(0)}\\%$. Giao tử liên kết $\\underline{AB} = \\underline{ab} = 50\\% - \\frac{f}{2} = ${(gameteAB * 100).toFixed(0)}\\%$.`,
        topic: 'Hoán vị gen',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 3) {
      const qRec = [0.2, 0.3, 0.4, 0.1, 0.5][s - 1];
      const aaPct = Number((qRec * qRec * 100).toFixed(0));
      const carrierPct = Number((2 * (1 - qRec) * qRec * 100).toFixed(0));
      questions.push({
        questionText: `Một bệnh di truyền ở người do alen lặn $a$ nằm trên NST thường quy định. Trong một quần thể cân bằng di truyền có $${aaPct}\\%$ số người mắc bệnh ($aa$). Tỉ lệ người bình thường nhưng mang gen gây bệnh ($Aa$) trong quần thể là:`,
        correctOption: `$${carrierPct}\\%$`,
        distractors: uniqueDistractors(`$${carrierPct}\\%$`, [
          `$${100 - aaPct}\\%$`,
          `$${(qRec * 100).toFixed(0)}\\%$`,
          `$${((1 - qRec) * (1 - qRec) * 100).toFixed(0)}\\%$`,
        ]),
        explanation: `Tần số $aa = q^2 = ${qRec * qRec} \\Rightarrow q = ${qRec}$ và $p = ${(1 - qRec).toFixed(1)}$. Tỉ lệ người mang gen dị hợp $Aa = 2pq = ${carrierPct}\\%$.`,
        topic: 'Di truyền học người',
        cognitiveLevel: 'advancedApplication',
      });
    } else if (k === 4) {
      const eLevel = 1000 * (s + 1);
      const nextLevel = eLevel * 0.1;
      questions.push({
        questionText: `Trong một hệ sinh thái, hiệu suất sinh thái giữa bậc dinh dưỡng cấp 2 và cấp 1 là $10\\%$. Nếu năng lượng tích lũy ở sinh vật sản xuất (bậc 1) là $${eLevel}\\;\\text{kcal}$ thì năng lượng tích lũy ở sinh vật tiêu thụ bậc 1 (bậc 2) là:`,
        correctOption: `$${nextLevel}\\;\\text{kcal}$`,
        distractors: uniqueDistractors(`$${nextLevel}\\;\\text{kcal}$`, [
          `$${eLevel * 0.9}\\;\\text{kcal}$`,
          `$${eLevel * 10}\\;\\text{kcal}$`,
          `$${nextLevel * 0.1}\\;\\text{kcal}$`,
        ]),
        explanation: `Năng lượng truyền lên bậc dinh dưỡng kế tiếp bằng $10\\% \\times ${eLevel} = ${nextLevel}\\;\\text{kcal}$.`,
        topic: 'Hệ sinh thái & Dòng năng lượng',
        cognitiveLevel: 'advancedApplication',
      });
    } else {
      questions.push({
        questionText: 'Một cặp vợ chồng đều bình thường, có cô con gái đầu lòng mắc bệnh bạch tạng (gen lặn trên NST thường). Xác suất để đứa con thứ hai của họ là con trai không mắc bệnh bạch tạng là:',
        correctOption: '$\\frac{3}{8}$',
        distractors: ['$\\frac{3}{4}$', '$\\frac{1}{8}$', '$\\frac{1}{4}$'],
        explanation: 'Bố mẹ đều bình thường sinh con mắc bệnh nên cả hai đều có kiểu gen $Aa$. Xác suất con không bệnh là $\\frac{3}{4}$, xác suất con trai là $\\frac{1}{2}$, nên xác suất cần tìm là $\\frac{3}{4}\\times\\frac{1}{2} = \\frac{3}{8}$.',
        topic: 'Phả hệ & Xác suất di truyền',
        cognitiveLevel: 'advancedApplication',
      });
    }
  }
  return questions;
}

export function generateStemQuestions(
  subject: 'Toán' | 'Lí' | 'Hóa' | 'Sinh',
  grade: SampleGrade,
  setIndex: number
): RawSampleQuestion[] {
  switch (subject) {
    case 'Toán':
      return generateToanQuestions(grade, setIndex);
    case 'Lí':
      return generateLiQuestions(grade, setIndex);
    case 'Hóa':
      return generateHoaQuestions(grade, setIndex);
    case 'Sinh':
      return generateSinhQuestions(grade, setIndex);
  }
}
