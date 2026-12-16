export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'all';
export type QuestionType = 'multiple_choice' | 'true_false' | 'fill_blank';
export type QuizStyle = 'standard' | 'review' | 'deep_dive';

export interface QuizOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
  // Why this option is wrong; only set on incorrect options and travels with the option when shuffled.
  rationale?: string;
}

// 25. DATABASE DESIGN & 8. SOURCE INDEX
export interface DocumentSection {
  id: string;
  chapterId: string;
  sectionNumber: string; // e.g. "3.2"
  title: string; // e.g. "Cú pháp lệnh SELECT"
  page: number; // e.g. 42
  summary?: string;
}

export interface DocumentChapter {
  id: string;
  chapterNumber: number;
  title: string; // e.g. "Chương 3 – Ngôn ngữ truy vấn SQL"
  pageStart: number;
  pageEnd: number;
  sections: DocumentSection[];
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  chapterId: string;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  pageNumber: number;
  content: string;
  startPosition?: number;
  endPosition?: number;
}

// 7. KNOWLEDGE UNIT EXTRACTION
export interface KnowledgeUnit {
  id: string;
  documentId: string;
  chapter: string;
  section: string;
  name: string; // e.g. "SELECT statement", "Mô hình OSI", "Tính thoái hóa mã di truyền"
  type: 'concept' | 'definition' | 'principle' | 'process' | 'formula' | 'rule' | 'comparison';
  description: string;
  importance: 'core' | 'important' | 'supplementary';
  sourceChunkId: string;
  sourceText: string;
  pageNumber: number;
}

export type QuizOriginType = 'DOCUMENT' | 'AI_TEXT';
export type KnowledgeOriginType = 'WEB' | 'AI_GENERATED';

export interface DifficultyDistribution {
  easy: number;
  medium: number;
  hard: number;
}

export type CognitiveLevel =
  | 'recognition'
  | 'comprehension'
  | 'application'
  | 'advancedApplication';

export interface CognitiveLevelDistribution {
  recognition: number;
  comprehension: number;
  application: number;
  advancedApplication: number;
}

export const MAX_DOCUMENT_QUESTION_COUNT = 50;

export interface ParsedQuizRequest {
  id: string;
  quizTitle: string;
  rawPrompt: string;
  topic: string;
  subject: string;
  audience: string;
  questionCount: number;
  requireAllDiagrams?: boolean;
  difficultyMode: DifficultyLevel;
  difficulty: DifficultyDistribution;
  knowledgeAreas: string[];
  focusChapters: string[];
  language: string;
  optionsCount: 4;
  includeExplanation: boolean;
  needsWebResearch: boolean;
  createdAt: string;
}

export interface WebResearchSource {
  id: string;
  title: string;
  url: string;
  domain: string;
  fetchedContent: string;
  usedExcerpts: string[];
  retrievedAt: string;
  reliabilityTier: 'official_docs' | 'academic' | 'educational' | 'technical' | 'general';
  fetchMethod: 'direct_fetch';
}

export interface KnowledgeConceptItem {
  name: string;
  definition: string;
}

export interface KnowledgeSectionItem {
  id: string;
  sectionNumber: string;
  title: string;
  concepts: KnowledgeConceptItem[];
  explanation: string;
  example?: string;
  keyPoints: string[];
  sourceRefIds?: string[];
}

export interface KnowledgeChapterItem {
  id: string;
  chapterNumber: number;
  title: string;
  summary: string;
  sections: KnowledgeSectionItem[];
}

export interface KnowledgePackage {
  id: string;
  requestId: string;
  request: ParsedQuizRequest;
  topic: string;
  contentOrigin: KnowledgeOriginType;
  originNotice: string;
  freshnessWarning?: string;
  chapters: KnowledgeChapterItem[];
  webSources: WebResearchSource[];
  compiledMarkdown: string;
  documentSource: DocumentSource;
  createdAt: string;
  updatedAt: string;
  status: 'BUILT' | 'CONFIRMED' | 'NEEDS_REVIEW';
  reviewIssues?: string[];
}

export interface PipelineStepEvent {
  step: string;
  status: 'running' | 'completed' | 'warning' | 'error';
  message: string;
  detail?: string;
  timestamp: string;
}

