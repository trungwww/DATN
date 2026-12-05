import assert from 'node:assert/strict';
import test from 'node:test';
import { ExamPaperConfig, QuizSet } from '../src/types';
import { generatePaperExamHTML } from './exportService';

test('exports the existing exam sections and only sanitized question diagrams', () => {
  const quizSet: QuizSet = {
    id: 'quiz-1',
    title: 'Toán hình',
    documentName: 'Tài liệu',
    createdAt: '2026-01-01',
    totalQuestions: 1,
    recommendedMinutes: 60,
    difficulty: 'easy',
    questionType: 'multiple_choice',
    quizStyle: 'standard',
    questions: [
      {
        id: 'question-1',
        questionNumber: 1,
        questionText: 'Tính độ dài cạnh AB.',
        options: [
          { key: 'A', text: '1' },
          { key: 'B', text: '2' },
          { key: 'C', text: '3' },
          { key: 'D', text: '4' },
        ],
        correctAnswer: 'B',
        explanation: 'Áp dụng định lý Pythagore.',
        difficulty: 'easy',
        topic: 'Hình học',
        source: {
          documentId: 'document-1',
          documentName: 'Tài liệu',
          chapter: 'Chương 1',
          section: 'Mục 1.1',
          page: 1,
          sourceChunkId: 'chunk-1',
          sourceText: 'Căn cứ trong tài liệu.',
          knowledgeUnit: 'Định lý Pythagore',
          generationReason: 'Kiểm tra khả năng vận dụng.',
        },
        validation: {
          isValid: true,
          status: 'VALID',
          checks: {
            hasFourOptions: true,
            hasSingleCorrect: true,
            answerInSource: true,
            explanationMatchesSource: true,
            hasSourceMapping: true,
            hasReason: true,
            noDuplicateOptions: true,
          },
        },
        diagramSvg:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280"><script>alert(1)</script><line x1="40" y1="40" x2="100" y2="100"/><text x="100" y="100">A</text></svg>',
      },
    ],
  };
  const config: ExamPaperConfig = {
    schoolName: 'Trường',
    facultyName: 'Khoa',
    subjectName: 'Toán hình',
    examName: 'Đề kiểm tra',
    examCode: '001',
    durationMinutes: 60,
    candidateNamePlaceholder: 'Họ và tên',
    candidateIdPlaceholder: 'Mã số',
    exportMode: 'full_with_source',
    fontSize: 'md',
    columns: 1,
  };

  const html = generatePaperExamHTML(quizSet, config);

  assert.match(html, /<div class="question-item"/);
  assert.match(html, /class="question-diagram"/);
  assert.match(html, /<svg[^>]*viewBox="0 0 420 280"/);
  assert.match(html, /BẢNG ĐÁP ÁN TRẮC NGHIỆM/);
  assert.match(html, /ĐÁP ÁN VÀ LỜI GIẢI CHI TIẾT/);
  assert.match(html, /BẢNG NGUỒN CÂU HỎI & CĂN CỨ SƯ PHẠM/);
  assert.match(html, /class="page-break"/);
  assert.doesNotMatch(html, /<script/i);
});
