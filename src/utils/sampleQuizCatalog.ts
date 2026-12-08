export const HIGH_SCHOOL_SUBJECTS = [
  'Toán',
  'Lí',
  'Hóa',
  'Sinh',
  'Sử',
  'Địa',
  'Văn',
  'Tiếng Anh',
] as const;

export const MIDDLE_SCHOOL_SUBJECTS = [
  'Toán',
  'Văn',
  'Tiếng Anh',
  'Khoa học tự nhiên',
  'Lịch sử và Địa lí',
  'GDCD',
] as const;

export type HighSchoolSubject = (typeof HIGH_SCHOOL_SUBJECTS)[number];
export type MiddleSchoolSubject = (typeof MIDDLE_SCHOOL_SUBJECTS)[number];
export type SampleSubject = HighSchoolSubject | MiddleSchoolSubject;

export const SAMPLE_SUBJECTS: readonly SampleSubject[] = [
  ...new Set<SampleSubject>([...HIGH_SCHOOL_SUBJECTS, ...MIDDLE_SCHOOL_SUBJECTS]),
];

export const HIGH_SCHOOL_GRADES = ['Lớp 10', 'Lớp 11', 'Lớp 12'] as const;
export const MIDDLE_SCHOOL_GRADES = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'] as const;

export type HighSchoolGrade = (typeof HIGH_SCHOOL_GRADES)[number];
export type MiddleSchoolGrade = (typeof MIDDLE_SCHOOL_GRADES)[number];
export type SampleGrade = HighSchoolGrade | MiddleSchoolGrade;

export interface SampleLevel {
  id: string;
  label: string;
  grades: readonly SampleGrade[];
  subjects: readonly SampleSubject[];
}

export const SAMPLE_LEVELS: readonly SampleLevel[] = [
  { id: 'cap-3', label: 'Cấp 3 (THPT)', grades: HIGH_SCHOOL_GRADES, subjects: HIGH_SCHOOL_SUBJECTS },
  { id: 'cap-2', label: 'Cấp 2 (THCS)', grades: MIDDLE_SCHOOL_GRADES, subjects: MIDDLE_SCHOOL_SUBJECTS },
];

export const SAMPLE_GRADES: readonly SampleGrade[] = SAMPLE_LEVELS.flatMap((level) => level.grades);

const SUBJECT_ALIASES: Record<SampleSubject, string[]> = {
  Toán: ['Toán', 'Toan'],
  Lí: ['Lí', 'Lý', 'Vật lí', 'Vật lý', 'Li', 'Ly', 'Vat li', 'Vat ly'],
  Hóa: ['Hóa', 'Hóa học', 'Hoa', 'Hoa hoc'],
  Sinh: ['Sinh', 'Sinh học', 'Sinh hoc'],
  Sử: ['Sử', 'Sử học', 'Lịch sử', 'Su', 'Su hoc', 'Lich su'],
  Địa: ['Địa', 'Địa lí', 'Địa lý', 'Địa học', 'Dia', 'Dia li', 'Dia ly', 'Dia hoc'],
  Văn: ['Văn', 'Ngữ văn', 'Van', 'Ngu van'],
  'Tiếng Anh': ['Tiếng Anh', 'Anh', 'English', 'Tieng Anh'],
  'Khoa học tự nhiên': ['Khoa học tự nhiên', 'KHTN', 'Khoa hoc tu nhien'],
  'Lịch sử và Địa lí': ['Lịch sử và Địa lí', 'Lịch sử và Địa lý', 'Lịch sử - Địa lí', 'LS&ĐL', 'Lich su va Dia li'],
  GDCD: ['GDCD', 'Giáo dục công dân', 'Giao duc cong dan'],
};

function normalizeCatalogText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/giu, 'd')
    .toLocaleLowerCase('vi')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/gu, ' ');
}

export function normalizeSampleSubject(value: string): string {
  const normalized = normalizeCatalogText(value);
  return (
    SAMPLE_SUBJECTS.find((subject) =>
      SUBJECT_ALIASES[subject].some((alias) => normalizeCatalogText(alias) === normalized)
    ) || value.trim()
  );
}

export function getSampleSubjectAliases(value: string): string[] {
  const canonical = normalizeSampleSubject(value) as SampleSubject;
  return SUBJECT_ALIASES[canonical] || [value.trim()];
}

const GRADE_ALIASES: Record<SampleGrade, string[]> = {
  'Lớp 6': ['Lớp 6', 'Lop 6', '6', 'Grade 6'],
  'Lớp 7': ['Lớp 7', 'Lop 7', '7', 'Grade 7'],
  'Lớp 8': ['Lớp 8', 'Lop 8', '8', 'Grade 8'],
  'Lớp 9': ['Lớp 9', 'Lop 9', '9', 'Grade 9'],
  'Lớp 10': ['Lớp 10', 'Lop 10', '10', 'Grade 10'],
  'Lớp 11': ['Lớp 11', 'Lop 11', '11', 'Grade 11'],
  'Lớp 12': ['Lớp 12', 'Lop 12', '12', 'Grade 12'],
};

export function normalizeSampleGrade(value: string): string {
  const normalized = normalizeCatalogText(value);
  return (
    SAMPLE_GRADES.find((grade) =>
      GRADE_ALIASES[grade].some((alias) => normalizeCatalogText(alias) === normalized)
    ) || value.trim()
  );
}

export function getSampleGradeAliases(value: string): string[] {
  const canonical = normalizeSampleGrade(value) as SampleGrade;
  return GRADE_ALIASES[canonical] || [value.trim()];
}

export function getSampleLevelForGrade(grade: string): SampleLevel | undefined {
  const canonical = normalizeSampleGrade(grade);
  return SAMPLE_LEVELS.find((level) => (level.grades as readonly string[]).includes(canonical));
}

export function getSubjectsForGrade(grade: string): readonly SampleSubject[] {
  return getSampleLevelForGrade(grade)?.subjects ?? [];
}

export function isSubjectAvailableForGrade(subject: string, grade: string): boolean {
  const canonical = normalizeSampleSubject(subject);
  return (getSubjectsForGrade(grade) as readonly string[]).includes(canonical);
}
