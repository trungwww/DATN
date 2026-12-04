export const SAMPLE_SUBJECTS = [
  'Toán',
  'Lí',
  'Hóa',
  'Sinh',
  'Sử',
  'Địa',
  'Văn',
  'Tiếng Anh',
] as const;

export type SampleSubject = (typeof SAMPLE_SUBJECTS)[number];

export const SAMPLE_GRADES = ['Lớp 10', 'Lớp 11', 'Lớp 12'] as const;
export type SampleGrade = (typeof SAMPLE_GRADES)[number];

const SUBJECT_ALIASES: Record<SampleSubject, string[]> = {
  Toán: ['Toán', 'Toan'],
  Lí: ['Lí', 'Lý', 'Vật lí', 'Vật lý', 'Li', 'Ly', 'Vat li', 'Vat ly'],
  Hóa: ['Hóa', 'Hóa học', 'Hoa', 'Hoa hoc'],
  Sinh: ['Sinh', 'Sinh học', 'Sinh hoc'],
  Sử: ['Sử', 'Sử học', 'Lịch sử', 'Su', 'Su hoc', 'Lich su'],
  Địa: ['Địa', 'Địa lí', 'Địa lý', 'Địa học', 'Dia', 'Dia li', 'Dia ly', 'Dia hoc'],
  Văn: ['Văn', 'Ngữ văn', 'Van', 'Ngu van'],
  'Tiếng Anh': ['Tiếng Anh', 'Anh', 'English', 'Tieng Anh'],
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