// 9. QUESTION-TO-SOURCE MAPPING & 10. GENERATION REASON
export interface QuestionSource {
  documentId: string;
  documentName: string;
  chapter: string; // e.g. "Chương 3 – SQL"
  section: string; // e.g. "3.2 – SELECT"
  page: number; // e.g. 42
  sourceChunkId: string;
  sourceText: string; // Exact passage from original document
  knowledgeUnit: string; // e.g. "SELECT statement"
  generationReason: string; // Specific pedagogical reason grounded in the chapter/section
  contentOrigin?: KnowledgeOriginType;
  webSourceTitle?: string;
  webSourceUrl?: string;
  retrievedAt?: string;
}

// 15. QUESTION VALIDATOR
export interface QuestionValidation {
  isValid: boolean;
  status: 'VALID' | 'NEEDS_REVIEW' | 'EDITED' | 'REPORTED';
  checks: {
    hasFourOptions: boolean;
    hasSingleCorrect: boolean;
    answerInSource: boolean;
    explanationMatchesSource: boolean;
    hasSourceMapping: boolean;
    hasReason: boolean;
    noDuplicateOptions: boolean;
  };
  issues?: string[];
}

// 19. & 20. IMAGE GENERATION PIPELINE
export interface QuestionIllustration {
  needsImage: boolean;
  imagePrompt?: string;
  tikzCode?: string;
  diagramSvg?: string | null;
  imageUrl?: string;
  imageType?: 'diagram' | 'chart' | 'schema' | 'flowchart' | 'table';
  caption?: string;
}

export interface Question {
  id: string;
  questionNumber: number;
  questionText: string;
  options: QuizOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  cognitiveLevel?: CognitiveLevel;
  topic: string;
  source: QuestionSource; // Mandatory source mapping
  validation: QuestionValidation;
  sourceQuote?: string;
  tikz_code?: string | null;
  diagramSvg?: string | null;
  illustration?: QuestionIllustration;
  /** Cần hiển thị Atlat Địa lí Việt Nam dưới đề (GDPT Địa lí). */
  needsAtlas?: boolean;
  /** Điểm đánh dấu trên bản đồ tương tác (WGS84). */
  atlasMarkers?: Array<{ lat: number; lng: number; label?: string }>;
  userReport?: {
    reason: string;
    reportedAt: string;
  };
}

// 12. MA TRẬN ĐỀ (QUESTION BLUEPRINT)
export interface ChapterDistribution {
  chapterId: string;
  chapterTitle: string;
  easy: number;
  medium: number;
  hard: number;
  total: number;
}

export interface ExamMatrix {
  chapterDistributions: ChapterDistribution[];
  totalEasy: number;
  totalMedium: number;
  totalHard: number;
  grandTotal: number;
}

export interface DocumentSource {
  id: string;
  title: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'txt';
  fileSize: string;
  pageCount: number;
  status: 'UPLOADED' | 'PROCESSING' | 'READY' | 'FAILED';
  rawText: string;
  chapters: DocumentChapter[];
  chunks: DocumentChunk[];
  knowledgeUnits: KnowledgeUnit[];
}

export interface QuizSet {
  id: string;
  title: string;
  subject?: string;
  grade?: string;
  isPublic?: boolean;
  isSample?: boolean;
  attemptCount?: number;
  documentId?: string;
  documentName: string;
  documentExcerpt?: string;
  createdAt: string;
  totalQuestions: number;
  generationWarning?: string;
  recommendedMinutes: number;
  difficulty: DifficultyLevel;
  questionType: QuestionType;
  quizStyle: QuizStyle;
  matrix?: ExamMatrix;
  chapters?: DocumentChapter[];
  knowledgeUnits?: KnowledgeUnit[];
  questions: Question[];
  rawDocumentText?: string;
  originType?: QuizOriginType;
  aiRequest?: ParsedQuizRequest;
  knowledgePackageId?: string;
  contentOrigin?: KnowledgeOriginType;
  originNotice?: string;
  freshnessWarning?: string;
  webSources?: WebResearchSource[];
  compiledKnowledgeText?: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  completedAt: string;
  timeSpentSeconds: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flaggedQuestions: string[];
  score: number; // 0 - 10 scale
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  totalQuestions: number;
  categoryBreakdown: {
    category: string;
    correct: number;
    total: number;
    accuracy: number;
  }[];
  difficultyBreakdown: {
    difficulty: 'easy' | 'medium' | 'hard';
    label: string;
    correct: number;
    total: number;
  }[];
  // 30. FLOW HỌC LẠI KIẾN THỨC
  missedKnowledgeUnits?: {
    questionId: string;
    questionNumber: number;
    knowledgeUnit: string;
    chapter: string;
    section: string;
    page: number;
    sourceText: string;
    reason: string;
  }[];
}

