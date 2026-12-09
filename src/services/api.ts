import {
  DocumentSource,
  QuizSet,
  QuizAttempt,
  QuizAttemptRecord,
  Question,
  ExamMatrix,
  DifficultyLevel,
  CognitiveLevelDistribution,
  ExamPaperConfig,
  SampleDocument,
  ParsedQuizRequest,
  KnowledgePackage,
  KnowledgeChapterItem,
  PipelineStepEvent,
  AccountUser,
  AdminAttemptStats,
  AdminDraftQuestion,
  AdminGuestPageResponse,
  AdminOverview,
  AdminQuizStats,
  AdminUserStats,
  GuestSessionStatus,
  PublicQuizSummary,
  QuizHistoryResponse,
  SampleQuizSummary,
  GdptGenerateResponse,
  ForgotPasswordRequestResult,
  VerifyResetCodeResult,
  ResetPasswordResult,
} from '../types';

const GUEST_TOKEN_STORAGE_KEY = 'quizai_guest_token';

export function getOrCreateGuestToken(): string | null {
  try {
    const existing = window.localStorage.getItem(GUEST_TOKEN_STORAGE_KEY);
    if (existing && /^[A-Za-z0-9-]{8,64}$/.test(existing)) {
      return existing;
    }
    const legacy = window.localStorage.getItem('quizai_visitor_id');
    const token =
      legacy && /^[A-Za-z0-9-]{8,64}$/.test(legacy)
        ? legacy
        : typeof window.crypto?.randomUUID === 'function'
          ? window.crypto.randomUUID()
          : `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_TOKEN_STORAGE_KEY, token);
    return token;
  } catch {
    return null;
  }
}

function getGuestHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getOrCreateGuestToken();
  return token ? { ...extra, 'X-Guest-Token': token } : { ...extra };
}

async function adminFetch(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, { cache: 'no-store', ...init });
  if (res.status === 403 && window.location.pathname !== '/admin/login') {
    const data: unknown = await res.clone().json().catch(() => null);
    const code =
      typeof data === 'object' && data !== null ? (data as Record<string, unknown>).code : null;
    if (code === 'ADMIN_AUTH_REQUIRED' || code === 'ADMIN_FORBIDDEN') {
      window.location.replace('/admin/login');
    }
  }
  return res;
}

async function readApiError(res: Response, fallback: string): Promise<string> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('application/json')) {
    const errorData: unknown = await res.json().catch(() => null);
    if (typeof errorData === 'object' && errorData !== null) {
      const rec = errorData as Record<string, unknown>;
      const msg = typeof rec.error === 'string' ? rec.error.trim() : '';
      const detail = typeof rec.detail === 'string' ? rec.detail.trim() : '';
      if (msg && detail && !msg.includes(detail)) {
        return `${msg} (${detail})`;
      }
      if (msg) return msg;
    }
    return `${fallback} (HTTP ${res.status})`;
  }
  const rawText = await res.text().catch(() => '');
  if (rawText) {
    console.error(`[QuizAI][API ${res.status}] Non-JSON error response:`, rawText.slice(0, 300));
  }
  if (res.status === 403) return 'Truy cập bị từ chối: Tài khoản không có quyền Quản trị viên (403).';
  if (res.status === 404) return `Không tìm thấy API endpoint (${res.status}).`;
  if (res.status === 503) return 'Không thể kết nối cơ sở dữ liệu hoặc dịch vụ tạm gián đoạn (503).';
  return `${fallback} (HTTP ${res.status})`;
}

export async function getCurrentUserApi(): Promise<AccountUser | null> {
  const res = await fetch('/api/auth/me');
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể xác minh phiên đăng nhập.'));
  let data: { user: AccountUser | null };
  try {
    data = (await res.json()) as { user: AccountUser | null };
  } catch {
    throw new Error('API tài khoản chưa sẵn sàng. Hãy khởi động lại máy chủ npm run dev.');
  }
  return data.user;
}

async function submitAuthApi(
  endpoint: '/api/auth/login' | '/api/auth/register',
  body: { email: string; password: string; displayName?: string }
): Promise<{ user: AccountUser; merged?: { mergedQuizzes: number; mergedAttempts: number } }> {
  const guestToken = getOrCreateGuestToken();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: getGuestHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ ...body, guestToken }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể đăng nhập.'));
  return (await res.json()) as {
    user: AccountUser;
    merged?: { mergedQuizzes: number; mergedAttempts: number };
  };
}

export async function loginAccountApi(email: string, password: string): Promise<AccountUser> {
  const data = await submitAuthApi('/api/auth/login', { email, password });
  return data.user;
}

export async function loginAdminApi(email: string, password: string): Promise<AccountUser> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể đăng nhập quản trị.'));
  const data = (await res.json()) as { user: AccountUser; isAdmin: boolean };
  if (!data.isAdmin || data.user.role !== 'admin') {
    throw new Error('Phản hồi đăng nhập quản trị không hợp lệ.');
  }
  return data.user;
}

export async function getAdminSessionApi(): Promise<AccountUser | null> {
  const res = await adminFetch('/api/admin/session', { cache: 'no-store' });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể xác minh phiên quản trị.'));
  const data = (await res.json()) as { user: AccountUser; isAdmin: boolean };
  return data.isAdmin && data.user.role === 'admin' ? data.user : null;
}

export async function logoutAdminApi(): Promise<void> {
  const res = await adminFetch('/api/admin/logout', { method: 'POST' });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể đăng xuất quản trị.'));
}

export async function registerAccountApi(
  email: string,
  password: string,
  displayName: string
): Promise<AccountUser> {
  const data = await submitAuthApi('/api/auth/register', { email, password, displayName });
  return data.user;
}

export async function requestPasswordResetApi(
  email: string
): Promise<ForgotPasswordRequestResult> {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể gửi mã đặt lại mật khẩu.'));
  return (await res.json()) as ForgotPasswordRequestResult;
}

export async function verifyPasswordResetCodeApi(
  email: string,
  code: string
): Promise<VerifyResetCodeResult> {
  const res = await fetch('/api/auth/verify-reset-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể xác minh mã.'));
  return (await res.json()) as VerifyResetCodeResult;
}

export async function resetPasswordApi(
  email: string,
  code: string,
  newPassword: string
): Promise<ResetPasswordResult> {
  const res = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, newPassword }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể đặt lại mật khẩu.'));
  return (await res.json()) as ResetPasswordResult;
}

export async function getGuestStatusApi(): Promise<GuestSessionStatus> {
  const res = await fetch('/api/guest/status', {
    headers: getGuestHeaders(),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể kiểm tra trạng thái dùng thử.'));
  const data = (await res.json()) as GuestSessionStatus;
  if (data.guestId) {
    try {
      window.localStorage.setItem(GUEST_TOKEN_STORAGE_KEY, data.guestId);
    } catch {
      // ignore storage errors
    }
  }
  return data;
}

export async function saveGuestQuizDraftApi(quizSet: QuizSet): Promise<QuizSet> {
  const res = await fetch('/api/guest/quizzes', {
    method: 'POST',
    headers: getGuestHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ quizSet }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể lưu tạm bộ đề.'));
  const data = (await res.json()) as { quizSet: QuizSet };
  return data.quizSet;
}

export async function saveGuestAttemptDraftApi(params: {
  attempt: QuizAttempt;
  quizSet: QuizSet;
  attemptType: 'quiz' | 'review';
}): Promise<QuizAttemptRecord> {
  const res = await fetch('/api/guest/attempts', {
    method: 'POST',
    headers: getGuestHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể lưu tạm kết quả làm bài.'));
  const data = (await res.json()) as { record: QuizAttemptRecord };
  return data.record;
}

export async function logoutAccountApi(): Promise<void> {
  const res = await fetch('/api/auth/logout', { method: 'POST' });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể đăng xuất.'));
}

export async function listQuizAttemptRecordsApi(): Promise<QuizAttemptRecord[]> {
  const res = await fetch('/api/attempts');
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải lịch sử làm bài.'));
  const data = (await res.json()) as { attempts: QuizAttemptRecord[] };
  return data.attempts;
}

export async function saveQuizAttemptApi(params: {
  attempt: QuizAttempt;
  quizSet?: QuizSet;
  attemptType: 'quiz' | 'review';
  sourceAttemptId?: string;
}): Promise<QuizAttemptRecord> {
  const res = await fetch('/api/attempts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể lưu kết quả làm bài.'));
  const data = (await res.json()) as { record: QuizAttemptRecord };
  return data.record;
}

export async function trackVisitorApi(visitorId: string): Promise<void> {
  const res = await fetch('/api/analytics/track-visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitorId }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể ghi nhận lượt truy cập.'));
}

export async function listSampleQuizzesApi(
  subject: string,
  grade: string
): Promise<SampleQuizSummary[]> {
  const params = new URLSearchParams({ subject, grade });
  const res = await fetch(`/api/quizzes/samples?${params.toString()}`);
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải danh sách đề mẫu.'));
  const data = (await res.json()) as { quizzes: SampleQuizSummary[] };
  return data.quizzes;
}

export async function getQuizHistoryApi(quizId: string): Promise<QuizHistoryResponse> {
  const res = await fetch(`/api/quizzes/${encodeURIComponent(quizId)}/history`);
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải lịch sử lượt làm.'));
  return (await res.json()) as QuizHistoryResponse;
}

export async function listPublicQuizzesApi(filters: {
  subject?: string;
  grade?: string;
  search?: string;
} = {}): Promise<PublicQuizSummary[]> {
  const params = new URLSearchParams();
  if (filters.subject) params.set('subject', filters.subject);
  if (filters.grade) params.set('grade', filters.grade);
  if (filters.search) params.set('search', filters.search);
  const query = params.toString();
  const res = await fetch(`/api/quizzes/public${query ? `?${query}` : ''}`);
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải kho đề thi.'));
  const data = (await res.json()) as { quizzes: PublicQuizSummary[] };
  return data.quizzes;
}

export async function getPublicQuizApi(id: string): Promise<QuizSet> {
  const res = await fetch(`/api/quizzes/public/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải đề thi.'));
  const data = (await res.json()) as { quizSet: QuizSet };
  return data.quizSet;
}

export async function submitPublicQuizAttemptApi(
  quizId: string,
  attempt: QuizAttempt,
  visitorId: string | null
): Promise<QuizAttemptRecord> {
  const res = await fetch(`/api/quizzes/${encodeURIComponent(quizId)}/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ attempt, visitorId }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể lưu kết quả làm bài.'));
  const data = (await res.json()) as { record: QuizAttemptRecord };
  return data.record;
}

export async function saveQuizApi(quizSet: QuizSet): Promise<QuizSet> {
  const res = await fetch('/api/quizzes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quizSet }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể lưu bộ đề.'));
  const data = (await res.json()) as { quizSet: QuizSet };
  return data.quizSet;
}

export async function getAdminOverviewApi(): Promise<AdminOverview> {
  const res = await adminFetch('/api/admin/stats');
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải thống kê quản trị.'));
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    const rawText = await res.text().catch(() => '');
    console.error('[QuizAI][admin-stats] Expected JSON, got:', contentType, rawText.slice(0, 200));
    throw new Error('Máy chủ trả về dữ liệu không phải JSON cho thống kê quản trị.');
  }
  const data = (await res.json()) as { overview?: AdminOverview } & Partial<AdminOverview>;
  const overview = data.overview ?? (data as AdminOverview);
  return {
    ...overview,
    todayQuizCreations: Array.isArray(overview.todayQuizCreations)
      ? overview.todayQuizCreations
      : [],
  };
}

export async function listAdminUsersApi(): Promise<AdminUserStats[]> {
  const res = await adminFetch('/api/admin/users');
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải tài khoản.'));
  const data = (await res.json()) as { users: AdminUserStats[] };
  return data.users;
}

export async function setUserStatusApi(
  userId: string,
  status: 'active' | 'banned'
): Promise<void> {
  const res = await adminFetch(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể cập nhật trạng thái tài khoản.'));
}

export async function listAdminQuizStatsApi(): Promise<AdminQuizStats[]> {
  const res = await adminFetch('/api/admin/quizzes-stats');
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải thống kê đề thi.'));
  const data = (await res.json()) as { quizzes: AdminQuizStats[] };
  return data.quizzes;
}

export async function listAdminAttemptsApi(): Promise<AdminAttemptStats[]> {
  const res = await adminFetch('/api/admin/attempts');
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải lịch sử làm bài.'));
  const data = (await res.json()) as { attempts: AdminAttemptStats[] };
  return data.attempts;
}

export async function setQuizVisibilityApi(id: string, isPublic: boolean): Promise<void> {
  const res = await adminFetch(`/api/admin/quizzes/${encodeURIComponent(id)}/visibility`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isPublic }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể cập nhật trạng thái đề.'));
}

export async function deleteQuizApi(id: string): Promise<void> {
  const res = await adminFetch(`/api/admin/quizzes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể xóa đề thi.'));
}

export async function listAdminGuestsApi(
  params: { limit?: number; offset?: number } = {}
): Promise<AdminGuestPageResponse> {
  const query = new URLSearchParams();
  if (params.limit !== undefined) query.set('limit', String(params.limit));
  if (params.offset !== undefined) query.set('offset', String(params.offset));
  const qs = query.toString();
  const res = await adminFetch(`/api/admin/guests${qs ? `?${qs}` : ''}`);
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải danh sách khách.'));
  const data = (await res.json()) as AdminGuestPageResponse;
  return {
    guests: Array.isArray(data.guests) ? data.guests : [],
    total: Number(data.total || 0),
    limit: Number(data.limit || params.limit || 20),
    offset: Number(data.offset || params.offset || 0),
  };
}

export async function setGuestBlockedApi(guestId: string, isBlocked: boolean): Promise<void> {
  const res = await adminFetch(`/api/admin/guests/${encodeURIComponent(guestId)}/block`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isBlocked }),
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể cập nhật trạng thái khách.'));
}

export async function listAdminDraftQuestionsApi(
  status: 'draft' | 'approved' | 'all' = 'all'
): Promise<AdminDraftQuestion[]> {
  const res = await adminFetch(`/api/admin/draft-questions?status=${encodeURIComponent(status)}`);
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể tải câu hỏi chờ duyệt.'));
  const data = (await res.json()) as { questions: AdminDraftQuestion[] };
  return data.questions;
}

export async function approveDraftQuestionApi(
  id: string
): Promise<{ publishedQuizId: string | null }> {
  const res = await adminFetch(`/api/admin/draft-questions/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể duyệt câu hỏi.'));
  const data = (await res.json().catch(() => ({}))) as { publishedQuizId?: string | null };
  return { publishedQuizId: data.publishedQuizId ?? null };
}

export async function deleteDraftQuestionApi(id: string): Promise<void> {
  const res = await adminFetch(`/api/admin/draft-questions/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await readApiError(res, 'Không thể xóa câu hỏi.'));
}

/**
 * Extracts clean Vietnamese text safely from DOCX, PDF, or TXT file via backend
 */
export async function extractDocumentApi(file: File): Promise<{
  text: string;
  pageCount: number;
  fileType: 'pdf' | 'docx' | 'txt';
  extractionStatus: 'success' | 'failed';
  errorMessage?: string;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Không thể đọc tập tin từ thiết bị.'));
    };

    reader.onload = async () => {
      try {
        const fileBase64 = reader.result as string;
        const res = await fetch('/api/documents/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileBase64,
            fileName: file.name,
            fileType: file.name.endsWith('.docx')
              ? 'docx'
              : file.name.endsWith('.pdf')
              ? 'pdf'
              : 'txt',
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Máy chủ phản hồi mã lỗi ${res.status}`);
        }

        const data = await res.json();
        resolve(data);
      } catch (err: any) {
        reject(err);
      }
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Processes clean text to extract structure, chapters, and knowledge units
 */
export async function processDocumentApi(
  text: string,
  fileName: string = 'TaiLieu.pdf',
  fileType: 'pdf' | 'docx' | 'txt' = 'pdf',
  fileSize: string = '2.4 MB'
): Promise<DocumentSource> {
  const res = await fetch('/api/documents/process', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, fileName, fileType, fileSize }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi xử lý tài liệu (${res.status})`);
  }

  return await res.json();
}

/**
 * Generates exam with AI based on matrix and strict source mapping
 */
export async function generateExamApi(params: {
  document: DocumentSource;
  numQuestions: number;
  cognitiveDistribution?: CognitiveLevelDistribution;
  difficulty: DifficultyLevel;
  customMatrix?: ExamMatrix;
  focusChapterTitle?: string;
  strictSourceOnly?: boolean;
}): Promise<{
  matrix: ExamMatrix;
  questions: Question[];
  validationSummary: {
    totalQuestions: number;
    validCount: number;
    needsReviewCount: number;
    allValid: boolean;
  };
  warning?: string;
}> {
  const res = await fetch('/api/quizzes/generate', {
    method: 'POST',
    headers: getGuestHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi tạo đề thi (${res.status})`);
  }

  return await res.json();
}

/**
 * Regenerates single question
 */
export async function regenerateQuestionApi(params: {
  document: DocumentSource;
  knowledgeUnitName: string;
  questionNumber: number;
  difficulty?: 'easy' | 'medium' | 'hard';
}): Promise<Question> {
  const res = await fetch('/api/questions/regenerate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi tạo lại câu hỏi (${res.status})`);
  }

  return await res.json();
}

/**
 * Generates practice questions for a missed knowledge unit
 */
export async function generatePracticeQuestionsApi(params: {
  document: DocumentSource;
  knowledgeUnitName: string;
  count?: number;
}): Promise<Question[]> {
  const res = await fetch('/api/questions/practice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi tạo câu hỏi ôn tập (${res.status})`);
  }

  return await res.json();
}

/**
 * Exports exam as HTML for print preview & PDF printing
 */
export async function exportExamApi(
  quizSet: QuizSet,
  config: ExamPaperConfig
): Promise<string> {
  const res = await fetch('/api/quizzes/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quizSet, config }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi xuất bản in đề thi (${res.status})`);
  }

  const data = await res.json();
  return data.html;
}

/**
 * Downloads official Word (.docx) exam paper
 */
export async function exportExamDocxApi(
  quizSet: QuizSet,
  config: ExamPaperConfig
): Promise<void> {
  const res = await fetch('/api/quizzes/export-docx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quizSet, config }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi tạo tệp Word .docx (${res.status})`);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DeThi_${config.examCode || '001'}_${quizSet.title.replace(/[^a-zA-Z0-9_\u00C0-\u024F\u1E00-\u1EFF]/g, '_')}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates clean print HTML for documents in Library History
 */
export async function printDocumentApi(
  doc: DocumentSource | SampleDocument,
  uploadDate?: string
): Promise<string> {
  const res = await fetch('/api/documents/print-html', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ document: doc, uploadDate }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi tạo trang in tài liệu (${res.status})`);
  }

  const data = await res.json();
  return data.html;
}

// ==========================================
// AI_TEXT PIPELINE CLIENT APIs
// ==========================================

async function consumeSsePost<T>(
  url: string,
  payload: Record<string, unknown>,
  onProgress?: (event: PipelineStepEvent) => void,
  signal?: AbortSignal
): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: getGuestHeaders({
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    }),
    body: JSON.stringify({ ...payload, stream: true }),
    signal,
  });

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!res.ok) {
    if (contentType.includes('application/json')) {
      const errData = await res.json().catch(() => null);
      const message =
        errData && typeof errData.error === 'string'
          ? errData.error
          : `Máy chủ phản hồi mã lỗi ${res.status}`;
      console.error(`[API Error ${res.status}]`, errData);
      throw new Error(message);
    }
    const rawErrorText = await res.text().catch(() => '');
    console.error(`[API Error ${res.status}] Non-JSON response:\n`, rawErrorText);
    const friendlyByStatus: Record<number, string> = {
      403: `Lỗi xác thực hoặc API Key không hợp lệ (HTTP 403).`,
      404: `Không tìm thấy API endpoint ${url} (HTTP 404).`,
      504: `Yêu cầu xử lý quá lâu (Timeout 504). Hãy chọn chủ đề nhỏ hơn.`,
    };
    throw new Error(
      friendlyByStatus[res.status] || `Lỗi Server: HTTP ${res.status}`
    );
  }

  if (!contentType.includes('text/event-stream') && !contentType.includes('application/json')) {
    const rawText = await res.text().catch(() => '');
    console.error(`[API Invalid Content-Type] ${contentType}\n`, rawText);
    throw new Error('Server trả về HTML, không phải JSON hoặc luồng dữ liệu hợp lệ.');
  }

  if (!contentType.includes('text/event-stream') || !res.body) {
    const rawJsonText = await res.text();
    const cleaned = rawJsonText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let finalResult: T | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const rawEvents = buffer.split('\n\n');
    buffer = rawEvents.pop() || '';

    for (const rawEvent of rawEvents) {
      const lines = rawEvent.split('\n');
      let eventName = 'message';
      let dataLine = '';

      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataLine += line.slice(5).trim();
        }
      }

      if (!dataLine) continue;
      const parsed = JSON.parse(dataLine);

      if (eventName === 'progress') {
        onProgress?.(parsed as PipelineStepEvent);
      } else if (eventName === 'error') {
        throw new Error(parsed.error || 'Quá trình xử lý AI gặp sự cố.');
      } else if (eventName === 'result') {
        finalResult = parsed as T;
      }
    }
  }

  if (!finalResult) {
    throw new Error('Kết nối stream kết thúc nhưng không nhận được kết quả hoàn chỉnh.');
  }

  return finalResult;
}

export async function parseAiRequestApi(params: {
  rawPrompt: string;
  quizTitle?: string;
  difficultyMode?: DifficultyLevel;
}): Promise<ParsedQuizRequest> {
  const res = await fetch('/api/ai/parse-request', {
    method: 'POST',
    headers: getGuestHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ ...params, needsWebResearch: false }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Lỗi phân tích yêu cầu (${res.status})`);
  }

  return (await res.json()) as ParsedQuizRequest;
}

export async function buildKnowledgeStreamApi(
  request: ParsedQuizRequest,
  onProgress?: (event: PipelineStepEvent) => void
): Promise<KnowledgePackage> {
  return consumeSsePost<KnowledgePackage>(
    '/api/ai/build-knowledge',
    { request: { ...request, needsWebResearch: false } },
    onProgress
  );
}

export async function getKnowledgePreviewApi(id: string): Promise<KnowledgePackage> {
  const res = await fetch(`/api/ai/knowledge-preview/${encodeURIComponent(id)}`);
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Không tìm thấy nội dung học tập (${res.status})`);
  }
  return (await res.json()) as KnowledgePackage;
}

export async function generateFromKnowledgeStreamApi(
  params: {
    knowledgePackageId: string;
    editedMarkdown?: string;
    editedChapters?: KnowledgeChapterItem[];
    editedRequest?: ParsedQuizRequest;
  },
  onProgress?: (event: PipelineStepEvent) => void
): Promise<QuizSet> {
  return consumeSsePost<QuizSet>(
    '/api/ai/generate-from-knowledge',
    {
      ...params,
      editedRequest: params.editedRequest
        ? { ...params.editedRequest, needsWebResearch: false }
        : undefined,
    },
    onProgress
  );
}

export async function listSavedQuizzesApi(): Promise<QuizSet[]> {
  const res = await fetch('/api/quizzes');
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({ quizzes: [] }));
  return Array.isArray(data.quizzes) ? data.quizzes : [];
}

export async function generateGdptQuestionsStreamApi(
  params: {
    subject: string;
    grade: string;
    mode: 'single' | 'batch';
    chapters: string[];
    questionsPerChapter: number;
  },
  onProgress?: (event: PipelineStepEvent) => void,
  signal?: AbortSignal
): Promise<GdptGenerateResponse> {
  return consumeSsePost<GdptGenerateResponse>(
    '/api/ai/gdpt-generate',
    params,
    onProgress,
    signal
  );
}
