import 'dotenv/config';
import {
  KnowledgePackage,
  Question,
  DocumentSource,
  ParsedQuizRequest,
} from '../src/types';
import {
  buildExactMatrixFromRequest,
  generateQuestionsFromKnowledge,
} from '../server/aiText/aiTextQuestionGenerator';
import {
  findDiagramInconsistencies,
  getBrokenDiagramIssue,
  questionReferencesFigure,
} from '../server/aiText/diagramVerifier';

function hasSvg(q: Question): boolean {
  return Boolean(q.diagramSvg && /<(?:path|line|circle|rect|polygon|ellipse)\b/i.test(q.diagramSvg));
}

function buildPkg(opts: {
  subject: string;
  topic: string;
  chapter: string;
  markdown: string;
  units: { name: string; section: string; sourceText: string }[];
}): KnowledgePackage {
  const request: ParsedQuizRequest = {
    id: `req-${opts.subject}`,
    quizTitle: `${opts.subject} · kiểm tra hình`,
    rawPrompt: `Tạo đề ${opts.subject} lớp 10 về ${opts.topic}. Mỗi câu BẮT BUỘC có hình vẽ/sơ đồ SVG minh họa (tam giác/mạch điện/công thức cấu tạo tùy môn). Yêu cầu hình cho tất cả câu.`,
    topic: opts.topic,
    subject: opts.subject,
    audience: 'Học sinh lớp 10',
    questionCount: 3,
    requireAllDiagrams: true,
    difficultyMode: 'all',
    difficulty: { easy: 1, medium: 1, hard: 1 },
    knowledgeAreas: [opts.topic],
    focusChapters: [opts.chapter],
    language: 'Tiếng Việt',
    optionsCount: 4,
    includeExplanation: true,
    needsWebResearch: false,
    createdAt: new Date().toISOString(),
  };

  const docId = `doc-${opts.subject}`;
  const chunks = opts.units.map((u, i) => ({
    id: `chunk-${i + 1}`,
    documentId: docId,
    chapterId: 'ch1',
    chapterTitle: opts.chapter,
    sectionId: `sec-${i + 1}`,
    sectionTitle: u.section,
    pageNumber: i + 1,
    content: u.sourceText,
  }));

  const documentSource: DocumentSource = {
    id: docId,
    title: opts.topic,
    fileName: `${opts.subject}-diagram.txt`,
    fileType: 'txt',
    fileSize: '1KB',
    pageCount: opts.units.length,
    status: 'READY',
    rawText: opts.markdown,
    chapters: [
      {
        id: 'ch1',
        chapterNumber: 1,
        title: opts.chapter,
        pageStart: 1,
        pageEnd: opts.units.length,
        sections: opts.units.map((u, i) => ({
          id: `sec-${i + 1}`,
          chapterId: 'ch1',
          sectionNumber: `1.${i + 1}`,
          title: u.section,
          page: i + 1,
        })),
      },
    ],
    chunks,
    knowledgeUnits: opts.units.map((u, i) => ({
      id: `ku-${i + 1}`,
      documentId: docId,
      name: u.name,
      chapter: opts.chapter,
      section: u.section,
      type: 'concept' as const,
      description: u.sourceText.slice(0, 160),
      importance: 'core' as const,
      sourceChunkId: `chunk-${i + 1}`,
      sourceText: u.sourceText,
      pageNumber: i + 1,
    })),
  };

  return {
    id: `pkg-${opts.subject}`,
    requestId: request.id,
    request,
    topic: opts.topic,
    contentOrigin: 'AI_GENERATED',
    originNotice: 'Smoke test gói kiến thức nội bộ',
    chapters: [
      {
        id: 'ch1',
        chapterNumber: 1,
        title: opts.chapter,
        summary: opts.topic,
        sections: opts.units.map((u, i) => ({
          id: `sec-${i + 1}`,
          sectionNumber: `1.${i + 1}`,
          title: u.section,
          concepts: [{ name: u.name, definition: u.sourceText.slice(0, 120) }],
          explanation: u.sourceText,
          keyPoints: [u.name],
          sourceRefIds: [],
        })),
      },
    ],
    webSources: [],
    compiledMarkdown: opts.markdown,
    documentSource,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'CONFIRMED',
  };
}