export interface QuizAttemptRecord {
  attempt: QuizAttempt;
  quizSet: QuizSet;
  attemptType: 'quiz' | 'review';
  sourceAttemptId?: string;
}

export interface AccountUser {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  status?: 'active' | 'banned';
}

export interface PublicQuizSummary {
  id: string;
  title: string;
  subject: string;
  grade: string;
  totalQuestions: number;
  recommendedMinutes: number;
  attemptCount: number;
}

export interface SampleQuizSummary extends PublicQuizSummary {
  isSample: boolean;
  comprehensionCount: number;
  applicationCount: number;
  advancedApplicationCount: number;
}

export interface QuizAttemptHistoryItem {
  id: string;
  participant: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  submittedAt: string;
}

export interface QuizHistoryResponse {
  quizId: string;
  quizTitle: string;
  attemptCount: number;
  averageScore: number | null;
  attempts: QuizAttemptHistoryItem[];
}

export interface GuestPermissions {
  canUploadDocuments: boolean;
  canGenerateFromDocument: boolean;
  canUseAi: boolean;
  canUseQuestionBank: boolean;
}

export type PasswordResetStep = 'request' | 'verify' | 'reset';

export interface ForgotPasswordRequestResult {
  ok: true;
  expiresInMinutes: number;
}

export interface VerifyResetCodeResult {
  ok: true;
  email: string;
}

export interface ResetPasswordResult {
  ok: true;
}

export interface AdminTodayQuizCreation {
  quizId: string;
  quizTitle: string;
  createdAt: string;
  creatorType: 'user' | 'guest' | 'system';
  creatorId: string | null;
  creatorLabel: string;
  creatorEmail: string | null;
  subject: string;
  grade: string;
  questionCount: number;
}

export interface GuestSessionStatus {
  actorType: 'user' | 'guest';
  guestId: string | null;
  dailyUsed: number;
  dailyLimit: number;
  remainingToday: number;
  isBlocked: boolean;
  permissions?: GuestPermissions;
}

export interface AdminGuestDailyPoint {
  date: string;
  label: string;
  newGuests: number;
  activeGuests: number;
}

export interface AdminGuestStats {
  guestId: string;
  createdAt: string;
  lastActiveAt: string;
  generatedCount: number;
  dailyGeneratedCount: number;
  visitCount: number;
  isBlocked: boolean;
  mergedUserId: string | null;
  mergedUserName: string | null;
  mergedUserEmail: string | null;
  userAgent: string;
  guest_id?: string;
  created_at?: string;
  last_active?: string;
  quizzes_created?: number;
  is_blocked?: boolean;
}

export interface AdminGuestPageResponse {
  guests: AdminGuestStats[];
  total: number;
  limit: number;
  offset: number;
}

export interface AdminDraftQuestion {
  id: string;
  quizId: string | null;
  quizTitle: string;
  subject: string;
  grade: string;
  chapter: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'draft' | 'approved' | 'rejected';
  creatorType: 'user' | 'guest';
  creatorId: string;
  creatorName: string | null;
  creatorEmail: string | null;
  origin: string;
  sourceFileName: string | null;
  reviewReason: string | null;
  question: Question;
  createdAt: string;
  approvedAt: string | null;
}

export interface AdminOverview {
  totalUsers: number;
  totalQuizzesCreatedToday: number;
  totalQuizzesCompleted: number;
  uniqueVisitors: number;
  totalVisits: number;
  registeredUsers: number;
  totalGuests: number;
  todayGenerations: number;
  pendingDraftQuestions: number;
  totalQuizzes: number;
  totalAttempts: number;
  todayAttempts: number;
  guestDailyTraffic: AdminGuestDailyPoint[];
  /** Danh sách đề được tạo hôm nay kèm thông tin người tạo (user/guest). */
  todayQuizCreations: AdminTodayQuizCreation[];
}

export interface AdminUserStats extends AccountUser {
  status: 'active' | 'banned';
  createdAt: string;
  lastLoginAt: string | null;
  createdQuizCount: number;
  createdQuizCountToday: number;
  aiRequestCount: number;
  uploadedFileBytes: number | null;
  activeSessionCount: number;
  attemptCount: number;
  averageScore: number | null;
}

