import { MiddleSchoolGrade, MiddleSchoolSubject, RawSampleQuestion } from '../types';
import { GDCD_BANK } from './gdcdBank';
import { KHTN_BANK } from './khtnBank';
import { LS_DL_BANK } from './lsdlBank';
import { MIDDLE_ENGLISH_BANK } from './englishBank';
import { MIDDLE_MATH_BANK } from './mathBank';
import { MIDDLE_LITERATURE_BANK } from './literatureBank';
import { MiddleSchoolBank } from './shared';

const MIDDLE_SCHOOL_BANKS: Record<MiddleSchoolSubject, MiddleSchoolBank> = {
  Toán: MIDDLE_MATH_BANK,
  Văn: MIDDLE_LITERATURE_BANK,
  'Tiếng Anh': MIDDLE_ENGLISH_BANK,
  'Khoa học tự nhiên': KHTN_BANK,
  'Lịch sử và Địa lí': LS_DL_BANK,
  GDCD: GDCD_BANK,
};

export function generateMiddleSchoolQuestions(
  subject: MiddleSchoolSubject,
  grade: MiddleSchoolGrade,
  setNumber: number
): RawSampleQuestion[] {
  const sets = MIDDLE_SCHOOL_BANKS[subject][grade];
  const set = sets[setNumber - 1];
  if (!set) {
    throw new Error(`Missing middle-school sample set ${subject} ${grade} #${setNumber}`);
  }
  return set;
}
