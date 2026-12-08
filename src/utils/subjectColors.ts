import { CognitiveLevel, DifficultyLevel } from '../types';

const SUBJECT_PALETTES = [
  {
    match: /\btoan\b/,
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    accent: 'bg-blue-500',
  },
  {
    match: /vat\s*(?:li|ly)|physics|\bli\b/,
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    accent: 'bg-purple-500',
  },
  {
    match: /\bhoa(?:\s*hoc)?\b|chemistry/,
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accent: 'bg-emerald-500',
  },
  {
    match: /\bsinh(?:\s*hoc)?\b|biology/,
    badge: 'bg-green-50 text-green-700 border-green-200',
    accent: 'bg-green-500',
  },
  {
    match: /khoa\s*hoc\s*tu\s*nhien|\bkhtn\b/,
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    accent: 'bg-teal-500',
  },
  {
    match: /\btin(?:\s*hoc)?\b|cong nghe thong tin|mang may tinh|computer science|informatics|python/,
    badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    accent: 'bg-cyan-500',
  },
  {
    match: /ngu\s*van|van\s*hoc|literature/,
    badge: 'bg-orange-50 text-orange-700 border-orange-200',
    accent: 'bg-orange-500',
  },
  {
    match: /lich\s*su|^su$|history/,
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    accent: 'bg-amber-500',
  },
  {
    match: /\bdia(?:\s*ly)?\b|geography/,
    badge: 'bg-pink-50 text-pink-700 border-pink-200',
    accent: 'bg-pink-500',
  },
  {
    match: /gdcd|giao\s*duc\s*cong\s*dan|civics/,
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    accent: 'bg-rose-500',
  },
  {
    match: /tieng\s*anh|english|^anh$/,
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accent: 'bg-indigo-500',
  },
] as const;

const normalizeSubject = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/gu, 'd')
    .toLowerCase()
    .trim();

const findPalette = (subject: string) => {
  const normalized = normalizeSubject(subject);
  return SUBJECT_PALETTES.find(({ match }) => match.test(normalized));
};

export function getSubjectBadgeClasses(subject: string): string {
  return (
    findPalette(subject)?.badge ??
    'bg-slate-100 text-slate-700 border-slate-200'
  );
}

export function getSubjectAccentClass(subject: string): string {
  return findPalette(subject)?.accent ?? 'bg-slate-400';
}

export function getDifficultyBadgeClasses(
  difficulty: DifficultyLevel | CognitiveLevel
): string {
  switch (difficulty) {
    case 'easy':
    case 'recognition':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'medium':
    case 'comprehension':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'hard':
    case 'application':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'advancedApplication':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getDifficultyLabel(
  difficulty: DifficultyLevel | CognitiveLevel
): string {
  switch (difficulty) {
    case 'easy':
    case 'recognition':
      return 'Dễ (Nhận biết)';
    case 'medium':
    case 'comprehension':
      return 'Trung bình (Thông hiểu)';
    case 'hard':
    case 'application':
      return 'Khó (Vận dụng)';
    case 'advancedApplication':
      return 'Vận dụng cao';
    default:
      return 'Tổng hợp';
  }
}
