import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAllSampleQuizzes } from './seedSampleQuizzes';
import {
  getSampleSetLayout,
  HIGH_SCHOOL_GRADES,
  HIGH_SCHOOL_SUBJECTS,
  MIDDLE_SCHOOL_GRADES,
  MIDDLE_SCHOOL_SUBJECTS,
  SAMPLE_LEVELS,
  SampleGrade,
} from './samples/types';
import {
  getSampleGradeAliases,
  getSampleSubjectAliases,
  getSubjectsForGrade,
  isSubjectAvailableForGrade,
  normalizeSampleGrade,
  normalizeSampleSubject,
} from '../src/utils/sampleQuizCatalog';

test('catalog filters normalize subject and grade aliases to seeded values', () => {
  assert.equal(normalizeSampleSubject('Vật lý'), 'Lí');
  assert.equal(normalizeSampleSubject('LÝ'), 'Lí');
  assert.equal(normalizeSampleSubject('Ngữ văn'), 'Văn');
  assert.equal(normalizeSampleSubject('Anh'), 'Tiếng Anh');
  assert.equal(normalizeSampleSubject('KHTN'), 'Khoa học tự nhiên');
  assert.equal(normalizeSampleSubject('Giáo dục công dân'), 'GDCD');
  assert.equal(normalizeSampleGrade('10'), 'Lớp 10');
  assert.equal(normalizeSampleGrade('LOP 12'), 'Lớp 12');
  assert.equal(normalizeSampleGrade('lop 7'), 'Lớp 7');
  assert.ok(getSampleSubjectAliases('Vật lí').includes('Lí'));
  assert.ok(getSampleGradeAliases('Lớp 11').includes('11'));
});

test('subjects depend on the selected level', () => {
  assert.deepEqual(SAMPLE_LEVELS.map((level) => level.id), ['cap-3', 'cap-2']);
  assert.deepEqual([...getSubjectsForGrade('Lớp 11')], [...HIGH_SCHOOL_SUBJECTS]);
  assert.deepEqual([...getSubjectsForGrade('Lớp 8')], [...MIDDLE_SCHOOL_SUBJECTS]);
  assert.equal(isSubjectAvailableForGrade('Khoa học tự nhiên', 'Lớp 10'), false);
  assert.equal(isSubjectAvailableForGrade('Lí', 'Lớp 9'), false);
  assert.equal(isSubjectAvailableForGrade('KHTN', 'Lớp 6'), true);
  assert.deepEqual([...getSubjectsForGrade('Lớp 5')], []);
});

test('buildAllSampleQuizzes generates valid quizzes for every level', () => {
  const quizzes = buildAllSampleQuizzes();
  const expected =
    HIGH_SCHOOL_SUBJECTS.length * HIGH_SCHOOL_GRADES.length * 5 +
    MIDDLE_SCHOOL_SUBJECTS.length * MIDDLE_SCHOOL_GRADES.length * 3;
  assert.equal(quizzes.length, expected);

  const ids = new Set<string>();
  for (const quiz of quizzes) {
    assert.equal(ids.has(quiz.id), false, `Duplicate quiz id: ${quiz.id}`);
    ids.add(quiz.id);

    const layout = getSampleSetLayout(quiz.grade as SampleGrade);
    const total = layout.comprehension + layout.application + layout.advancedApplication;
    assert.equal(quiz.isSample, true);
    assert.equal(quiz.isPublic, true);
    assert.equal(quiz.questions.length, total, `${quiz.id} must have ${total} questions`);
    assert.equal(quiz.totalQuestions, total);

    const count = (level: string) => quiz.questions.filter((q) => q.cognitiveLevel === level).length;
    assert.equal(count('comprehension'), layout.comprehension, `${quiz.id} comprehension count`);
    assert.equal(count('application'), layout.application, `${quiz.id} application count`);
    assert.equal(count('advancedApplication'), layout.advancedApplication, `${quiz.id} advanced count`);

    const questionTexts = new Set<string>();
    for (const q of quiz.questions) {
      assert.equal(q.options.length, 4);
      const optionTexts = new Set(q.options.map((o) => o.text));
      assert.equal(optionTexts.size, 4, `${quiz.id} Q${q.questionNumber} has duplicate options`);
      assert.ok(['A', 'B', 'C', 'D'].includes(q.correctAnswer));
      assert.ok(q.explanation.trim().length > 0);
      for (const option of q.options) {
        if (option.key === q.correctAnswer) {
          assert.equal(option.rationale, undefined, `${quiz.id} Q${q.questionNumber} correct option has a rationale`);
        } else {
          assert.ok(
            (option.rationale || '').trim().length > 0,
            `${quiz.id} Q${q.questionNumber} option ${option.key} lacks a wrong-answer rationale`
          );
        }
      }
      assert.equal(
        questionTexts.has(q.questionText),
        false,
        `${quiz.id} has duplicate question text: ${q.questionText}`
      );
      questionTexts.add(q.questionText);
    }
  }

  for (const level of SAMPLE_LEVELS) {
    for (const grade of level.grades) {
      const gradeQuizzes = quizzes.filter((quiz) => quiz.grade === grade);
      const subjects = new Set(gradeQuizzes.map((quiz) => quiz.subject));
      assert.deepEqual([...subjects].sort(), [...level.subjects].sort(), `${grade} subjects`);
      for (const subject of level.subjects) {
        const pair = gradeQuizzes.filter((quiz) => quiz.subject === subject);
        assert.equal(pair.length, getSampleSetLayout(grade).setsPerPair, `${subject} ${grade} set count`);
      }
    }
  }

  const primeQuestion = quizzes
    .find((quiz) => quiz.id === 'sample-toan-6-01')
    ?.questions.find((q) => q.questionText === 'Số nào sau đây là số nguyên tố?');
  assert.ok(primeQuestion, 'sample-toan-6-01 must contain the prime-number example');
  const optionOne = primeQuestion.options.find((option) => option.text === '1');
  assert.match(optionOne?.rationale || '', /không phải số nguyên tố/);

  for (const grade of MIDDLE_SCHOOL_GRADES) {
    const texts = quizzes
      .filter((quiz) => quiz.grade === grade)
      .flatMap((quiz) => quiz.questions.map((q) => `${quiz.subject}|${q.questionText}`));
    assert.equal(new Set(texts).size, texts.length, `${grade} has repeated questions across sets`);
  }
});