const SUBJECTS = [
  buildPkg({
    subject: 'Toán',
    topic: 'Hình học phẳng – tam giác và đường tròn',
    chapter: 'Chương: Hình học phẳng',
    markdown: `# Hình học phẳng

## Tam giác
Tam giác ABC có đỉnh A, B, C. Đường trung trực của một đoạn thẳng là đường thẳng đi qua trung điểm và vuông góc với đoạn đó. Trong tam giác vuông tại A, với đường cao AH kẻ từ A xuống cạnh huyền BC thì AH vuông góc BC.

## Đường tròn
Đường tròn tâm O bán kính R. Hai góc nội tiếp cùng chắn một cung thì bằng nhau. Góc ở tâm bằng hai lần góc nội tiếp cùng chắn một cung. Dây cung AB có trung điểm M thì OM vuông góc AB nếu O nằm trên đường trung trực của AB.

## Hình chữ nhật và hình vuông
Hình chữ nhật ABCD có AB song song CD, AD song song BC, bốn góc đều vuông. Hình vuông có bốn cạnh bằng nhau và bốn góc vuông.`,
    units: [
      {
        name: 'Tam giác vuông và đường cao',
        section: 'Tam giác',
        sourceText:
          'Trong tam giác vuông ABC vuông tại A, đường cao AH kẻ từ A xuống cạnh huyền BC. Khi đó AH vuông góc BC và tạo hai tam giác đồng dạng với tam giác lớn.',
      },
      {
        name: 'Góc nội tiếp đường tròn',
        section: 'Đường tròn',
        sourceText:
          'Hai góc nội tiếp cùng chắn một cung BC thì bằng nhau. Ví dụ góc BAC và góc BDC cùng chắn cung BC nên bằng nhau nếu A và D nằm trên cùng một đường tròn.',
      },
      {
        name: 'Hình chữ nhật',
        section: 'Tứ giác đặc biệt',
        sourceText:
          'Hình chữ nhật ABCD có bốn góc vuông, cạnh đối song song và bằng nhau. Đường chéo AC và BD bằng nhau và cắt nhau tại trung điểm O.',
      },
    ],
  }),
  buildPkg({
    subject: 'Vật lí',
    topic: 'Mạch điện một chiều – điện trở nối tiếp và song song',
    chapter: 'Chương: Dòng điện không đổi',
    markdown: `# Mạch điện một chiều

## Nối tiếp
Khi hai điện trở R1 và R2 mắc nối tiếp, cường độ dòng điện qua mỗi điện trở bằng nhau. Ampe kế A mắc nối tiếp để đo dòng. Điện trở tương đương R = R1 + R2.

## Song song
Khi R1 và R2 mắc song song, hiệu điện thế hai đầu bằng nhau. Vôn kế V mắc song song với phần tử cần đo. 1/R = 1/R1 + 1/R2.

## Nguồn điện
Nguồn điện có cực dương (vạch dài) và cực âm (vạch ngắn). Mạch kín gồm nguồn, dây dẫn và các phần tử tiêu thụ.`,
    units: [
      {
        name: 'Mắc nối tiếp R1 R2',
        section: 'Nối tiếp',
        sourceText:
          'Mạch gồm nguồn điện, ampe kế A, điện trở R1 và điện trở R2 mắc nối tiếp thành một vòng kín. Ampe kế đo cường độ dòng trong mạch chính.',
      },
      {
        name: 'Mắc song song và vôn kế',
        section: 'Song song',
        sourceText:
          'Hai điện trở R1 và R2 mắc song song giữa hai nút. Vôn kế V mắc song song hai đầu R2 để đo hiệu điện thế. Ampe kế A mắc nối tiếp trên nhánh chính.',
      },
      {
        name: 'Ký hiệu nguồn và linh kiện',
        section: 'Ký hiệu mạch',
        sourceText:
          'Nguồn dùng một vạch dài (cực +) và một vạch ngắn (cực −). Điện trở vẽ hình chữ nhật. Ampe kế và vôn kế là vòng tròn có chữ A hoặc V.',
      },
    ],
  }),
  buildPkg({
    subject: 'Hóa học',
    topic: 'Công thức cấu tạo và thí nghiệm cơ bản',
    chapter: 'Chương: Cấu tạo phân tử và phản ứng',
    markdown: `# Hóa học cơ bản

## Công thức cấu tạo
Carbon có hóa trị 4, nitơ hóa trị 3, oxy hóa trị 2, hiđro hóa trị 1. Phân tử ethane C2H6 có liên kết đơn C−C và sáu liên kết C−H. Ethanol C2H5OH có nhóm −OH gắn vào carbon.

## Phản ứng Fe và CuSO4
Khi nhúng thanh sắt Fe vào dung dịch CuSO4, xảy ra phản ứng: Fe + CuSO4 → FeSO4 + Cu. Đồng kim loại màu đỏ nâu bám lên thanh sắt, dung dịch chuyển sang màu xanh lục nhạt của FeSO4.

## Thu khí
Khí nặng hơn không khí (M > 29) thu bằng cách đẩy không khí, miệng bình ngửa. Khí nhẹ hơn không khí thu miệng bình úp. Khí ít tan trong nước có thể thu bằng cách đẩy nước.`,
    units: [
      {
        name: 'Công thức cấu tạo ethane',
        section: 'Cấu tạo phân tử',
        sourceText:
          'Ethane có công thức phân tử C2H6. Công thức cấu tạo gồm hai nguyên tử carbon liên kết đơn với nhau, mỗi carbon gắn thêm ba nguyên tử hiđro. Carbon hóa trị 4, hiđro hóa trị 1.',
      },
      {
        name: 'Fe và CuSO4',
        section: 'Phản ứng thế',
        sourceText:
          'Thanh sắt nhúng vào dung dịch CuSO4 tạo đồng đỏ nâu bám bề mặt thanh sắt và dung dịch FeSO4 màu xanh lục nhạt. Phương trình: Fe + CuSO4 → FeSO4 + Cu.',
      },
      {
        name: 'Công thức cấu tạo ethanol',
        section: 'Ancol',
        sourceText:
          'Ethanol C2H5OH có hai carbon liên kết đơn, một nhóm hidroxyl −OH gắn vào carbon. Oxy hóa trị 2, carbon hóa trị 4, hiđro hóa trị 1.',
      },
    ],
  }),
];

