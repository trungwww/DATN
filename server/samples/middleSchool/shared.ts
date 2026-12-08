import { MiddleSchoolGrade, RawSampleQuestion } from '../types';

export type MiddleSchoolSet = RawSampleQuestion[];

export type MiddleSchoolBank = Record<
  MiddleSchoolGrade,
  [MiddleSchoolSet, MiddleSchoolSet, MiddleSchoolSet]
>;

export const mq = (
  questionText: string,
  correctOption: string,
  distractors: [string, string, string],
  explanation: string,
  topic: string,
  cognitiveLevel: RawSampleQuestion['cognitiveLevel'],
  distractorRationales?: [string, string, string]
): RawSampleQuestion => ({
  questionText,
  correctOption,
  distractors,
  ...(distractorRationales ? { distractorRationales } : {}),
  explanation,
  topic,
  cognitiveLevel,
});
