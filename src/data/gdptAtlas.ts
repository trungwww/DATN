/**
 * Atlat Địa lí Việt Nam (GDPT 2018)
 *
 * Theo CT môn Địa lí (TT 32/2018/TT-BGDĐT):
 * - Bắt đầu dùng Atlat từ lớp 8 (Địa lí tự nhiên Việt Nam – THCS).
 * - Lớp 9: Địa lí dân cư / ngành kinh tế / phân hóa lãnh thổ VN.
 * - Lớp 10–11: chủ yếu bản đồ đại cương / thế giới — không gắn Atlat VN.
 * - Lớp 12: Địa lí Việt Nam — yêu cầu rõ “Sử dụng được atlat địa lí Việt Nam”.
 *
 * Trang bản đồ theo kiểu Atlat in: nền OSM (hành chính) hoặc OpenTopoMap (địa hình),
 * 13 lớp phủ, ký hiệu và chú giải xếp theo chủ đề.
 */

export const ATLAS_ASSET = {
  /** Placeholder ảnh tĩnh (dự phòng / tài liệu). */
  placeholderUrl: '/assets/atlas/atlat-dia-li-viet-nam.placeholder.svg',
  /** Đường dẫn ảnh Atlat thật (tùy chọn). */
  realUrl: '' as string,
  fullName: 'Atlat Địa lí Việt Nam',
  programNote: 'Atlat Địa lí Việt Nam · Chương trình GDPT 2018',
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

/** Nền bản đồ: một lớp tại một thời điểm. */
export type AtlasBasemapId = 'admin' | 'terrain';

/** Lớp phủ sơ đồ. Bật/tắt độc lập. */
export type AtlasOverlayId =
  | 'plains'
  | 'plateaus'
  | 'mountains'
  | 'rivers'
  | 'lakes'
  | 'regions'
  | 'population'
  | 'transport'
  | 'adminCenters'
  | 'coffee'
  | 'rubber'
  | 'fruit'
  | 'fisheries';

export interface AtlasArea {
  id: string;
  name: string;
  detail: string;
  /** Vòng [lat, lng], theo chiều kim đồng hồ. */
  ring: [number, number][];
  fill: string;
  stroke: string;
  /** Gạch chéo kiểu trang ngư nghiệp trên Atlat in. */
  pattern?: 'hatch';
  /** Hiện tên vùng trên bản đồ. */
  showLabel?: boolean;
}

export interface AtlasLine {
  id: string;
  name: string;
  detail: string;
  path: [number, number][];
  color: string;
  weight: number;
  dashArray?: string;
}

export interface AtlasPoint {
  id: string;
  name: string;
  detail: string;
  lat: number;
  lng: number;
  radius: number;
  fill: string;
  stroke: string;
  /** mountain = tam giác, capital = chấm viền, cây trồng = ký hiệu Atlat. */
  symbol?: 'mountain' | 'capital' | 'coffee' | 'rubber' | 'fruit';
}

export interface AtlasOverlayMeta {
  id: AtlasOverlayId;
  label: string;
  hint: string;
  swatch: string;
  kind: 'fill' | 'line' | 'point';
}

export const ATLAS_BASEMAPS: { id: AtlasBasemapId; label: string }[] = [
  { id: 'admin', label: 'Nền hành chính' },
  { id: 'terrain', label: 'Nền địa hình' },
];

export const ATLAS_OVERLAYS: AtlasOverlayMeta[] = [
  { id: 'regions', label: 'Vùng kinh tế', hint: '7 vùng kinh tế — xã hội', swatch: '#7c3aed', kind: 'fill' },
  { id: 'plains', label: 'Đồng bằng', hint: 'Đồng bằng châu thổ và duyên hải', swatch: '#22c55e', kind: 'fill' },
  { id: 'plateaus', label: 'Cao nguyên', hint: 'Tây Nguyên và cao nguyên đá vôi', swatch: '#f97316', kind: 'fill' },
  { id: 'mountains', label: 'Núi', hint: 'Đỉnh núi tiêu biểu', swatch: '#7c2d12', kind: 'point' },
  { id: 'rivers', label: 'Sông', hint: 'Sông lớn', swatch: '#1d4ed8', kind: 'line' },
  { id: 'lakes', label: 'Hồ', hint: 'Hồ tự nhiên và hồ chứa', swatch: '#06b6d4', kind: 'point' },
  { id: 'population', label: 'Dân cư', hint: 'Đô thị lớn, chấm to hơn là dân đông hơn', swatch: '#7c3aed', kind: 'point' },
  { id: 'transport', label: 'Giao thông', hint: 'Quốc lộ 1, quốc lộ 14, đường sắt Bắc — Nam', swatch: '#dc2626', kind: 'line' },
  { id: 'adminCenters', label: 'Hành chính', hint: 'Tâm tỉnh, thành. Ranh giới chi tiết hiện trên nền khi phóng to', swatch: '#0f172a', kind: 'point' },
  { id: 'coffee', label: 'Cà phê', hint: 'Vùng trồng cà phê chính', swatch: '#92400e', kind: 'fill' },
  { id: 'rubber', label: 'Cao su', hint: 'Vùng trồng cao su chính', swatch: '#65a30d', kind: 'fill' },
  { id: 'fruit', label: 'Cây ăn quả', hint: 'Vùng cây ăn quả tập trung', swatch: '#ca8a04', kind: 'fill' },
  { id: 'fisheries', label: 'Ngư nghiệp', hint: 'Ngư trường ven bờ, nền gạch chéo', swatch: '#0284c7', kind: 'fill' },
];

/** Chú giải xếp nhóm như trang Atlat in. */
export const ATLAS_LEGEND_GROUPS: { title: string; ids: AtlasOverlayId[] }[] = [
  { title: 'Địa hình', ids: ['plains', 'plateaus', 'mountains'] },
  { title: 'Sông, hồ', ids: ['rivers', 'lakes'] },
  { title: 'Dân cư và hành chính', ids: ['population', 'adminCenters'] },
  { title: 'Kinh tế và giao thông', ids: ['regions', 'transport'] },
  { title: 'Nông nghiệp và ngư nghiệp', ids: ['coffee', 'rubber', 'fruit', 'fisheries'] },
];

const REGION_STYLE: { fill: string; stroke: string }[] = [
  { fill: '#7c3aed', stroke: '#5b21b6' },
  { fill: '#16a34a', stroke: '#166534' },
  { fill: '#ea580c', stroke: '#9a3412' },
  { fill: '#eab308', stroke: '#a16207' },
  { fill: '#b45309', stroke: '#7c2d12' },
  { fill: '#db2777', stroke: '#9d174d' },
  { fill: '#0284c7', stroke: '#075985' },
];

function area(
  id: string,
  name: string,
  detail: string,
  ring: [number, number][],
  fill: string,
  stroke: string
): AtlasArea {
  return { id, name, detail, ring, fill, stroke };
}

export const ATLAS_REGIONS: AtlasArea[] = [
  area(
    'td-mnb',
    'Trung du và miền núi Bắc Bộ',
    'Vùng núi phía Bắc: khoáng sản, thủy điện, chè, cây công nghiệp. Gồm Đông Bắc và Tây Bắc.',
    [[23.35, 102.15], [23.4, 107.55], [21.55, 107.4], [21.35, 105.9], [21.7, 105.15], [21.15, 104.4], [21.55, 102.25]],
    REGION_STYLE[0].fill,
    REGION_STYLE[0].stroke
  ),
  area(
    'dbsh',
    'Đồng bằng sông Hồng',
    'Châu thổ sông Hồng và sông Thái Bình. Dân cư dày, lúa nước, công nghiệp và dịch vụ.',
    [[21.58, 105.32], [21.62, 106.9], [21.1, 107.05], [20.55, 106.82], [20.32, 106.05], [20.42, 105.52], [21.05, 105.28]],
    REGION_STYLE[1].fill,
    REGION_STYLE[1].stroke
  ),
  area(
    'btb',
    'Bắc Trung Bộ',
    'Từ Thanh Hóa đến Quảng Trị. Đồng bằng hẹp, gió Lào, thủy sản và lâm nghiệp.',
    [[20.35, 104.55], [20.15, 106.55], [16.55, 107.55], [16.15, 106.35], [17.6, 105.45], [19.15, 104.35]],
    REGION_STYLE[2].fill,
    REGION_STYLE[2].stroke
  ),
  area(
    'dhntb',
    'Duyên hải Nam Trung Bộ',
    'Dải ven biển từ Thừa Thiên Huế đến Bình Thuận. Cảng biển, muối, thủy sản, du lịch.',
    [[16.4, 107.65], [16.15, 108.45], [14.15, 109.2], [12.15, 109.35], [10.85, 108.15], [11.05, 107.85], [12.7, 108.55], [14.6, 108.35], [15.95, 107.75]],
    REGION_STYLE[3].fill,
    REGION_STYLE[3].stroke
  ),
  area(
    'tn',
    'Tây Nguyên',
    'Các cao nguyên xếp tầng. Cà phê, cao su, hồ chứa và rừng.',
    [[15.45, 107.25], [15.25, 108.35], [12.05, 108.65], [11.4, 107.35], [12.35, 107.15], [14.35, 107.35]],
    REGION_STYLE[4].fill,
    REGION_STYLE[4].stroke
  ),
  area(
    'dnb',
    'Đông Nam Bộ',
    'Vùng công nghiệp lớn nhất nước, cao su, điều và cảng biển.',
    [[12.15, 106.15], [12.05, 107.65], [10.35, 107.65], [10.25, 106.15], [11.05, 105.85]],
    REGION_STYLE[5].fill,
    REGION_STYLE[5].stroke
  ),
  area(
    'dbscl',
    'Đồng bằng sông Cửu Long',
    'Vựa lúa, trái cây và thủy sản. Sông Tiền, sông Hậu và kênh rạch.',
    [[10.9, 104.45], [10.95, 106.85], [8.55, 106.75], [8.35, 104.65], [9.45, 104.45]],
    REGION_STYLE[6].fill,
    REGION_STYLE[6].stroke
  ),
];

ATLAS_REGIONS.forEach((region) => {
  region.showLabel = true;
});

export const ATLAS_PLAINS: AtlasArea[] = [
  area(
    'db-song-hong',
    'Đồng bằng sông Hồng',
    'Đồng bằng châu thổ thấp, đất phù sa, lúa hai vụ và rau màu.',
    [[21.5, 105.45], [21.55, 106.75], [20.7, 106.85], [20.4, 106.15], [20.55, 105.55], [21.05, 105.4]],
    '#86efac',
    '#15803d'
  ),
  area(
    'db-thanh-nghe',
    'Đồng bằng Thanh — Nghệ',
    'Đồng bằng ven biển hẹp, cửa sông Mã và sông Cả.',
    [[20.05, 105.45], [19.95, 106.05], [18.55, 105.85], [18.7, 105.35], [19.4, 105.2]],
    '#4ade80',
    '#166534'
  ),
  area(
    'db-dhmt',
    'Đồng bằng duyên hải miền Trung',
    'Các đồng bằng nhỏ ở cửa sông, xen đồi núi sát biển.',
    [[16.55, 107.35], [16.35, 108.15], [15.0, 108.75], [13.7, 109.15], [12.9, 109.25], [13.9, 108.7], [15.4, 108.15], [16.3, 107.4]],
    '#bbf7d0',
    '#166534'
  ),
  area(
    'dbscl-plain',
    'Đồng bằng sông Cửu Long',
    'Đồng bằng thấp nhất nước, phù sa sông Mê Kông, lúa và thủy sản.',
    [[10.75, 105.0], [10.8, 106.7], [8.7, 106.55], [8.55, 105.05], [9.6, 104.85]],
    '#22c55e',
    '#14532d'
  ),
];

export const ATLAS_PLATEAUS: AtlasArea[] = [
  area(
    'cao-nguyen-da',
    'Cao nguyên đá Đồng Văn',
    'Cao nguyên đá vôi ở Hà Giang, địa hình karst.',
    [[23.35, 105.05], [23.3, 105.55], [22.95, 105.5], [23.0, 104.95]],
    '#fdba74',
    '#c2410c'
  ),
  area(
    'tay-nguyen-plateau',
    'Cao nguyên Tây Nguyên',
    'Kon Tum, Pleiku, Đắk Lắk, Mơ Nông, Di Linh — Lâm Viên xếp tầng từ bắc xuống nam.',
    [[15.15, 107.45], [14.9, 108.45], [12.15, 108.7], [11.55, 107.55], [12.4, 107.4], [14.2, 107.5]],
    '#fb923c',
    '#9a3412'
  ),
  area(
    'moc-chau',
    'Cao nguyên Mộc Châu',
    'Cao nguyên đá vôi ở Sơn La, chăn nuôi bò sữa và chè.',
    [[21.05, 104.45], [20.95, 104.95], [20.6, 104.9], [20.65, 104.4]],
    '#fdba74',
    '#c2410c'
  ),
];

export const ATLAS_MOUNTAINS: AtlasPoint[] = [
  { id: 'fansipan', name: 'Phan Xi Păng', detail: 'Đỉnh cao nhất Việt Nam, 3.143 m, dãy Hoàng Liên Sơn.', lat: 22.303, lng: 103.775, radius: 7, fill: '#7c2d12', stroke: '#451a03', symbol: 'mountain' },
  { id: 'pu-si-lung', name: 'Pu Si Lung', detail: 'Đỉnh cao ở cực tây dãy Hoàng Liên, Lai Châu.', lat: 22.63, lng: 102.78, radius: 6, fill: '#7c2d12', stroke: '#451a03', symbol: 'mountain' },
  { id: 'ngoc-linh', name: 'Ngọc Linh', detail: 'Nóc nhà Tây Nguyên, khoảng 2.598 m, Quảng Nam — Kon Tum.', lat: 15.07, lng: 107.98, radius: 6, fill: '#9a3412', stroke: '#451a03', symbol: 'mountain' },
  { id: 'bach-ma', name: 'Bạch Mã', detail: 'Dãy núi chắn giữa Bắc Trung Bộ và duyên hải Nam Trung Bộ.', lat: 16.2, lng: 107.85, radius: 6, fill: '#9a3412', stroke: '#451a03', symbol: 'mountain' },
  { id: 'langbiang', name: 'Langbiang', detail: 'Đỉnh cao nguyên Lâm Viên, phía bắc Đà Lạt.', lat: 12.05, lng: 108.44, radius: 6, fill: '#c2410c', stroke: '#7c2d12', symbol: 'mountain' },
  { id: 'ba-den', name: 'Bà Đen', detail: 'Núi cao nhất Đông Nam Bộ, Tây Ninh.', lat: 11.37, lng: 106.17, radius: 6, fill: '#c2410c', stroke: '#7c2d12', symbol: 'mountain' },
];

export const ATLAS_RIVERS: AtlasLine[] = [
  { id: 'song-hong', name: 'Sông Hồng', detail: 'Sông lớn nhất Bắc Bộ, bồi đắp đồng bằng sông Hồng.', color: '#1d4ed8', weight: 3.5, path: [[22.55, 103.85], [22.25, 104.25], [21.85, 104.85], [21.45, 105.35], [21.15, 105.75], [20.85, 106.05], [20.55, 106.35], [20.3, 106.55]] },
  { id: 'song-da', name: 'Sông Đà', detail: 'Phụ lưu lớn của sông Hồng, có hồ Hòa Bình.', color: '#2563eb', weight: 2.5, path: [[22.15, 103.15], [21.75, 103.7], [21.4, 104.35], [21.15, 104.9], [21.05, 105.35]] },
  { id: 'song-thai-binh', name: 'Sông Thái Bình', detail: 'Hệ thống sông Cầu — Thương — Lục Nam, phía đông đồng bằng.', color: '#3b82f6', weight: 2.5, path: [[21.85, 105.85], [21.45, 106.25], [21.05, 106.45], [20.75, 106.55]] },
  { id: 'song-ma', name: 'Sông Mã', detail: 'Sông lớn của Thanh Hóa, đổ ra cửa Hới.', color: '#1d4ed8', weight: 2.5, path: [[20.7, 104.55], [20.25, 105.15], [19.85, 105.7], [19.78, 105.9]] },
  { id: 'song-ca', name: 'Sông Cả', detail: 'Sông lớn của Nghệ An, còn gọi là sông Lam.', color: '#1e40af', weight: 2.5, path: [[19.35, 104.35], [19.0, 104.9], [18.75, 105.45], [18.72, 105.75]] },
  { id: 'song-huong', name: 'Sông Hương', detail: 'Sông ngắn chảy qua Huế.', color: '#60a5fa', weight: 2, path: [[16.4, 107.35], [16.46, 107.55], [16.5, 107.62]] },
  { id: 'song-ba', name: 'Sông Ba', detail: 'Sông lớn Tây Nguyên, đổ ra Phú Yên.', color: '#2563eb', weight: 2.5, path: [[14.35, 107.85], [13.7, 108.4], [13.2, 108.85], [13.08, 109.25]] },
  { id: 'song-dong-nai', name: 'Sông Đồng Nai', detail: 'Sông lớn Đông Nam Bộ, có hồ Trị An.', color: '#1d4ed8', weight: 2.5, path: [[11.95, 107.85], [11.55, 107.35], [11.15, 107.05], [10.85, 106.85]] },
  { id: 'song-tien', name: 'Sông Tiền', detail: 'Nhánh bắc của sông Mê Kông trên đồng bằng sông Cửu Long.', color: '#1e3a8a', weight: 3.5, path: [[10.95, 105.15], [10.65, 105.55], [10.35, 105.95], [10.25, 106.35]] },
  { id: 'song-hau', name: 'Sông Hậu', detail: 'Nhánh nam của sông Mê Kông, chảy qua Cần Thơ.', color: '#1e40af', weight: 3.5, path: [[10.75, 105.05], [10.35, 105.45], [10.0, 105.75], [9.6, 106.05]] },
];

export const ATLAS_LAKES: AtlasPoint[] = [
  { id: 'ba-be', name: 'Hồ Ba Bể', detail: 'Hồ tự nhiên trên núi đá vôi, Bắc Kạn.', lat: 22.42, lng: 105.62, radius: 7, fill: '#22d3ee', stroke: '#0e7490' },
  { id: 'thac-ba', name: 'Hồ Thác Bà', detail: 'Hồ chứa trên sông Chảy, Yên Bái.', lat: 21.75, lng: 105.02, radius: 7, fill: '#67e8f9', stroke: '#0e7490' },
  { id: 'hoa-binh', name: 'Hồ Hòa Bình', detail: 'Hồ thủy điện trên sông Đà.', lat: 20.82, lng: 105.32, radius: 8, fill: '#06b6d4', stroke: '#155e75' },
  { id: 'tri-an', name: 'Hồ Trị An', detail: 'Hồ chứa trên sông Đồng Nai.', lat: 11.1, lng: 107.03, radius: 8, fill: '#06b6d4', stroke: '#155e75' },
  { id: 'dau-tieng', name: 'Hồ Dầu Tiếng', detail: 'Hồ chứa lớn ở Tây Ninh — Bình Dương.', lat: 11.38, lng: 106.3, radius: 8, fill: '#22d3ee', stroke: '#0e7490' },
  { id: 'lak', name: 'Hồ Lắk', detail: 'Hồ tự nhiên lớn ở Đắk Lắk.', lat: 12.42, lng: 108.18, radius: 6, fill: '#a5f3fc', stroke: '#0e7490' },
];

export const ATLAS_POPULATION: AtlasPoint[] = [
  { id: 'hn', name: 'Hà Nội', detail: 'Thủ đô, đô thị lớn thứ hai. Dân cư tập trung nhất Bắc Bộ.', lat: 21.028, lng: 105.854, radius: 12, fill: '#6d28d9', stroke: '#4c1d95' },
  { id: 'hcm', name: 'Thành phố Hồ Chí Minh', detail: 'Đô thị đông dân nhất. Hạt nhân vùng Đông Nam Bộ.', lat: 10.776, lng: 106.701, radius: 14, fill: '#5b21b6', stroke: '#3b0764' },
  { id: 'hp', name: 'Hải Phòng', detail: 'Thành phố cảng phía bắc.', lat: 20.844, lng: 106.688, radius: 9, fill: '#7c3aed', stroke: '#4c1d95' },
  { id: 'dn', name: 'Đà Nẵng', detail: 'Đô thị lớn miền Trung, cửa ngõ ra biển.', lat: 16.054, lng: 108.202, radius: 9, fill: '#7c3aed', stroke: '#4c1d95' },
  { id: 'ct', name: 'Cần Thơ', detail: 'Đô thị trung tâm đồng bằng sông Cửu Long.', lat: 10.045, lng: 105.747, radius: 8, fill: '#8b5cf6', stroke: '#5b21b6' },
  { id: 'hue', name: 'Huế', detail: 'Đô thị cố đô, dân cư dọc sông Hương.', lat: 16.463, lng: 107.59, radius: 7, fill: '#a78bfa', stroke: '#6d28d9' },
  { id: 'vinh', name: 'Vinh', detail: 'Trung tâm Bắc Trung Bộ.', lat: 18.679, lng: 105.681, radius: 7, fill: '#a78bfa', stroke: '#6d28d9' },
  { id: 'nha-trang', name: 'Nha Trang', detail: 'Đô thị ven biển Nam Trung Bộ.', lat: 12.238, lng: 109.197, radius: 7, fill: '#a78bfa', stroke: '#6d28d9' },
  { id: 'bmt', name: 'Buôn Ma Thuột', detail: 'Trung tâm Đắk Lắk, vùng cà phê.', lat: 12.668, lng: 108.038, radius: 7, fill: '#c4b5fd', stroke: '#6d28d9' },
  { id: 'bien-hoa', name: 'Biên Hòa', detail: 'Đô thị công nghiệp Đồng Nai, sát Thành phố Hồ Chí Minh.', lat: 10.957, lng: 106.843, radius: 8, fill: '#8b5cf6', stroke: '#5b21b6' },
];

export const ATLAS_TRANSPORT: AtlasLine[] = [
  {
    id: 'ql1',
    name: 'Quốc lộ 1',
    detail: 'Trục đường bộ Bắc — Nam, chạy dọc đồng bằng và duyên hải.',
    color: '#dc2626',
    weight: 3,
    path: [[21.85, 106.76], [21.03, 105.85], [20.42, 106.17], [19.81, 105.78], [18.68, 105.68], [17.47, 106.62], [16.46, 107.59], [16.05, 108.2], [15.12, 108.8], [13.78, 109.22], [12.24, 109.2], [10.93, 108.1], [10.78, 106.7], [10.36, 106.36], [10.05, 105.75], [9.18, 105.15]],
  },
  {
    id: 'ql14',
    name: 'Quốc lộ 14',
    detail: 'Trục đường bộ Tây Nguyên, từ Pleiku qua Buôn Ma Thuột tới Đà Lạt.',
    color: '#b91c1c',
    weight: 2.5,
    dashArray: '7 5',
    path: [[13.98, 108.0], [12.67, 108.04], [11.94, 108.44]],
  },
  {
    id: 'duong-sat',
    name: 'Đường sắt Bắc — Nam',
    detail: 'Tuyến đường sắt Thống Nhất, song song quốc lộ 1 nhưng lệch về phía tây ở một số đoạn.',
    color: '#111827',
    weight: 2,
    dashArray: '2 6',
    path: [[21.4, 105.7], [21.03, 105.8], [20.25, 106.0], [19.7, 105.65], [18.65, 105.6], [17.4, 106.5], [16.45, 107.5], [16.0, 108.1], [15.05, 108.65], [13.7, 109.05], [12.2, 109.05], [10.95, 107.9], [10.85, 106.75], [10.4, 106.3]],
  },
];

/** Tâm tỉnh, thành theo bản đồ hành chính quen thuộc trong sách giáo khoa (63 đơn vị). */
const ADMIN_CENTER_ROWS: [string, number, number][] = [
  ['Hà Nội', 21.028, 105.854],
  ['Hà Giang', 22.823, 104.984],
  ['Cao Bằng', 22.666, 106.258],
  ['Bắc Kạn', 22.147, 105.835],
  ['Tuyên Quang', 21.823, 105.214],
  ['Lào Cai', 22.486, 103.975],
  ['Điện Biên', 21.386, 103.023],
  ['Lai Châu', 22.396, 103.458],
  ['Sơn La', 21.326, 103.914],
  ['Yên Bái', 21.722, 104.911],
  ['Hòa Bình', 20.813, 105.338],
  ['Thái Nguyên', 21.594, 105.848],
  ['Lạng Sơn', 21.853, 106.761],
  ['Quảng Ninh', 21.006, 107.292],
  ['Bắc Giang', 21.281, 106.197],
  ['Phú Thọ', 21.322, 105.402],
  ['Vĩnh Phúc', 21.36, 105.547],
  ['Bắc Ninh', 21.186, 106.076],
  ['Hải Dương', 20.937, 106.315],
  ['Hải Phòng', 20.844, 106.688],
  ['Hưng Yên', 20.646, 106.051],
  ['Thái Bình', 20.446, 106.342],
  ['Hà Nam', 20.541, 105.923],
  ['Nam Định', 20.42, 106.168],
  ['Ninh Bình', 20.25, 105.975],
  ['Thanh Hóa', 19.807, 105.776],
  ['Nghệ An', 18.679, 105.681],
  ['Hà Tĩnh', 18.356, 105.887],
  ['Quảng Bình', 17.468, 106.622],
  ['Quảng Trị', 16.75, 107.2],
  ['Thừa Thiên Huế', 16.463, 107.59],
  ['Đà Nẵng', 16.054, 108.202],
  ['Quảng Nam', 15.573, 108.474],
  ['Quảng Ngãi', 15.121, 108.792],
  ['Bình Định', 13.782, 109.219],
  ['Phú Yên', 13.088, 109.309],
  ['Khánh Hòa', 12.238, 109.197],
  ['Ninh Thuận', 11.564, 108.989],
  ['Bình Thuận', 10.928, 108.102],
  ['Kon Tum', 14.35, 108.0],
  ['Gia Lai', 13.983, 108.0],
  ['Đắk Lắk', 12.668, 108.038],
  ['Đắk Nông', 12.004, 107.69],
  ['Lâm Đồng', 11.94, 108.438],
  ['Bình Phước', 11.751, 106.723],
  ['Tây Ninh', 11.31, 106.098],
  ['Bình Dương', 10.98, 106.651],
  ['Đồng Nai', 10.957, 106.843],
  ['Bà Rịa — Vũng Tàu', 10.346, 107.084],
  ['Thành phố Hồ Chí Minh', 10.776, 106.701],
  ['Long An', 10.538, 106.413],
  ['Tiền Giang', 10.36, 106.36],
  ['Bến Tre', 10.243, 106.375],
  ['Trà Vinh', 9.935, 106.345],
  ['Vĩnh Long', 10.253, 105.972],
  ['Đồng Tháp', 10.493, 105.688],
  ['An Giang', 10.521, 105.125],
  ['Kiên Giang', 10.012, 105.08],
  ['Cần Thơ', 10.045, 105.747],
  ['Hậu Giang', 9.757, 105.641],
  ['Sóc Trăng', 9.603, 105.98],
  ['Bạc Liêu', 9.294, 105.728],
  ['Cà Mau', 9.177, 105.152],
];

export const ATLAS_ADMIN_CENTERS: AtlasPoint[] = ADMIN_CENTER_ROWS.map(([name, lat, lng]) => ({
  id: `admin-${name}`,
  name: String(name),
  detail: `Tâm hành chính ${name}. Đường ranh giới tỉnh hiện trên nền bản đồ khi phóng to.`,
  lat: Number(lat),
  lng: Number(lng),
  radius: 4,
  fill: '#ffffff',
  stroke: '#0f172a',
  symbol: 'capital' as const,
}));

export const ATLAS_COFFEE: AtlasArea[] = [
  area(
    'ca-phe-tn',
    'Vùng cà phê Tây Nguyên',
    'Đắk Lắk, Lâm Đồng, Gia Lai, Kon Tum là vùng cà phê lớn nhất nước.',
    [[14.6, 107.6], [14.4, 108.45], [11.7, 108.55], [11.6, 107.7], [12.5, 107.55], [13.8, 107.6]],
    '#d6b48a',
    '#92400e'
  ),
];

export const ATLAS_COFFEE_MARKS: AtlasPoint[] = [
  { id: 'cf-bmt', name: 'Cà phê', detail: 'Ký hiệu vùng trồng cà phê, Đắk Lắk.', lat: 12.67, lng: 108.04, radius: 8, fill: '#6b3a1f', stroke: '#3f2412', symbol: 'coffee' },
  { id: 'cf-pleiku', name: 'Cà phê', detail: 'Ký hiệu vùng trồng cà phê, Gia Lai.', lat: 13.95, lng: 108.02, radius: 8, fill: '#6b3a1f', stroke: '#3f2412', symbol: 'coffee' },
  { id: 'cf-dalat', name: 'Cà phê', detail: 'Ký hiệu vùng trồng cà phê, Lâm Đồng.', lat: 11.85, lng: 108.25, radius: 8, fill: '#6b3a1f', stroke: '#3f2412', symbol: 'coffee' },
  { id: 'cf-kontum', name: 'Cà phê', detail: 'Ký hiệu vùng trồng cà phê, Kon Tum.', lat: 14.4, lng: 107.95, radius: 8, fill: '#6b3a1f', stroke: '#3f2412', symbol: 'coffee' },
];

export const ATLAS_RUBBER: AtlasArea[] = [
  area(
    'cao-su-dnb',
    'Vùng cao su Đông Nam Bộ',
    'Bình Phước, Bình Dương, Đồng Nai, Tây Ninh trồng cao su tập trung.',
    [[12.05, 106.3], [11.95, 107.4], [10.85, 107.25], [10.9, 106.25], [11.4, 106.05]],
    '#bef264',
    '#3f6212'
  ),
];

export const ATLAS_RUBBER_MARKS: AtlasPoint[] = [
  { id: 'cs-bp', name: 'Cao su', detail: 'Ký hiệu vùng trồng cao su, Bình Phước.', lat: 11.7, lng: 106.85, radius: 8, fill: '#3f6212', stroke: '#1a2e05', symbol: 'rubber' },
  { id: 'cs-bd', name: 'Cao su', detail: 'Ký hiệu vùng trồng cao su, Bình Dương.', lat: 11.2, lng: 106.62, radius: 8, fill: '#3f6212', stroke: '#1a2e05', symbol: 'rubber' },
  { id: 'cs-dn', name: 'Cao su', detail: 'Ký hiệu vùng trồng cao su, Đồng Nai.', lat: 11.15, lng: 107.15, radius: 8, fill: '#3f6212', stroke: '#1a2e05', symbol: 'rubber' },
  { id: 'cs-tn', name: 'Cao su', detail: 'Ký hiệu vùng trồng cao su, Tây Ninh.', lat: 11.4, lng: 106.2, radius: 8, fill: '#3f6212', stroke: '#1a2e05', symbol: 'rubber' },
];

export const ATLAS_FRUIT: AtlasArea[] = [
  area(
    'an-qua-dbscl',
    'Cây ăn quả đồng bằng sông Cửu Long',
    'Sầu riêng, xoài, bưởi, cam tập trung ở Tiền Giang, Bến Tre, Đồng Tháp, Vĩnh Long.',
    [[10.7, 105.35], [10.65, 106.55], [9.9, 106.45], [10.0, 105.4]],
    '#fde047',
    '#a16207'
  ),
  area(
    'an-qua-bb',
    'Cây ăn quả trung du Bắc Bộ',
    'Vải, nhãn ở Bắc Giang và vùng trung du quanh Hà Nội.',
    [[21.55, 105.95], [21.5, 106.55], [21.1, 106.45], [21.15, 105.9]],
    '#facc15',
    '#a16207'
  ),
];

export const ATLAS_FRUIT_MARKS: AtlasPoint[] = [
  { id: 'fr-mytho', name: 'Cây ăn quả', detail: 'Ký hiệu cây ăn quả, Tiền Giang.', lat: 10.4, lng: 106.15, radius: 8, fill: '#a16207', stroke: '#713f12', symbol: 'fruit' },
  { id: 'fr-bentre', name: 'Cây ăn quả', detail: 'Ký hiệu cây ăn quả, Bến Tre.', lat: 10.15, lng: 106.4, radius: 8, fill: '#a16207', stroke: '#713f12', symbol: 'fruit' },
  { id: 'fr-dt', name: 'Cây ăn quả', detail: 'Ký hiệu cây ăn quả, Đồng Tháp.', lat: 10.45, lng: 105.7, radius: 8, fill: '#a16207', stroke: '#713f12', symbol: 'fruit' },
  { id: 'fr-bg', name: 'Cây ăn quả', detail: 'Ký hiệu vải, nhãn ở Bắc Giang.', lat: 21.32, lng: 106.25, radius: 8, fill: '#a16207', stroke: '#713f12', symbol: 'fruit' },
];

export const ATLAS_FISHERY_ZONES: AtlasArea[] = [
  area(
    'ngu-bac-bo',
    'Ngư trường vịnh Bắc Bộ',
    'Vùng khai thác hải sản ven bờ Quảng Ninh — Hải Phòng, ký hiệu gạch chéo.',
    [[21.45, 107.15], [21.35, 108.15], [20.15, 107.55], [20.35, 106.85]],
    '#bfdbfe',
    '#0369a1'
  ),
  area(
    'ngu-trung-bo',
    'Ngư trường miền Trung',
    'Vùng khai thác hải sản ven bờ miền Trung, ký hiệu gạch chéo.',
    [[16.45, 108.15], [16.2, 109.35], [12.05, 109.85], [11.15, 108.35], [13.6, 109.05]],
    '#bfdbfe',
    '#0369a1'
  ),
  area(
    'ngu-nam-bo',
    'Ngư trường Tây Nam Bộ',
    'Vựa tôm và hải sản Cà Mau — Kiên Giang, ký hiệu gạch chéo.',
    [[9.85, 104.15], [9.95, 105.55], [8.45, 105.45], [8.4, 104.35]],
    '#bfdbfe',
    '#0369a1'
  ),
];

ATLAS_FISHERY_ZONES.forEach((zone) => {
  zone.pattern = 'hatch';
});

export const ATLAS_FISHERIES: AtlasLine[] = [
  {
    id: 'ngu-truong-ven-bo',
    name: 'Ngư trường ven bờ',
    detail: 'Dải khai thác hải sản từ Quảng Ninh qua miền Trung tới Cà Mau và vịnh Thái Lan.',
    color: '#0369a1',
    weight: 2,
    path: [[21.25, 107.55], [20.75, 106.95], [17.4, 106.7], [16.1, 108.35], [12.25, 109.35], [10.9, 108.25], [9.15, 105.2], [9.9, 104.55], [10.4, 104.15]],
  },
];

export const ATLAS_FISHERY_PORTS: AtlasPoint[] = [
  { id: 'hon-gai', name: 'Ngư trường Quảng Ninh', detail: 'Đánh bắt và nuôi biển ở vịnh Bắc Bộ.', lat: 20.95, lng: 107.35, radius: 6, fill: '#38bdf8', stroke: '#0369a1' },
  { id: 'khanh-hoa-fish', name: 'Ngư trường Khánh Hòa', detail: 'Khai thác xa bờ và nuôi tôm, cá biển.', lat: 12.15, lng: 109.3, radius: 6, fill: '#38bdf8', stroke: '#0369a1' },
  { id: 'ca-mau-fish', name: 'Ngư trường Cà Mau — Kiên Giang', detail: 'Vựa tôm và hải sản lớn nhất nước.', lat: 9.3, lng: 104.9, radius: 7, fill: '#0ea5e9', stroke: '#075985' },
];

export function getAtlasDisplayPreset(chapter?: string): {
  basemap: AtlasBasemapId;
  overlays: AtlasOverlayId[];
} {
  const lower = (chapter || '').toLowerCase();
  if (lower.includes('địa hình') || lower.includes('khoáng') || (lower.includes('tự nhiên') && !lower.includes('kinh tế'))) {
    return { basemap: 'terrain', overlays: ['plains', 'plateaus', 'mountains', 'rivers', 'lakes'] };
  }
  if (lower.includes('khí hậu') || lower.includes('thủy')) {
    return { basemap: 'terrain', overlays: ['rivers', 'lakes'] };
  }
  if (lower.includes('thổ nhưỡng') || lower.includes('sinh vật')) {
    return { basemap: 'terrain', overlays: ['plains', 'plateaus', 'mountains'] };
  }
  if (lower.includes('biển') || lower.includes('đảo')) {
    return { basemap: 'admin', overlays: ['fisheries', 'adminCenters'] };
  }
  if (lower.includes('dân cư')) {
    return { basemap: 'admin', overlays: ['population', 'adminCenters'] };
  }
  if (lower.includes('vùng kinh tế') || lower.includes('phân hóa')) {
    return { basemap: 'admin', overlays: ['regions', 'adminCenters'] };
  }
  if (lower.includes('kinh tế') || lower.includes('cơ cấu')) {
    return { basemap: 'admin', overlays: ['coffee', 'rubber', 'fruit', 'fisheries', 'transport', 'regions'] };
  }
  return { basemap: 'admin', overlays: ['regions', 'rivers', 'mountains'] };
}
