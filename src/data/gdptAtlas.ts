/**
 * Atlat Địa lí Việt Nam (GDPT 2018)
 *
 * Theo CT môn Địa lí (TT 32/2018/TT-BGDĐT):
 * - Bắt đầu dùng Atlat từ lớp 8 (Địa lí tự nhiên Việt Nam – THCS).
 * - Lớp 9: Địa lí dân cư / ngành kinh tế / phân hóa lãnh thổ VN.
 * - Lớp 10–11: chủ yếu bản đồ đại cương / thế giới — không gắn Atlat VN.
 * - Lớp 12: Địa lí Việt Nam — yêu cầu rõ “Sử dụng được atlat địa lí Việt Nam”.
 *
 * Bản đồ tương tác dùng OpenStreetMap tiles (không API key).
 * TODO(atlas-assets): có thể bổ sung overlay trang Atlat chính thức khi có bản quyền.
 */

export const ATLAS_ASSET = {
  /** Placeholder ảnh tĩnh (dự phòng / tài liệu). */
  placeholderUrl: '/assets/atlas/atlat-dia-li-viet-nam.placeholder.svg',
  /** Đường dẫn ảnh Atlat thật (tùy chọn). */
  realUrl: '' as string,
  fullName: 'Atlat Địa lí Việt Nam',
  programNote: 'Theo Chương trình GDPT 2018 · bản đồ tương tác OSM',
};

/** Điểm đánh dấu trên bản đồ (tọa độ WGS84). */
export interface AtlasMapMarker {
  lat: number;
  lng: number;
  label?: string;
}

/** Góc nhìn bản đồ mặc định cho lãnh thổ Việt Nam. */
export const VIETNAM_MAP_VIEW = {
  center: [16.05, 106.35] as [number, number],
  zoom: 5.4,
  label: 'Việt Nam',
};

type AtlasMapView = {
  center: [number, number];
  zoom: number;
  label: string;
};

/**
 * Góc nhìn gần đúng theo chương (không thay thế Atlat giấy).
 * Key = chuỗi chương trong GDPT_ATLAS_CHAPTERS.
 */
const CHAPTER_MAP_VIEWS: Record<string, AtlasMapView> = {
  'Chương 1: Vị trí địa lí, phạm vi lãnh thổ, địa hình và khoáng sản Việt Nam': {
    center: [16.1, 106.4],
    zoom: 5.5,
    label: 'Vị trí – địa hình Việt Nam',
  },
  'Chương 2: Khí hậu và thủy văn Việt Nam': {
    center: [16.2, 106.2],
    zoom: 5.5,
    label: 'Khí hậu – thủy văn',
  },
  'Chương 3: Thổ nhưỡng và sinh vật Việt Nam': {
    center: [16.0, 106.3],
    zoom: 5.5,
    label: 'Thổ nhưỡng – sinh vật',
  },
  'Chương 4: Biển đảo Việt Nam': {
    center: [15.2, 111.5],
    zoom: 5.2,
    label: 'Biển đảo Việt Nam',
  },
  'Chương 1: Địa lí dân cư Việt Nam': {
    center: [16.3, 106.0],
    zoom: 5.6,
    label: 'Dân cư Việt Nam',
  },
  'Chương 2: Địa lí các ngành kinh tế': {
    center: [16.0, 106.2],
    zoom: 5.5,
    label: 'Các ngành kinh tế',
  },
  'Chương 3: Sự phân hóa lãnh thổ': {
    center: [16.0, 106.3],
    zoom: 5.4,
    label: 'Phân hóa lãnh thổ',
  },
  'Chương 1: Địa lí tự nhiên Việt Nam': {
    center: [16.05, 106.35],
    zoom: 5.5,
    label: 'Địa lí tự nhiên Việt Nam',
  },
  'Chương 2: Địa lí dân cư': {
    center: [16.3, 106.0],
    zoom: 5.6,
    label: 'Địa lí dân cư',
  },
  'Chương 3: Chuyển dịch cơ cấu kinh tế': {
    center: [16.0, 106.2],
    zoom: 5.5,
    label: 'Cơ cấu kinh tế',
  },
  'Chương 4: Địa lí các ngành kinh tế': {
    center: [16.0, 106.2],
    zoom: 5.5,
    label: 'Ngành kinh tế',
  },
  'Chương 5: Địa lí các vùng kinh tế': {
    center: [16.0, 106.3],
    zoom: 5.4,
    label: 'Các vùng kinh tế',
  },
  'Chương 6: Phát triển kinh tế và đảm bảo quốc phòng an ninh ở Biển Đông và các đảo, quần đảo': {
    center: [14.5, 112.5],
    zoom: 5.0,
    label: 'Biển Đông & đảo',
  },
};

/** Môn Địa lí (khớp key trong GDPT_CHAPTERS / GdptFlow). */
export const ATLAS_GEOGRAPHY_SUBJECT = 'Địa lí';

/**
 * Chương có sử dụng Atlat Địa lí Việt Nam theo khối lớp.
 * Key = đúng chuỗi chương trong `gdptChapters.ts`.
 */