type SubjectReport = {
  subject: string;
  generated: number;
  withFigure: number;
  rejected: number;
  rejectedExamples: { text: string; issues: string[] }[];
  okExamples: string[];
};

async function runSubject(pkg: KnowledgePackage): Promise<SubjectReport> {
  console.log(`\n=== ${pkg.request.subject}: đang sinh 3 câu có hình ===`);
  const matrix = buildExactMatrixFromRequest(pkg);
  const questions = await generateQuestionsFromKnowledge(pkg, matrix);

  const rejectedExamples: SubjectReport['rejectedExamples'] = [];
  const okExamples: string[] = [];
  let withFigure = 0;
  let rejected = 0;

  for (const q of questions) {
    const short = q.questionText.replace(/\s+/g, ' ').slice(0, 90);
    const svgOk = hasSvg(q);
    if (svgOk) withFigure += 1;

    const broken = getBrokenDiagramIssue(q);
    const staticIssues = svgOk ? findDiagramInconsistencies(q, q.diagramSvg!) : ['Không có SVG hợp lệ'];
    const issues = broken ? [broken, ...staticIssues.filter((i) => i !== broken)] : staticIssues;

    const failed = Boolean(broken) || !svgOk || staticIssues.length > 0;
    if (failed) {
      rejected += 1;
      rejectedExamples.push({ text: short, issues });
      console.log(`  ✗ [${q.difficulty}] ${short}...`);
      for (const issue of issues) console.log(`      → ${issue}`);
    } else {
      okExamples.push(short);
      console.log(
        `  ✓ [${q.difficulty}] hình OK${questionReferencesFigure(q.questionText) ? ' (đề nhắc hình)' : ''}: ${short}...`
      );
    }
  }

  return {
    subject: pkg.request.subject,
    generated: questions.length,
    withFigure,
    rejected,
    rejectedExamples,
    okExamples,
  };
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error('Thiếu GEMINI_API_KEY trong .env');
    process.exit(1);
  }

  const reports: SubjectReport[] = [];
  for (const pkg of SUBJECTS) {
    try {
      reports.push(await runSubject(pkg));
    } catch (error) {
      console.error(`\n=== ${pkg.request.subject}: LỖI ===`);
      console.error(error instanceof Error ? error.message : error);
      reports.push({
        subject: pkg.request.subject,
        generated: 0,
        withFigure: 0,
        rejected: 0,
        rejectedExamples: [
          {
            text: '(không sinh được)',
            issues: [error instanceof Error ? error.message : String(error)],
          },
        ],
        okExamples: [],
      });
    }
  }

  const totalGen = reports.reduce((s, r) => s + r.generated, 0);
  const totalFig = reports.reduce((s, r) => s + r.withFigure, 0);
  const totalRej = reports.reduce((s, r) => s + r.rejected, 0);

  console.log('\n========== TỔNG KẾT ==========');
  console.log(`Sinh thành công: ${totalGen}/9 câu`);
  console.log(`Có hình SVG hợp lệ: ${totalFig}`);
  console.log(`Hình bị từ chối / không đạt: ${totalRej}`);
  for (const r of reports) {
    console.log(
      `- ${r.subject}: sinh ${r.generated}, có hình ${r.withFigure}, từ chối ${r.rejected}`
    );
  }
  if (totalRej > 0) {
    console.log('\nVí dụ hình sai / bị từ chối:');
    for (const r of reports) {
      for (const ex of r.rejectedExamples.slice(0, 2)) {
        console.log(`• [${r.subject}] ${ex.text}`);
        for (const issue of ex.issues.slice(0, 3)) console.log(`    ${issue}`);
      }
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
