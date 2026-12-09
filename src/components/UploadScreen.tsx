import React, { useState, useRef, useEffect } from 'react';
import {
  DifficultyLevel,
  QuestionType,
  QuizStyle,
  SampleDocument,
  QuizSet,
  DocumentChapter,
  KnowledgeUnit,
  DocumentSource,
  CognitiveLevel,
  CognitiveLevelDistribution,
  GuestSessionStatus,
  MAX_DOCUMENT_QUESTION_COUNT,
} from '../types';
import { SAMPLE_DOCUMENTS } from '../data/sampleData';
import { ExamMatrixModal } from './ExamMatrixModal';
import {
  buildExamMatrixFromCognitiveDistribution,
  getCognitiveQuestionCount,
} from '../utils/matrixUtils';
import { extractDocumentApi, processDocumentApi } from '../services/api';
import { AiTextFlow } from './AiTextFlow';
import { GdptFlow } from './GdptFlow';

interface UploadScreenProps {
  onStartGenerate: (config: {
    content: string;
    documentTitle: string;
    numQuestions: number;
    cognitiveDistribution: CognitiveLevelDistribution;
    difficulty: DifficultyLevel;
    questionType: QuestionType;
    quizStyle: QuizStyle;
    scopeChapterTitle?: string;
    strictSourceOnly: boolean;
    subject: string;
    grade: string;
    isPublic: boolean;
  }) => void;
  onSelectRecentQuiz: (quiz: QuizSet) => void;
  onRegisterDocument?: (doc: DocumentSource | SampleDocument) => void;
  onQuizCreated?: (quiz: QuizSet) => void;
  initialTab?: 'upload' | 'text' | 'gdpt';
  isGuest?: boolean;
  guestQuota?: GuestSessionStatus | null;
  onRequestLogin?: () => void;
}

interface UploadedDocumentState {
  id?: string;
  name: string;
  size: string;
  content: string;
  chapters: DocumentChapter[];
  knowledgeUnits: KnowledgeUnit[];
  pageCount?: number;
  fileType?: 'pdf' | 'docx' | 'txt';
}

const COGNITIVE_LEVEL_FIELDS: {
  key: CognitiveLevel;
  label: string;
}[] = [
  { key: 'recognition', label: 'Nhận biết' },
  { key: 'comprehension', label: 'Thông hiểu' },
  { key: 'application', label: 'Vận dụng' },
  { key: 'advancedApplication', label: 'Vận dụng cao' },
];