export const GDPT_ATLAS_CHAPTERS: Record<string, readonly string[]> = {
  'Lớp 8': [
    'Chương 1: Vị trí địa lí, phạm vi lãnh thổ, địa hình và khoáng sản Việt Nam',
    'Chương 2: Khí hậu và thủy văn Việt Nam',
    'Chương 3: Thổ nhưỡng và sinh vật Việt Nam',
    'Chương 4: Biển đảo Việt Nam',
  ],
  'Lớp 9': [
    'Chương 1: Địa lí dân cư Việt Nam',
    'Chương 2: Địa lí các ngành kinh tế',
    'Chương 3: Sự phân hóa lãnh thổ',
  ],
  // Lớp 10–11: không đánh dấu Atlat VN (bản đồ đại cương / thế giới).
  'Lớp 10': [],
  'Lớp 11': [],
  'Lớp 12': [
    'Chương 1: Địa lí tự nhiên Việt Nam',
    'Chương 2: Địa lí dân cư',
    'Chương 3: Chuyển dịch cơ cấu kinh tế',
    'Chương 4: Địa lí các ngành kinh tế',
    'Chương 5: Địa lí các vùng kinh tế',
    'Chương 6: Phát triển kinh tế và đảm bảo quốc phòng an ninh ở Biển Đông và các đảo, quần đảo',
  ],
};

const ATLAS_GRADES = new Set(['Lớp 8', 'Lớp 9', 'Lớp 10', 'Lớp 11', 'Lớp 12']);

function normalizeSubject(subject: string): string {
  return subject.trim().replace(/\s+/g, ' ');
}

function normalizeChapter(chapter: string): string {
  return chapter.trim().replace(/\s+/g, ' ');
}

export function isAtlasEligibleGrade(grade: string): boolean {
  return ATLAS_GRADES.has(grade.trim());
}

export function isGeographySubject(subject: string): boolean {
  const s = normalizeSubject(subject).toLowerCase();
  return (
    s === 'địa lí' ||
    s === 'địa lý' ||
    s === 'dia li' ||
    s === 'dia ly' ||
    s.includes('địa lí') ||
    s.includes('địa lý')
  );
}

export function chapterUsesAtlas(
  subject: string,
  grade: string,
  chapter: string
): boolean {
  if (!isGeographySubject(subject) || !isAtlasEligibleGrade(grade)) return false;
  const list = GDPT_ATLAS_CHAPTERS[grade.trim()] || [];
  const target = normalizeChapter(chapter);
  return list.some((c) => normalizeChapter(c) === target);
}

/** Câu hỏi có nhắc Atlat / yêu cầu đọc bản đồ Atlat. */
export function questionTextNeedsAtlas(text: string): boolean {
  const t = text.toLowerCase();
  return (
    t.includes('atlat') ||
    t.includes('atlas') ||
    t.includes('at lát') ||
    /theo\s+atlat/.test(t) ||
    /dựa\s+vào\s+atlat/.test(t) ||
    /trên\s+atlat/.test(t)
  );
}

/**
 * Hiển thị Atlat dưới câu hỏi khi:
 * - Cờ needsAtlas = true, hoặc
 * - Chương thuộc danh sách Atlat và nội dung gợi ý dùng Atlat, hoặc
 * - Chương thuộc danh sách Atlat (mặc định cho Địa lí VN lớp 8/9/12).
 */
export function shouldShowAtlasForQuestion(params: {
  subject?: string;
  grade?: string;
  chapter?: string;
  questionText?: string;
  needsAtlas?: boolean;
}): boolean {
  if (params.needsAtlas === true) return true;
  if (params.needsAtlas === false) return false;

  const subject = params.subject || '';
  const grade = params.grade || '';
  const chapter = params.chapter || '';

  if (chapter && subject && grade && chapterUsesAtlas(subject, grade, chapter)) {
    return true;
  }

  if (params.questionText && questionTextNeedsAtlas(params.questionText)) {
    return true;
  }

  return false;
}

export function getAtlasImageUrl(): string {
  const real = ATLAS_ASSET.realUrl.trim();
  return real || ATLAS_ASSET.placeholderUrl;
}

/** Góc nhìn OSM theo chương / lớp (mặc định toàn Việt Nam). */
export function getAtlasMapView(params: {
  grade?: string;
  chapter?: string;
}): AtlasMapView {
  const chapter = normalizeChapter(params.chapter || '');
  if (chapter && CHAPTER_MAP_VIEWS[chapter]) {
    return CHAPTER_MAP_VIEWS[chapter];
  }
  // Heuristic theo từ khóa chương nếu chuỗi không khớp 100%.
  const lower = chapter.toLowerCase();
  if (lower.includes('biển') || lower.includes('đảo') || lower.includes('đông')) {
    return CHAPTER_MAP_VIEWS[
      'Chương 6: Phát triển kinh tế và đảm bảo quốc phòng an ninh ở Biển Đông và các đảo, quần đảo'
    ];
  }
  if (lower.includes('dân cư')) {
    return CHAPTER_MAP_VIEWS['Chương 2: Địa lí dân cư'];
  }
  if (lower.includes('vùng kinh tế') || lower.includes('phân hóa')) {
    return CHAPTER_MAP_VIEWS['Chương 5: Địa lí các vùng kinh tế'];
  }
  return { ...VIETNAM_MAP_VIEW };
}

export function listAtlasChaptersForReport(): {
  grade: string;
  chapters: readonly string[];
}[] {
  return (['Lớp 8', 'Lớp 9', 'Lớp 10', 'Lớp 11', 'Lớp 12'] as const).map(
    (grade) => ({
      grade,
      chapters: GDPT_ATLAS_CHAPTERS[grade] || [],
    })
  );
}