export interface AdminUserSession {
  id: string;
  expiresAt: string;
}

export interface AdminUserAiRequest {
  requestId: string;
  createdAt: string;
  topic: string;
  subject: string;
  origin: string;
  fileName: string | null;
  fileSizeBytes: number | null;
  quizId: string | null;
  quizTitle: string | null;
}

export interface AdminUserDetail {
  user: AdminUserStats;
  sessions: AdminUserSession[];
  quizzes: AdminQuizStats[];
  requests: AdminUserAiRequest[];
  attempts: AdminAttemptStats[];
  failedRequestHistoryAvailable: false;
}

export interface AdminQuizAttempt {
  id: string;
  participant: string;
  userId: string | null;
  quizId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  submittedAt: string;
}

export interface AdminQuizStats extends PublicQuizSummary {
  isPublic: boolean;
  creator: string;
  creatorId: string | null;
  creatorEmail: string | null;
  creatorType?: 'user' | 'guest' | 'system';
  guestId?: string | null;
  createdAt: string;
  origin: string;
  sourceFileName: string | null;
  practiceAttemptCount: number;
  reviewAttemptCount: number;
  timedAttemptCount: number;
  averageScore: number | null;
  attempts: AdminQuizAttempt[];
}

export interface AdminAttemptStats extends AdminQuizAttempt {
  visitorId: string | null;
  quizTitle: string;
  subject: string;
  grade: string;
  mode: 'practice' | 'review' | 'timed';
}

export interface AdminAttemptQuestionDetail {
  id: string;
  number: number;
  text: string;
  options: { key: string; text: string }[];
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AdminAttemptDetail extends AdminAttemptStats {
  questions: AdminAttemptQuestionDetail[];
}

// 22. & 23. FORM ĐỀ THI GIẤY CHUẨN ĐỀ THI THẬT
export interface ExamPaperConfig {
  schoolName: string;
  facultyName: string;
  subjectName: string;
  examName: string;
  examCode: string;
  durationMinutes: number;
  candidateNamePlaceholder: string;
  candidateIdPlaceholder: string;
  exportMode: 'exam_only' | 'exam_with_bubble' | 'exam_with_answers' | 'exam_with_explanations' | 'full_with_source';
  fontSize: 'sm' | 'md' | 'lg';
  columns: 1 | 2;
}

export type ScreenId = 
  | 'upload'           // 1. Tải tài liệu & Cấu hình
  | 'generating'       // 2. AI Đang xử lý
  | 'quiz-detail'      // 3. Danh sách & Tổng quan bộ câu hỏi
  | 'quiz-taking'      // 4. Giao diện làm bài thi
  | 'quiz-result'      // 5. Kết quả & Phân tích điểm số
  | 'quiz-review'      // 6. Lời giải chi tiết
  | 'quiz-edit'        // 7. Chỉnh sửa câu hỏi
  | 'library-history'  // 8. Kho tài liệu & Lịch sử đề thi
  | 'public-quizzes'   // Kho đề thi công khai
  | 'admin-dashboard'; // Trang quản trị

export interface SampleDocument {
  id: string;
  title: string;
  category: string;
  description: string;
  fileName: string;
  fileSize: string;
  pageCount: number;
  content: string;
  chapters: DocumentChapter[];
  knowledgeUnits: KnowledgeUnit[];
  /** Hiển thị badge "Gợi ý đề tạo" trong kho tài liệu học tập. */
  isSuggested?: boolean;
}

export type GdptDifficultyLabel = 'Nhận biết' | 'Thông hiểu' | 'Vận dụng' | 'Vận dụng cao';

export interface GdptQuestionItem {
  content: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
  difficulty: GdptDifficultyLabel;
  chapter?: string;
  /** Câu hỏi cần xem Atlat Địa lí Việt Nam khi làm bài. */
  needsAtlas?: boolean;
  /** Điểm đánh dấu trên bản đồ tương tác (WGS84). */
  atlasMarkers?: Array<{ lat: number; lng: number; label?: string }>;
}

export interface GdptGenerateResponse {
  subject: string;
  grade: string;
  mode: 'single' | 'batch';
  questions: GdptQuestionItem[];
  quizSet: QuizSet | null;
  emptyReason?: string;
  warnings?: string[];
}