export const UploadScreen: React.FC<UploadScreenProps> = ({
  onStartGenerate,
  onSelectRecentQuiz,
  onRegisterDocument,
  onQuizCreated,
  initialTab = 'upload',
  isGuest = false,
  guestQuota = null,
  onRequestLogin,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'text' | 'gdpt'>(
    isGuest ? 'upload' : initialTab
  );
  useEffect(() => {
    // Guests may only use the document-upload tab.
    setActiveTab(isGuest ? 'upload' : initialTab);
  }, [initialTab, isGuest]);
  const [uploadedFile, setUploadedFile] = useState<UploadedDocumentState | null>(null);

  const requestGuestLogin = (featureLabel: string) => {
    if (onRequestLogin) {
      onRequestLogin();
      return;
    }
    setExtractionError(
      `Khách vãng lai chỉ được tải tài liệu học tập. Đăng nhập để dùng ${featureLabel}.`
    );
  };

  const openRestrictedTab = (tab: 'text' | 'gdpt') => {
    if (isGuest) {
      requestGuestLogin(tab === 'text' ? 'tính năng yêu cầu AI' : 'ngân hàng câu hỏi');
      return;
    }
    setActiveTab(tab);
    setExtractionError(null);
  };

  const [pastedText, setPastedText] = useState<string>('');
  const [cognitiveDistribution, setCognitiveDistribution] =
    useState<CognitiveLevelDistribution>({
      recognition: 3,
      comprehension: 3,
      application: 2,
      advancedApplication: 2,
    });
  const [questionType, setQuestionType] = useState<QuestionType>('multiple_choice');
  const [quizStyle, setQuizStyle] = useState<QuizStyle>('standard');
  const [scopeChapterId, setScopeChapterId] = useState<string>('all');
  const [strictSourceOnly, setStrictSourceOnly] = useState<boolean>(true);
  const subject = 'Khác';
  const grade = 'Chưa phân loại';
  const sharePublicly = false;
  const [isMatrixModalOpen, setIsMatrixModalOpen] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [extractionSuccess, setExtractionSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToWorkspace = (targetTab?: 'upload' | 'text' | 'gdpt') => {
    if (targetTab) {
      if (isGuest && targetTab !== 'upload') {
        requestGuestLogin(
          targetTab === 'text' ? 'tính năng yêu cầu AI' : 'ngân hàng câu hỏi'
        );
      } else {
        setActiveTab(targetTab);
        setExtractionError(null);
      }
    }
    setTimeout(() => {
      const el = document.getElementById('tao-de-workspace');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  // Check for binary corruption in pasted text
  const isPastedBinary =
    pastedText.startsWith('PK') ||
    pastedText.includes('[Content_Types].xml') ||
    pastedText.includes('word/document.xml');

  const handleUploadFileAsync = async (file: File) => {
    setIsExtracting(true);
    setExtractionError(null);
    setExtractionSuccess(null);

    try {
      // 1. Trích xuất text an toàn qua parser chuyên dụng (mammoth cho DOCX, pdf-parse cho PDF)
      const extraction = await extractDocumentApi(file);

      if (extraction.extractionStatus === 'failed' || !extraction.text.trim()) {
        throw new Error(
          extraction.errorMessage ||
            'Không thể trích xuất văn bản từ tệp này. Nếu là tài liệu scan, vui lòng chuyển qua OCR.'
        );
      }

      // 2. Phân tích cấu trúc tài liệu, chương mục và đơn vị kiến thức
      const processed = await processDocumentApi(
        extraction.text,
        file.name,
        extraction.fileType,
        `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      );

      const newDoc = {
        id: processed.id || `doc-${Date.now()}`,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        content: extraction.text,
        chapters: processed.chapters || [],
        knowledgeUnits: processed.knowledgeUnits || [],
        pageCount: extraction.pageCount || 1,
        fileType: extraction.fileType,
      };

      setUploadedFile(newDoc);
      setScopeChapterId('all');
      setExtractionSuccess(
        `Đã giải mã thành công tệp ${file.name.endsWith('.docx') ? 'Word DOCX' : file.name.endsWith('.pdf') ? 'PDF' : 'TXT'} (${extraction.pageCount} trang, ${extraction.text.length.toLocaleString('vi-VN')} ký tự chuẩn tiếng Việt UTF-8).`
      );

      // Register with Library
      if (onRegisterDocument) {
        onRegisterDocument({
          id: newDoc.id,
          title: file.name.replace(/\.[^/.]+$/, ''),
          fileName: file.name,
          fileType: extraction.fileType,
          fileSize: newDoc.size,
          pageCount: extraction.pageCount,
          status: 'READY',
          rawText: extraction.text,
          chapters: newDoc.chapters,
          chunks: processed.chunks || [],
          knowledgeUnits: newDoc.knowledgeUnits,
        });
      }
    } catch (err: any) {
      console.error('File extraction failed:', err);
      setExtractionError(
        err.message ||
          'Không thể trích xuất văn bản từ tệp. Vui lòng kiểm tra định dạng hoặc thử dán trực tiếp nội dung văn bản.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    handleUploadFileAsync(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    handleUploadFileAsync(file);
  };

  const handleSelectSample = (sample: SampleDocument) => {
    setExtractionError(null);
    setExtractionSuccess(null);
    setScopeChapterId('all');
    setUploadedFile({
      name: sample.fileName,
      size: sample.fileSize,
      content: sample.content,
      chapters: sample.chapters,
      knowledgeUnits: sample.knowledgeUnits,
      pageCount: sample.pageCount,
      fileType: 'pdf',
    });
    setActiveTab('upload');
  };

  const handleStart = () => {
    // Guests may generate from uploaded documents; AI-request / GDPT remain locked.
    if (isGuest && activeTab !== 'upload') {
      requestGuestLogin(
        activeTab === 'text' ? 'tính năng yêu cầu AI' : 'ngân hàng câu hỏi'
      );
      return;
    }
    if (!isQuestionCountValid) return;
    if (activeTab === 'upload' && !uploadedFile) {
      setExtractionError('Vui lòng tải lên tài liệu hoặc chọn một tài liệu mẫu.');
      return;
    }
    if (activeTab === 'text' && isPastedBinary) {
      setExtractionError(
        'Văn bản dán chứa mã nhị phân PK / [Content_Types].xml. Vui lòng không sử dụng mã nhị phân để tạo đề.'
      );
      return;
    }

    const contentToUse =
      activeTab === 'upload'
        ? uploadedFile.content
        : pastedText || SAMPLE_DOCUMENTS[0].content;

    const docName =
      activeTab === 'upload'
        ? uploadedFile.name
        : 'Văn bản đã dán';
    const overallDifficulty =
      cognitiveDistribution.application + cognitiveDistribution.advancedApplication >=
      Math.ceil(numQuestions / 2)
        ? 'hard'
        : cognitiveDistribution.recognition >= Math.ceil(numQuestions * 0.6)
          ? 'easy'
          : 'medium';

    onStartGenerate({
      content: contentToUse,
      documentTitle: docName,
      numQuestions,
      cognitiveDistribution,
      difficulty: overallDifficulty,
      questionType,
      quizStyle,
      scopeChapterTitle:
        scopeChapterId === 'all'
          ? undefined
          : currentChapters.find((chapter) => chapter.id === scopeChapterId)?.title,
      strictSourceOnly,
      subject,
      grade,
      isPublic: sharePublicly,
    });
  };

  const numQuestions = getCognitiveQuestionCount(cognitiveDistribution);
  const isQuestionCountValid =
    numQuestions > 0 && numQuestions <= MAX_DOCUMENT_QUESTION_COUNT;
  const updateCognitiveCount = (level: CognitiveLevel, value: string) => {
    const parsed = Number(value);
    const count = Number.isFinite(parsed)
      ? Math.max(0, Math.min(MAX_DOCUMENT_QUESTION_COUNT, Math.floor(parsed)))
      : 0;
    setCognitiveDistribution((current) => ({ ...current, [level]: count }));
  };

  const currentChapters = React.useMemo(() => {
    const raw = uploadedFile?.chapters || [];
    const seen = new Set<string>();
    const result: DocumentChapter[] = [];
    for (const c of raw) {
      const key = `${c.chapterNumber || ''}-${c.title.trim().toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        result.push(c);
      }
    }
    return result;
  }, [uploadedFile?.chapters]);

  const matrixChapters =
    scopeChapterId === 'all'
      ? currentChapters
      : currentChapters.filter((chapter) => chapter.id === scopeChapterId);
  const currentMatrix = buildExamMatrixFromCognitiveDistribution(
    matrixChapters,
    cognitiveDistribution
  );

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-10 sm:space-y-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-2">
        {/* Left Copy Column */}
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <p className="font-brand text-sm font-bold text-indigo-700 tracking-normal">
            Học tập nhẹ nhàng · Khám phá kiến thức mỗi ngày
          </p>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold text-[#191c1e] tracking-tight leading-[1.14] [text-wrap:balance]">
            Biến tài liệu dài dòng thành{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              những giờ ôn tập đầy hứng khởi
            </span>
          </h1>

          <p className="font-sans text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
            Cùng quizzAi soi rõ từng ý trọng tâm trong giáo trình, sắp xếp câu hỏi mạch lạc và biến mỗi lần tự kiểm tra thành một trải nghiệm nhẹ nhàng, thú vị.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              id="hero-create-quiz-now-btn"
              onClick={() => scrollToWorkspace('upload')}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm sm:text-base shadow-md shadow-indigo-500/20 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:-translate-y-0.5 transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">bolt</span>
              <span>Tạo đề ngay</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToWorkspace('text')}
              className="px-5 py-3.5 rounded-2xl bg-white border border-indigo-100 hover:border-violet-300 hover:text-indigo-700 text-slate-700 font-semibold text-sm sm:text-base shadow-2xs transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] text-violet-600">auto_awesome</span>
              <span>Tạo nhanh theo chủ đề{isGuest ? ' (cần đăng nhập)' : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToWorkspace('gdpt')}
              className="px-5 py-3.5 rounded-2xl bg-white border border-emerald-200 hover:border-emerald-400 hover:text-emerald-800 text-slate-700 font-semibold text-sm sm:text-base shadow-2xs transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] text-emerald-600">menu_book</span>
              <span>Ngân hàng GDPT 2018{isGuest ? ' (cần đăng nhập)' : ''}</span>
            </button>
          </div>

          <p className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>
              {isGuest
                ? 'Khách có thể tải tài liệu và tạo đề từ tài liệu; yêu cầu AI và ngân hàng câu hỏi cần đăng nhập.'
                : 'Đăng nhập để dùng AI, ngân hàng câu hỏi và lưu hồ sơ làm bài.'}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 pt-1">
            <span>Hỗ trợ PDF, DOCX, TXT</span>
            <span aria-hidden="true">·</span>
            <span>Sinh đề theo yêu cầu tiếng Việt</span>
            <span aria-hidden="true">·</span>
            <span>Giải thích đáp án dễ hiểu</span>
          </div>
        </div>

        {/* Simple quiz card illustration */}
        <div className="lg:col-span-6">
          <div
            role="img"
            aria-label="Thẻ câu hỏi trắc nghiệm với các đáp án màu hồng và xanh lá"
            className="relative flex min-h-[280px] sm:min-h-[360px] items-center justify-center overflow-hidden rounded-[32px] bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 sm:p-10"
          >
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-violet-100/70" />
            <div aria-hidden="true" className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-indigo-100/70" />
            <div className="relative w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 shadow-[0_16px_48px_-20px_rgba(20,83,45,0.28)] sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold tracking-wide text-indigo-700">
                  CÂU HỎI 01
                </span>
                <span className="material-symbols-outlined text-[22px] text-indigo-600">
                  auto_stories
                </span>
              </div>
              <p className="mb-5 text-lg font-bold leading-snug text-slate-900">
                Bạn đã sẵn sàng ôn tập chưa?
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </span>
                  <span className="text-sm font-semibold text-slate-700">Bắt đầu ngay thôi!</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-100 px-4 py-3">
                  <span className="h-6 w-6 rounded-full border-2 border-indigo-200" />
                  <span className="text-sm font-medium text-slate-500">Để xem lại sau</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Input Container Card */}
      <section id="tao-de-workspace" className="scroll-mt-24 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-1">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Không gian tạo đề thi của bạn
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Chọn tải tài liệu có sẵn hoặc mô tả chủ đề để AI biên soạn nội dung và tạo đề ngay.
            </p>
          </div>

          {isGuest && guestQuota && guestQuota.actorType === 'guest' && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs font-semibold text-amber-900">
              <span className="material-symbols-outlined text-[17px] text-amber-700">
                {guestQuota.isBlocked ? 'block' : 'hourglass_top'}
              </span>
              <span>
                {guestQuota.isBlocked
                  ? 'Phiên khách đang bị tạm khóa.'
                  : `Chế độ Khách: còn ${guestQuota.remainingToday}/${guestQuota.dailyLimit} lượt tạo đề từ tài liệu hôm nay. AI/ngân hàng câu hỏi cần đăng nhập.`}
              </span>
              {onRequestLogin && (
                <button
                  type="button"
                  onClick={onRequestLogin}
                  className="font-bold text-indigo-700 underline hover:text-violet-700 cursor-pointer"
                >
                  Đăng nhập để mở khóa
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-[28px] border border-slate-200/90 shadow-sm overflow-hidden">
          {/* Card Header with Tabs */}
          <div className="flex flex-wrap border-b border-slate-200/80 bg-slate-50/70 p-2.5 gap-2 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('upload');
                setExtractionError(null);
              }}
              id="tab-upload-file"
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">upload_file</span>
              <span>Tải tài liệu học tập (PDF / DOCX / TXT)</span>
            </button>
            <button
              type="button"
              onClick={() => openRestrictedTab('text')}
              id="tab-ai-prompt"
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'text'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
              title={isGuest ? 'Cần đăng nhập để dùng tính năng AI' : undefined}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isGuest ? 'lock' : 'auto_awesome'}
              </span>
              <span>Tạo đề từ yêu cầu AI</span>
            </button>
            <button
              type="button"
              onClick={() => openRestrictedTab('gdpt')}
              id="tab-gdpt-2018"
              className={`flex-1 sm:flex-none px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'gdpt'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white'
              }`}
              title={isGuest ? 'Cần đăng nhập để dùng ngân hàng câu hỏi' : undefined}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isGuest ? 'lock' : 'menu_book'}
              </span>
              <span>Ngân hàng GDPT 2018</span>
            </button>
          </div>

        {/* Extraction Error Banner */}
        {extractionError && (
          <div className="mx-6 mt-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1">
            <div className="flex items-center gap-2 font-bold">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>Lỗi giải mã hoặc trích xuất tài liệu</span>
            </div>
            <p className="pl-6">{extractionError}</p>
          </div>
        )}

        {/* Extraction Success Banner */}
        {extractionSuccess && (
          <div className="mx-6 mt-6 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">check_circle</span>
            <span>{extractionSuccess}</span>
          </div>
        )}

        {/* Input Content Area */}
        <div className="p-6 sm:p-8 space-y-6">
          {activeTab === 'upload' ? (
            <div className="space-y-4">
              {/* Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !isExtracting && fileInputRef.current?.click()}
                id="file-dropzone"
                className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 relative ${
                  isDragging
                  ? 'border-indigo-600 bg-indigo-50/60 scale-[0.99]'
                    : isExtracting
                    ? 'border-emerald-400 bg-emerald-50/30 cursor-wait'
                    : uploadedFile
                    ? 'border-emerald-400 bg-emerald-50/20 hover:border-emerald-600'
                    : 'border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/30'
                } focus-within:ring-2 focus-within:ring-indigo-500/30`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt,.doc"
                  className="hidden"
                  id="hidden-file-input"
                  disabled={isExtracting}
                />

                {isExtracting ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[32px] animate-spin">
                        refresh
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-slate-900">
                        Đang giải mã và trích xuất nội dung...
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Sử dụng parser DOCX (mammoth) / PDF (pdf-parse) để bảo đảm 100% chuẩn tiếng Việt Unicode có dấu, không dính chuỗi nhị phân.
                      </p>
                    </div>
                  </div>
                ) : uploadedFile ? (
                  <div className="flex flex-col items-center gap-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                      <span className="material-symbols-outlined text-[28px]">description</span>
                    </div>
                    <div>
                      <div className="flex items-center justify-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                          {uploadedFile.fileType || 'PDF'}
                        </span>
                        <h4 className="font-bold text-base text-slate-900">{uploadedFile.name}</h4>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Dung lượng: {uploadedFile.size} • {uploadedFile.pageCount || 1} trang • Đã nhận diện{' '}
                        {uploadedFile.chapters.length} chương & {uploadedFile.knowledgeUnits.length} đơn vị kiến thức
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="mt-1 px-3 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50 rounded-lg transition-colors inline-flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">sync</span>
                      Chọn tài liệu khác từ máy tính
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setUploadedFile(null);
                        setScopeChapterId('all');
                        setExtractionError(null);
                        setExtractionSuccess(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors inline-flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                      Xóa file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
                      <span className="material-symbols-outlined text-[28px]">cloud_upload</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm sm:text-base text-slate-900">
                        Kéo thả hoặc chọn tài liệu PDF, DOCX, TXT
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Hỗ trợ giáo trình, slide bài giảng, đề cương ôn tập (Tự động giải mã nhị phân DOCX & PDF)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
                    >
                      Chọn tài liệu từ máy tính
                    </button>
                  </div>
                )}
              </div>

              {/* Sample Documents Quick Click */}
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-indigo-600">school</span>
                  Tài liệu mẫu sẵn có để trải nghiệm nhanh:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {SAMPLE_DOCUMENTS.map((sample) => (
                    <div
                      key={sample.id}
                      onClick={() => handleSelectSample(sample)}
                      id={`sample-doc-${sample.id}`}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                        uploadedFile?.name === sample.fileName
                          ? 'border-indigo-500 bg-indigo-50/60 shadow-xs ring-1 ring-indigo-500/30'
                          : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 mb-1.5">
                        <span>{sample.category}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-400 font-normal tabular-nums">{sample.fileSize}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                        {sample.fileName}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                        {sample.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'text' ? (
            <AiTextFlow
              onQuizCreated={(quiz) => {
                if (onQuizCreated) {
                  onQuizCreated({
                    ...quiz,
                    subject,
                    grade,
                    isPublic: sharePublicly,
                  });
                } else {
                  onSelectRecentQuiz({
                    ...quiz,
                    subject,
                    grade,
                    isPublic: sharePublicly,
                  });
                }
              }}
            />
          ) : (
            <GdptFlow
              onQuizCreated={(quiz) => {
                if (onQuizCreated) {
                  onQuizCreated(quiz);
                } else {
                  onSelectRecentQuiz(quiz);
                }
              }}
            />
          )}

          {activeTab === 'upload' && (
            <>
              {/* Structure Detection & Knowledge Unit Pre-Analysis */}
              {uploadedFile && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-indigo-600">account_tree</span>
                      Cấu trúc chương mục & Đơn vị kiến thức phát hiện trong tài liệu:
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsMatrixModalOpen(true)}
                      className="text-xs text-indigo-700 font-bold hover:underline flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">grid_view</span>
                      Xem ma trận đặc tả đề thi
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {currentChapters.length > 0 ? (
                      currentChapters.map((chap, idx) => (
                        <div
                          key={`${chap.id || 'chap'}-${idx}`}
                          className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-indigo-700 text-[11px]">
                              Chương {idx + 1}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Trang {chap.pageStart} - {chap.pageEnd}
                            </span>
                          </div>
                          <h5 className="font-bold text-slate-900 text-xs line-clamp-1">
                            {chap.title}
                          </h5>
                          <div className="space-y-0.5 pt-1 border-t border-slate-100 text-[11px] text-slate-600">
                            {chap.sections.map((sec, sIdx) => (
                              <div
                                key={`${sec.id || 'sec'}-${sIdx}`}
                                className="truncate flex items-center gap-1"
                              >
                                <span className="text-slate-400">•</span>
                                <span>{sec.sectionNumber} {sec.title}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500">
                        Chưa phát hiện được cấu trúc chương mục trong tài liệu.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Generator Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {/* Cognitive level distribution */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                    <span>Số câu theo mức độ nhận thức</span>
                    <span className="text-indigo-700 font-extrabold">
                      Tổng: {numQuestions} câu
                    </span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {COGNITIVE_LEVEL_FIELDS.map(({ key, label }) => (
                      <label key={key} className="space-y-1 text-[11px] font-semibold text-slate-600">
                        <span>{label}</span>
                        <input
                          type="number"
                          min={0}
                          max={MAX_DOCUMENT_QUESTION_COUNT}
                          step={1}
                          value={cognitiveDistribution[key]}
                          onChange={(event) => updateCognitiveCount(key, event.target.value)}
                          aria-label={`Số câu ${label}`}
                          className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                        />
                      </label>
                    ))}
                  </div>
                  {!isQuestionCountValid && (
                    <p role="status" className="text-[11px] text-amber-700">
                      {numQuestions === 0
                        ? 'Hãy chọn ít nhất 1 câu hỏi.'
                        : `Tổng số câu không được vượt quá ${MAX_DOCUMENT_QUESTION_COUNT}.`}
                    </p>
                  )}
                </div>

                {/* Scope / Chapters */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Phạm vi kiến thức
                  </label>
                  <select
                    value={scopeChapterId}
                    onChange={(e) => setScopeChapterId(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                  >
                    <option value="all">Toàn bộ tài liệu (Theo ma trận)</option>
                    {currentChapters.map((chap, idx) => (
                      <option key={`${chap.id || 'chap'}-${idx}`} value={chap.id}>
                        Chỉ {chap.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Strict Source Guarantee */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Chế độ kiểm định nguồn
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-emerald-50/70 border border-emerald-200 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={strictSourceOnly}
                      onChange={(e) => setStrictSourceOnly(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-[11px] font-bold text-emerald-900 leading-tight">
                      Chống bịa đặt (Chỉ sinh từ nguồn tài liệu gốc)
                    </span>
                  </label>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px] text-indigo-600">lock_reset</span>
                  <span>100% câu hỏi được lập từ ma trận và trích xuất nguồn đối soát</span>
                </div>

                <button
                  onClick={handleStart}
                  disabled={
                    isExtracting ||
                    !isQuestionCountValid ||
                    (activeTab === 'upload' && !uploadedFile)
                  }
                  id="btn-start-generating"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md shadow-indigo-500/20 hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                  <span>Bắt đầu AI phân tích & Tạo đề thi</span>
                </button>
              </div>
            </>
          )}
        </div>
        </div>
      </section>

      {/* Matrix Modal */}
      <ExamMatrixModal
        isOpen={isMatrixModalOpen}
        onClose={() => setIsMatrixModalOpen(false)}
        matrix={currentMatrix}
        totalQuestions={numQuestions}
      />
    </div>
  );
};
