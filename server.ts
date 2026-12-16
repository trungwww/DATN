import express from 'express';
import path from 'path';
import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { processDocument } from './server/documentProcessor';
import {
  generateExamWithAI,
  SourceGroundingError,
  regenerateSingleQuestion,
  generatePracticeQuestions,
  buildExamMatrix,
} from './server/questionGenerator';
import { generatePaperExamHTML } from './server/exportService';
import { generatePaperExamDOCX } from './server/docxExportService';
import { extractTextFromBuffer, isBinaryZipOrDocx } from './server/documentExtractor';
import { generateDocumentPrintHTML } from './server/documentPrintService';
import { AiServiceError, getConfiguredApiKey } from './server/geminiClient';
import {
  createAccountId,
  createPasswordResetCode,
  createSessionToken,
  hashPassword,
  hashResetCode,
  hashSessionToken,
  isValidEmail,
  normalizeEmail,
  normalizePasswordInput,
  PASSWORD_RESET_EXPIRY_MINUTES,
  SESSION_MAX_AGE_SECONDS,
  verifyPassword,
} from './server/auth';
import { sendPasswordResetCodeEmail } from './server/emailService';
import {
  buildReviewQuizSet,
  QuizAttemptValidationError,
  scoreQuizAttempt,
} from './server/quizAttempts';
import { parseUserRequest } from './server/aiText/requestParser';
import {
  buildKnowledgeContent,
  updateKnowledgePackageFromUserEdit,
} from './server/aiText/knowledgeBuilder';
import { generateAndValidateWithRepair } from './server/aiText/questionValidatorRepair';
import { generateGdptQuestions } from './server/gdptGenerator';
import {
  getKnowledgePackage,
  createAccountWithSession,
  createAuthSession,
  deleteAuthSession,
  getAccountCredentials,
  getAccountForSession,
  getQuizAttemptRecord,
  listQuizAttemptRecords,
  getQuizById,
  getPublicQuiz,
  getQuizSources,
  getQuizPublicHistory,
  getAdminOverview,
  listAdminUsers,
  listAdminQuizStats,
  listAdminAttempts,
  initializeStorage,
  listPublicQuizzes,
  listSampleQuizzes,
  listQuizzes,
  savePublicQuizAttempt,
  saveQuizForUser,
  saveQuizAttemptRecord,
  saveQuizAndSources,
  sanitizePublicQuiz,
  setQuizVisibility,
  deleteQuiz,
  trackVisitor,
  updateLastLogin,
  GUEST_DAILY_GENERATION_LIMIT,
  touchGuestSession,
  incrementGuestGenerationCount,
  saveGuestQuizDraft,
  saveGuestAttemptDraft,
  mergeGuestDataToUser,
  saveDraftQuestionsFromQuiz,
  listAdminGuests,
  setGuestBlocked,
  listAdminDraftQuestions,
  approveDraftQuestion,
  deleteDraftQuestion,
  setUserStatus,
  accountExistsByEmail,
  savePasswordResetCode,
  getPasswordResetCode,
  deletePasswordResetCode,
  updateAccountPasswordHash,
  StorageError,
  classifyStorageError,
  verifyStorageConnection,
} from './server/storage';
import {
  ActorRequest,
  applyAdminAllowlistRole,
  attachActorMiddleware,
  enforceGuestGenerationQuota,
  requireRegisteredUser,
  getGuestTokenFromRequest,
  isHttpsRequest,
  resolveRequestActor,
} from './server/guestMiddleware';
import {
  AccountUser,
  QuizAttempt,
  QuizAttemptRecord,
  QuizSet,
} from './src/types';
import { renderTikzPreview, TikzPreviewError } from './server/tikzPreviewService';
import {
  getCognitiveQuestionCount,
  isValidCognitiveLevelDistribution,
} from './src/utils/matrixUtils';
import { normalizeKnowledgeAreas } from './src/utils/knowledgeAreas';
import { seedSampleQuizzes } from './server/seedSampleQuizzes';

dotenv.config();

function getSessionToken(req: express.Request): string | null {
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('quizai_session='));
  if (cookie) {
    return decodeURIComponent(cookie.slice('quizai_session='.length));
  }
  const authHeader = req.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    return bearer || null;
  }
  return null;
}

async function getRequestUser(req: express.Request): Promise<AccountUser | null> {
  const token = getSessionToken(req);
  if (!token) return null;
  const user = await getAccountForSession(hashSessionToken(token));
  return user ? applyAdminAllowlistRole(user) : null;
}

interface AdminRequest extends express.Request {
  adminUser?: AccountUser;
}

interface AdminSession {
  email: string;
  expiresAtMs: number;
}

const adminSessions = new Map<string, AdminSession>();

function getAdminSessionToken(req: express.Request): string | null {
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('quizai_admin_session='));
  return cookie ? cookie.slice('quizai_admin_session='.length) : null;
}

function matchesAdminCredential(actual: string, expected: string): boolean {
  const actualHash = createHash('sha256').update(actual).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

function isSameOriginMutation(req: express.Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const origin = req.get('origin');
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = (req.get('x-forwarded-host') || req.get('host') || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function sendAdminJsonError(
  res: express.Response,
  error: unknown,
  logTag: string,
  fallbackMessage: string
): void {
  const storageErr =
    error instanceof StorageError
      ? error
      : classifyStorageError(error, fallbackMessage);
  console.error(`[QuizAI][${logTag}] Error:`, error);
  res.status(storageErr.statusCode).json({
    error: storageErr.message || fallbackMessage,
    code: storageErr.code,
    ...(storageErr.detail ? { detail: storageErr.detail } : {}),
  });
}

async function requireAdminMiddleware(
  req: AdminRequest,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  try {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({
        error: 'Yêu cầu không hợp lệ từ nguồn khác.',
        code: 'CSRF_ORIGIN_MISMATCH',
      });
      return;
    }
    const adminToken = getAdminSessionToken(req);
    if (adminToken) {
      const tokenHash = hashSessionToken(adminToken);
      const session = adminSessions.get(tokenHash);
      if (session && session.expiresAtMs > Date.now()) {
        req.adminUser = {
          id: 'fixed-admin',
          email: session.email,
          displayName: 'QuizzAI Admin',
          role: 'admin',
          status: 'active',
        };
        next();
        return;
      }
      if (session) adminSessions.delete(tokenHash);
    }

    const user = await getRequestUser(req);
    if (!user || user.role !== 'admin' || user.status === 'banned') {
      res.status(403).json({
        error: user
          ? 'Bạn không có quyền truy cập chức năng quản trị.'
          : 'Truy cập bị từ chối. Yêu cầu quyền quản trị viên.',
        code: user ? 'ADMIN_FORBIDDEN' : 'ADMIN_AUTH_REQUIRED',
      });
      return;
    }
    req.adminUser = user;
    next();
  } catch (error) {
    sendAdminJsonError(
      res,
      error,
      'admin-auth',
      'Không thể xác minh quyền quản trị do lỗi hệ thống hoặc kết nối cơ sở dữ liệu.'
    );
  }
}

function setSessionCookie(req: express.Request, res: express.Response, token: string): void {
  const cookieAttrs = isHttpsRequest(req)
    ? '; SameSite=None; Secure; Partitioned'
    : '; SameSite=Lax';
  res.append(
    'Set-Cookie',
    `quizai_session=${token}; HttpOnly${cookieAttrs}; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}`
  );
}

function clearSessionCookie(req: express.Request, res: express.Response): void {
  const cookieAttrs = isHttpsRequest(req)
    ? '; SameSite=None; Secure; Partitioned'
    : '; SameSite=Lax';
  res.append(
    'Set-Cookie',
    `quizai_session=; HttpOnly${cookieAttrs}; Path=/; Max-Age=0`
  );
}

function setAdminSessionCookie(req: express.Request, res: express.Response, token: string): void {
  const cookieAttrs = isHttpsRequest(req)
    ? '; SameSite=None; Secure; Partitioned'
    : '; SameSite=Lax';
  res.append(
    'Set-Cookie',
    `quizai_admin_session=${token}; HttpOnly${cookieAttrs}; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}`
  );
}

function clearAdminSessionCookie(req: express.Request, res: express.Response): void {
  const cookieAttrs = isHttpsRequest(req)
    ? '; SameSite=None; Secure; Partitioned'
    : '; SameSite=Lax';
  res.append(
    'Set-Cookie',
    `quizai_admin_session=; HttpOnly${cookieAttrs}; Path=/; Max-Age=0`
  );
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isQuizAttemptPayload(value: unknown): value is QuizAttempt {
  if (!isObjectRecord(value) || !isObjectRecord(value.answers)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    value.id.length <= 191 &&
    typeof value.quizId === 'string' &&
    value.quizId.length > 0 &&
    value.quizId.length <= 191 &&
    typeof value.timeSpentSeconds === 'number' &&
    Number.isFinite(value.timeSpentSeconds) &&
    value.timeSpentSeconds >= 0 &&
    value.timeSpentSeconds <= 2147483647 &&
    Object.values(value.answers).every(
      (answer) => typeof answer === 'string' && ['A', 'B', 'C', 'D'].includes(answer)
    ) &&
    Array.isArray(value.flaggedQuestions) &&
    value.flaggedQuestions.every((id) => typeof id === 'string')
  );
}

function isQuizSetPayload(value: unknown): value is QuizSet {
  if (
    !isObjectRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.documentName !== 'string' ||
    (value.subject !== undefined &&
      (typeof value.subject !== 'string' || value.subject.length > 100)) ||
    (value.grade !== undefined &&
      (typeof value.grade !== 'string' || value.grade.length > 50)) ||
    (value.isPublic !== undefined && typeof value.isPublic !== 'boolean') ||
    !Array.isArray(value.questions) ||
    value.questions.length === 0 ||
    value.questions.length > 100
  ) {
    return false;
  }

  const questionIds = new Set<string>();
  return value.questions.every((question) => {
    if (
      !isObjectRecord(question) ||
      typeof question.id !== 'string' ||
      questionIds.has(question.id) ||
      typeof question.questionText !== 'string' ||
      typeof question.explanation !== 'string' ||
      !['easy', 'medium', 'hard'].includes(String(question.difficulty)) ||
      typeof question.topic !== 'string' ||
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      !isObjectRecord(question.source) ||
      typeof question.source.chapter !== 'string' ||
      typeof question.source.page !== 'number'
    ) {
      return false;
    }

    const optionKeys = question.options.map((option) =>
      isObjectRecord(option) ? option.key : undefined
    );
    if (
      optionKeys.some((key) => !['A', 'B', 'C', 'D'].includes(String(key))) ||
      new Set(optionKeys).size !== 4 ||
      !optionKeys.includes(question.correctAnswer) ||
      question.options.some(
        (option) => !isObjectRecord(option) || typeof option.text !== 'string'
      )
    ) {
      return false;
    }

    questionIds.add(question.id);
    return true;
  });
}

function resolveServerPort(): number {
  for (let i = 0; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--port' && process.argv[i + 1]) {
      const parsed = Number(process.argv[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) return parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) return parsed;
    }
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  if (
    Number.isInteger(envPort) &&
    envPort > 0 &&
    envPort <= 65535 &&
    envPort !== nginxPort
  ) {
    return envPort;
  }
  return Number(process.env.DEFAULT_APP_PORT) || 3000;
}

async function startServer() {
  const app = express();
  const PORT = resolveServerPort();

  await initializeStorage();
  await seedSampleQuizzes();
  app.use(express.json({ limit: '50mb' }));

  // ==========================================
  // API SPECIFICATION
  // ==========================================

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasGeminiApiKey: Boolean(getConfiguredApiKey()),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/analytics/track-visit', async (req, res) => {
    const body: unknown = req.body;
    if (
      !isObjectRecord(body) ||
      typeof body.visitorId !== 'string' ||
      !/^[A-Za-z0-9-]{1,64}$/.test(body.visitorId)
    ) {
      res.status(400).json({ error: 'Mã khách truy cập không hợp lệ.' });
      return;
    }
    try {
      const ua = req.get('user-agent') || '';
      await trackVisitor(body.visitorId, ua);
      const guestToken = getGuestTokenFromRequest(req) || body.visitorId;
      await touchGuestSession(guestToken, ua);
      res.status(204).end();
    } catch (error) {
      console.error('[QuizAI][analytics-track-visit] Error:', error);
      res.status(500).json({ error: 'Không thể ghi nhận lượt truy cập.' });
    }
  });

  app.get('/api/guest/status', async (req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      const actor = await resolveRequestActor(req, res);
      if (actor.type === 'user') {
        res.json({
          actorType: 'user',
          guestId: actor.guestId,
          dailyUsed: 0,
          dailyLimit: 999999,
          remainingToday: 999999,
          isBlocked: false,
          permissions: {
            canUploadDocuments: true,
            canGenerateFromDocument: true,
            canUseAi: true,
            canUseQuestionBank: true,
          },
        });
        return;
      }
      const dailyUsed = actor.sessionInfo.dailyGeneratedCount;
      res.json({
        actorType: 'guest',
        guestId: actor.guestId,
        dailyUsed,
        dailyLimit: GUEST_DAILY_GENERATION_LIMIT,
        remainingToday: Math.max(0, GUEST_DAILY_GENERATION_LIMIT - dailyUsed),
        isBlocked: actor.sessionInfo.isBlocked,
        permissions: {
          canUploadDocuments: true,
          canGenerateFromDocument: true,
          canUseAi: false,
          canUseQuestionBank: false,
        },
      });
    } catch (error) {
      console.error('[QuizAI][guest-status] Error:', error);
      res.status(500).json({ error: 'Không thể kiểm tra trạng thái khách.' });
    }
  });

  app.post('/api/guest/quizzes', attachActorMiddleware, async (req: ActorRequest, res) => {
    try {
      const actor = req.actor!;
      const body: unknown = req.body;
      if (!isObjectRecord(body) || !isQuizSetPayload(body.quizSet)) {
        res.status(400).json({ error: 'Dữ liệu bộ đề tạm không hợp lệ.' });
        return;
      }
      if (actor.type === 'user') {
        const saved = await saveQuizForUser(body.quizSet, actor.userId);
        res.status(201).json({ quizSet: saved });
        return;
      }
      const savedDraft = await saveGuestQuizDraft(body.quizSet, actor.guestId);
      res.status(201).json({ quizSet: savedDraft });
    } catch (error) {
      console.error('[QuizAI][guest-quiz-save] Error:', error);
      res.status(500).json({ error: 'Không thể lưu bộ đề tạm.' });
    }
  });

  app.post('/api/guest/attempts', attachActorMiddleware, async (req: ActorRequest, res) => {
    try {
      const actor = req.actor!;
      const body: unknown = req.body;
      if (
        !isObjectRecord(body) ||
        !isQuizAttemptPayload(body.attempt) ||
        !isQuizSetPayload(body.quizSet)
      ) {
        res.status(400).json({ error: 'Dữ liệu bài làm tạm không hợp lệ.' });
        return;
      }
      const scoredAttempt = scoreQuizAttempt(body.attempt, body.quizSet);
      const record: QuizAttemptRecord = {
        attempt: scoredAttempt,
        quizSet: body.quizSet,
        attemptType: body.attemptType === 'review' ? 'review' : 'quiz',
      };
      if (actor.type === 'user') {
        const saved = await saveQuizAttemptRecord(actor.userId, record);
        res.status(201).json({ record: saved });
        return;
      }
      const savedDraft = await saveGuestAttemptDraft(actor.guestId, record);
      res.status(201).json({ record: savedDraft, guestTemporary: true });
    } catch (error) {
      if (error instanceof QuizAttemptValidationError) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error('[QuizAI][guest-attempt-save] Error:', error);
      res.status(500).json({ error: 'Không thể lưu tạm kết quả làm bài.' });
    }
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ user: await getRequestUser(req) });
    } catch (error) {
      console.error('[QuizAI][auth-session] Error:', error);
      res.status(500).json({ error: 'Không thể xác minh phiên đăng nhập.' });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body)) {
      res.status(400).json({ error: 'Thông tin đăng ký không hợp lệ.' });
      return;
    }

    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password =
      typeof body.password === 'string' ? normalizePasswordInput(body.password) : '';
    const requestedName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Mật khẩu cần có từ 8 đến 128 ký tự.' });
      return;
    }

    const user: AccountUser = applyAdminAllowlistRole({
      id: createAccountId(),
      email,
      displayName: (requestedName || email.split('@')[0]).slice(0, 191),
      role: 'user',
    });
    const token = createSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
    const guestIdFromReq =
      getGuestTokenFromRequest(req) ||
      (typeof body.guestToken === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(body.guestToken)
        ? body.guestToken
        : null);

    try {
      const passwordHash = await hashPassword(password);
      await createAccountWithSession(user, passwordHash, hashSessionToken(token), expiresAt);
      let merged = { mergedQuizzes: 0, mergedAttempts: 0 };
      if (guestIdFromReq) {
        merged = await mergeGuestDataToUser(guestIdFromReq, user.id);
      }
      setSessionCookie(req, res, token);
      res.status(201).json({ user, merged });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ER_DUP_ENTRY'
      ) {
        res.status(409).json({ error: 'Email này đã được đăng ký.' });
        return;
      }
      console.error('[QuizAI][auth-register] Error:', error);
      res.status(500).json({ error: 'Không thể tạo tài khoản lúc này.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body)) {
      res.status(400).json({ error: 'Thông tin đăng nhập không hợp lệ.' });
      return;
    }

    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password =
      typeof body.password === 'string' ? normalizePasswordInput(body.password) : '';
    if (!isValidEmail(email) || password.length === 0 || password.length > 128) {
      res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
      return;
    }

    const guestIdFromReq =
      getGuestTokenFromRequest(req) ||
      (typeof body.guestToken === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(body.guestToken)
        ? body.guestToken
        : null);

    try {
      const credentials = await getAccountCredentials(email);
      const passwordMatches = credentials
        ? await verifyPassword(password, credentials.passwordHash)
        : await verifyPassword(
            password,
            `scrypt$00000000000000000000000000000000$${'0'.repeat(128)}`
          );
      if (!credentials || !passwordMatches) {
        res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
        return;
      }
      if (credentials.user.status === 'banned') {
        res.status(403).json({
          error: 'Tài khoản của bạn đã bị khóa bởi quản trị viên.',
          code: 'ACCOUNT_BANNED',
        });
        return;
      }

      const resolvedUser = applyAdminAllowlistRole(credentials.user);
      const token = createSessionToken();
      const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
      await updateLastLogin(resolvedUser.id);
      await createAuthSession(resolvedUser.id, hashSessionToken(token), expiresAt);
      let merged = { mergedQuizzes: 0, mergedAttempts: 0 };
      if (guestIdFromReq) {
        merged = await mergeGuestDataToUser(guestIdFromReq, resolvedUser.id);
      }
      setSessionCookie(req, res, token);
      res.json({ user: resolvedUser, merged });
    } catch (error) {
      console.error('[QuizAI][auth-login] Error:', error);
      res.status(500).json({ error: 'Không thể đăng nhập lúc này.' });
    }
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body)) {
      res.status(400).json({ error: 'Yêu cầu không hợp lệ.' });
      return;
    }
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
      return;
    }

    try {
      const exists = await accountExistsByEmail(email);
      if (!exists) {
        res.status(404).json({
          error: 'Email này chưa được đăng ký.',
          code: 'EMAIL_NOT_FOUND',
        });
        return;
      }

      const code = createPasswordResetCode();
      const expiresAt = new Date(
        Date.now() + PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
      );
      await savePasswordResetCode(email, hashResetCode(code), expiresAt);
      const mail = await sendPasswordResetCodeEmail(
        email,
        code,
        PASSWORD_RESET_EXPIRY_MINUTES
      );

      if (!mail.delivered) {
        res.status(503).json({
          error:
            'Không thể gửi email xác thực. Vui lòng thử lại sau hoặc liên hệ quản trị viên.',
          code: 'EMAIL_DELIVERY_FAILED',
        });
        return;
      }

      res.json({
        ok: true,
        expiresInMinutes: PASSWORD_RESET_EXPIRY_MINUTES,
      });
    } catch (error) {
      console.error('[QuizAI][forgot-password] Error:', error);
      res.status(500).json({ error: 'Không thể gửi mã đặt lại mật khẩu lúc này.' });
    }
  });

  app.post('/api/auth/verify-reset-code', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body)) {
      res.status(400).json({ error: 'Yêu cầu không hợp lệ.' });
      return;
    }
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      res.status(400).json({
        error: 'Email hoặc mã xác thực không hợp lệ.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const record = await getPasswordResetCode(email);
      if (record.status === 'missing') {
        res.status(400).json({
          error: 'Không tìm thấy yêu cầu đặt lại mật khẩu. Vui lòng gửi lại mã.',
          code: 'RESET_NOT_FOUND',
        });
        return;
      }
      if (record.status === 'expired') {
        res.status(400).json({
          error: 'Mã xác thực đã hết hạn. Vui lòng yêu cầu mã mới.',
          code: 'RESET_CODE_EXPIRED',
        });
        return;
      }

      const expected = Buffer.from(record.codeHash, 'hex');
      const actual = Buffer.from(hashResetCode(code), 'hex');
      if (
        expected.length !== actual.length ||
        !timingSafeEqual(expected, actual)
      ) {
        res.status(400).json({
          error: 'Mã xác thực không đúng.',
          code: 'RESET_CODE_INVALID',
        });
        return;
      }

      res.json({ ok: true, email });
    } catch (error) {
      console.error('[QuizAI][verify-reset-code] Error:', error);
      res.status(500).json({ error: 'Không thể kiểm tra mã xác thực lúc này.' });
    }
  });

  app.post('/api/auth/reset-password', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body)) {
      res.status(400).json({ error: 'Yêu cầu không hợp lệ.' });
      return;
    }
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    const newPassword =
      typeof body.newPassword === 'string'
        ? normalizePasswordInput(body.newPassword)
        : '';

    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      res.status(400).json({
        error: 'Email hoặc mã xác thực không hợp lệ.',
        code: 'INVALID_INPUT',
      });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({
        error: 'Mật khẩu mới cần có từ 8 đến 128 ký tự.',
        code: 'INVALID_PASSWORD',
      });
      return;
    }

    try {
      const record = await getPasswordResetCode(email);
      if (record.status === 'missing') {
        res.status(400).json({
          error: 'Không tìm thấy yêu cầu đặt lại mật khẩu. Vui lòng gửi lại mã.',
          code: 'RESET_NOT_FOUND',
        });
        return;
      }
      if (record.status === 'expired') {
        res.status(400).json({
          error: 'Mã xác thực đã hết hạn. Vui lòng yêu cầu mã mới.',
          code: 'RESET_CODE_EXPIRED',
        });
        return;
      }

      const expected = Buffer.from(record.codeHash, 'hex');
      const actual = Buffer.from(hashResetCode(code), 'hex');
      if (
        expected.length !== actual.length ||
        !timingSafeEqual(expected, actual)
      ) {
        res.status(400).json({
          error: 'Mã xác thực không đúng.',
          code: 'RESET_CODE_INVALID',
        });
        return;
      }

      const passwordHash = await hashPassword(newPassword);
      const updated = await updateAccountPasswordHash(email, passwordHash);
      if (!updated) {
        res.status(404).json({
          error: 'Email này chưa được đăng ký.',
          code: 'EMAIL_NOT_FOUND',
        });
        return;
      }
      await deletePasswordResetCode(email);
      res.json({ ok: true });
    } catch (error) {
      console.error('[QuizAI][reset-password] Error:', error);
      res.status(500).json({ error: 'Không thể đặt lại mật khẩu lúc này.' });
    }
  });

  app.post('/api/auth/logout', async (req, res) => {
    try {
      const token = getSessionToken(req);
      if (token) await deleteAuthSession(hashSessionToken(token));
      clearSessionCookie(req, res);
      res.status(204).end();
    } catch (error) {
      console.error('[QuizAI][auth-logout] Error:', error);
      res.status(500).json({ error: 'Không thể đăng xuất lúc này.' });
    }
  });

  app.get('/api/attempts', async (req, res) => {
    try {
      const user = await getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Vui lòng đăng nhập để xem lịch sử làm bài.' });
        return;
      }
      res.set('Cache-Control', 'no-store');
      res.json({ attempts: await listQuizAttemptRecords(user.id) });
    } catch (error) {
      console.error('[QuizAI][attempts-list] Error:', error);
      res.status(500).json({ error: 'Không thể tải lịch sử làm bài.' });
    }
  });

  app.post('/api/attempts', async (req, res) => {
    try {
      const user = await getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Vui lòng đăng nhập trước khi lưu kết quả.' });
        return;
      }

      const body: unknown = req.body;
      if (
        !isObjectRecord(body) ||
        !isQuizAttemptPayload(body.attempt) ||
        (body.attemptType !== 'quiz' && body.attemptType !== 'review')
      ) {
        res.status(400).json({ error: 'Dữ liệu kết quả làm bài không hợp lệ.' });
        return;
      }

      let quizSet: QuizSet;
      let sourceAttemptId: string | undefined;
      if (body.attemptType === 'quiz') {
        if (!isQuizSetPayload(body.quizSet)) {
          res.status(400).json({ error: 'Thiếu bộ câu hỏi của lượt làm bài.' });
          return;
        }
        quizSet = body.quizSet;
      } else {
        sourceAttemptId =
          typeof body.sourceAttemptId === 'string' ? body.sourceAttemptId : undefined;
        if (!sourceAttemptId) {
          res.status(400).json({ error: 'Thiếu lượt thi gốc của bài ôn tập.' });
          return;
        }
        const sourceRecord = await getQuizAttemptRecord(user.id, sourceAttemptId);
        if (!sourceRecord || sourceRecord.attemptType !== 'quiz') {
          res.status(404).json({ error: 'Không tìm thấy lượt thi gốc trong tài khoản này.' });
          return;
        }
        quizSet = buildReviewQuizSet(sourceRecord.quizSet, sourceRecord.attempt);
        if (quizSet.questions.length === 0) {
          res.status(422).json({ error: 'Lượt thi gốc không có câu sai cần ôn tập.' });
          return;
        }
      }

      const attempt = scoreQuizAttempt(body.attempt, quizSet);
      const record: QuizAttemptRecord = {
        attempt,
        quizSet,
        attemptType: body.attemptType,
        sourceAttemptId,
      };
      const savedRecord = await saveQuizAttemptRecord(user.id, record);
      res.set('Cache-Control', 'no-store');
      res.status(201).json({ record: savedRecord });
    } catch (error) {
      if (error instanceof QuizAttemptValidationError) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error('[QuizAI][attempt-save] Error:', error);
      res.status(500).json({ error: 'Không thể lưu kết quả làm bài.' });
    }
  });

  app.get(
    '/api/quizzes/samples',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    const subject = typeof req.query.subject === 'string' ? req.query.subject.trim() : '';
    const grade = typeof req.query.grade === 'string' ? req.query.grade.trim() : '';
    if (!subject || !grade) {
      res.status(400).json({ error: 'Vui lòng chọn cả môn học và lớp.' });
      return;
    }
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ quizzes: await listSampleQuizzes(subject, grade) });
    } catch (error) {
      console.error('[QuizAI][sample-quizzes] Error:', error);
      res.status(500).json({ error: 'Không thể tải danh sách đề mẫu.' });
    }
  });

  app.get('/api/quizzes/:id/history', async (req, res) => {
    try {
      const history = await getQuizPublicHistory(req.params.id);
      if (!history) {
        res.status(404).json({ error: 'Không tìm thấy đề thi hoặc đề thi không công khai.' });
        return;
      }
      res.set('Cache-Control', 'no-store');
      res.json(history);
    } catch (error) {
      console.error('[QuizAI][quiz-history] Error:', error);
      res.status(500).json({ error: 'Không thể tải lịch sử lượt làm đề thi.' });
    }
  });

  app.get(
    '/api/quizzes/public',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    const subject = typeof req.query.subject === 'string' ? req.query.subject.trim() : '';
    const grade = typeof req.query.grade === 'string' ? req.query.grade.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    try {
      res.set('Cache-Control', 'no-store');
      res.json({
        quizzes: await listPublicQuizzes({
          subject: subject || undefined,
          grade: grade || undefined,
          search: search || undefined,
        }),
      });
    } catch (error) {
      console.error('[QuizAI][public-quizzes] Error:', error);
      res.status(500).json({ error: 'Không thể tải kho đề thi công khai.' });
    }
  });

  app.get(
    '/api/quizzes/public/:id',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    try {
      const quiz = await getPublicQuiz(req.params.id);
      if (!quiz) {
        res.status(404).json({ error: 'Không tìm thấy đề thi công khai.' });
        return;
      }
      res.set('Cache-Control', 'no-store');
      res.json({ quizSet: sanitizePublicQuiz(quiz) });
    } catch (error) {
      console.error('[QuizAI][public-quiz] Error:', error);
      res.status(500).json({ error: 'Không thể tải đề thi.' });
    }
  });

  app.post('/api/quizzes/:id/submit', async (req, res) => {
    try {
      const body: unknown = req.body;
      const user = await getRequestUser(req);
      if (!isObjectRecord(body) || !isQuizAttemptPayload(body.attempt)) {
        res.status(400).json({ error: 'Dữ liệu bài làm không hợp lệ.' });
        return;
      }
      const visitorId =
        typeof body.visitorId === 'string' &&
        /^[A-Za-z0-9-]{1,64}$/.test(body.visitorId)
          ? body.visitorId
          : null;
      if (!user && !visitorId) {
        res.status(400).json({ error: 'Thiếu mã khách truy cập để lưu bài làm.' });
        return;
      }
      if (body.attempt.quizId !== req.params.id) {
        res.status(400).json({ error: 'Lượt làm bài không khớp với đề thi.' });
        return;
      }
      const quizSet = await getPublicQuiz(req.params.id);
      if (!quizSet) {
        res.status(404).json({ error: 'Đề thi không còn được công khai.' });
        return;
      }
      const attempt = scoreQuizAttempt(body.attempt, quizSet);
      const record: QuizAttemptRecord = { attempt, quizSet, attemptType: 'quiz' };
      const savedRecord = await savePublicQuizAttempt(record, user?.id || null, visitorId);
      res.set('Cache-Control', 'no-store');
      res.status(201).json({ record: savedRecord });
    } catch (error) {
      if (error instanceof QuizAttemptValidationError) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error('[QuizAI][public-quiz-submit] Error:', error);
      res.status(500).json({ error: 'Không thể lưu kết quả làm bài.' });
    }
  });

  app.post('/api/quizzes', async (req, res) => {
    try {
      const user = await getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Vui lòng đăng nhập để lưu bộ đề.' });
        return;
      }
      const body: unknown = req.body;
      if (!isObjectRecord(body) || !isQuizSetPayload(body.quizSet)) {
        res.status(400).json({ error: 'Dữ liệu bộ đề không hợp lệ.' });
        return;
      }
      const quiz = await saveQuizForUser(body.quizSet, user.id);
      res.status(201).json({ quizSet: quiz });
    } catch (error) {
      if (error instanceof Error && error.message.includes('không thuộc tài khoản')) {
        res.status(409).json({ error: error.message });
        return;
      }
      console.error('[QuizAI][quiz-save] Error:', error);
      res.status(500).json({ error: 'Không thể lưu bộ đề.' });
    }
  });

  app.post('/api/admin/login', (req, res) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Yêu cầu không hợp lệ từ nguồn khác.' });
      return;
    }
    const body: unknown = req.body;
    if (!isObjectRecord(body)) {
      res.status(400).json({ error: 'Thông tin đăng nhập không hợp lệ.' });
      return;
    }
    const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!isValidEmail(email) || password.length === 0 || password.length > 128) {
      res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
      return;
    }
    const configuredEmail = process.env.ADMIN_EMAIL;
    const configuredPassword = process.env.ADMIN_PASSWORD;
    if (!configuredEmail || !configuredPassword) {
      console.error('[QuizAI][admin-login] ADMIN_EMAIL and ADMIN_PASSWORD must be configured.');
      res.status(503).json({ error: 'Thông tin đăng nhập quản trị chưa được cấu hình.' });
      return;
    }

    if (
      !matchesAdminCredential(email, normalizeEmail(configuredEmail)) ||
      !matchesAdminCredential(password, configuredPassword)
    ) {
      res.status(401).json({ error: 'Email hoặc mật khẩu không chính xác.' });
      return;
    }

    const token = createSessionToken();
    const expiresAtMs = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
    for (const [hash, session] of adminSessions) {
      if (session.expiresAtMs <= Date.now()) adminSessions.delete(hash);
    }
    adminSessions.set(hashSessionToken(token), { email, expiresAtMs });
    setAdminSessionCookie(req, res, token);
    res.set('Cache-Control', 'no-store');
    res.json({
      isAdmin: true,
      user: {
        id: 'fixed-admin',
        email: normalizeEmail(configuredEmail),
        displayName: 'QuizzAI Admin',
        role: 'admin',
      },
    });
  });

  app.use('/api/admin', requireAdminMiddleware);

  app.get('/api/admin/session', (req: AdminRequest, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ isAdmin: true, user: req.adminUser });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getAdminSessionToken(req);
    if (token) adminSessions.delete(hashSessionToken(token));
    clearAdminSessionCookie(req, res);
    res.status(204).end();
  });

  app.get(['/api/admin/overview', '/api/admin/stats'], async (_req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      const storageStatus = await verifyStorageConnection();
      const overview = await getAdminOverview();
      res.json({
        overview,
        storageMode: storageStatus.mode,
        ...overview,
      });
    } catch (error) {
      sendAdminJsonError(
        res,
        error,
        'admin-stats',
        'Không thể tải thống kê quản trị.'
      );
    }
  });

  app.get('/api/admin/users', async (_req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ users: await listAdminUsers() });
    } catch (error) {
      sendAdminJsonError(
        res,
        error,
        'admin-users',
        'Không thể tải danh sách tài khoản.'
      );
    }
  });

  app.patch('/api/admin/users/:id/status', async (req: AdminRequest, res) => {
    const body: unknown = req.body;
    if (
      !isObjectRecord(body) ||
      (body.status !== 'active' && body.status !== 'banned')
    ) {
      res.status(400).json({ error: 'Trạng thái tài khoản không hợp lệ (active | banned).' });
      return;
    }
    if (req.params.id === req.adminUser?.id && body.status === 'banned') {
      res.status(400).json({ error: 'Không thể tự khóa tài khoản quản trị đang đăng nhập.' });
      return;
    }
    try {
      const updated = await setUserStatus(req.params.id, body.status);
      if (!updated) {
        res.status(404).json({ error: 'Không tìm thấy tài khoản người dùng.' });
        return;
      }
      res.json({ ok: true, status: body.status });
    } catch (error) {
      console.error('[QuizAI][admin-user-status] Error:', error);
      res.status(500).json({ error: 'Không thể cập nhật trạng thái tài khoản.' });
    }
  });

  app.get('/api/admin/quizzes-stats', async (_req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ quizzes: await listAdminQuizStats() });
    } catch (error) {
      console.error('[QuizAI][admin-quizzes-stats] Error:', error);
      res.status(500).json({ error: 'Không thể tải thống kê đề thi.' });
    }
  });

  app.get('/api/admin/attempts', async (_req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ attempts: await listAdminAttempts() });
    } catch (error) {
      console.error('[QuizAI][admin-attempts] Error:', error);
      res.status(500).json({ error: 'Không thể tải lịch sử làm bài.' });
    }
  });

  app.patch('/api/admin/quizzes/:id/visibility', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body) || typeof body.isPublic !== 'boolean') {
      res.status(400).json({ error: 'Trạng thái hiển thị không hợp lệ.' });
      return;
    }
    try {
      if (!(await setQuizVisibility(req.params.id, body.isPublic))) {
        res.status(404).json({ error: 'Không tìm thấy đề thi.' });
        return;
      }
      res.status(204).end();
    } catch (error) {
      console.error('[QuizAI][admin-quiz-visibility] Error:', error);
      res.status(500).json({ error: 'Không thể cập nhật trạng thái đề thi.' });
    }
  });

  app.delete('/api/admin/quizzes/:id', async (req, res) => {
    try {
      if (!(await deleteQuiz(req.params.id))) {
        res.status(404).json({ error: 'Không tìm thấy đề thi.' });
        return;
      }
      res.status(204).end();
    } catch (error) {
      console.error('[QuizAI][admin-quiz-delete] Error:', error);
      res.status(500).json({ error: 'Không thể xóa đề thi.' });
    }
  });

  app.get('/api/admin/guests', async (req, res) => {
    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;
    try {
      res.set('Cache-Control', 'no-store');
      const result = await listAdminGuests({ limit, offset });
      res.json(result);
    } catch (error) {
      console.error('[QuizAI][admin-guests] Error:', error);
      res.status(500).json({ error: 'Không thể tải danh sách khách vãng lai.' });
    }
  });

  app.patch('/api/admin/guests/:guestId/block', async (req, res) => {
    const body: unknown = req.body;
    if (!isObjectRecord(body) || typeof body.isBlocked !== 'boolean') {
      res.status(400).json({ error: 'Trạng thái chặn không hợp lệ.' });
      return;
    }
    try {
      const updated = await setGuestBlocked(req.params.guestId, body.isBlocked);
      if (!updated) {
        res.status(404).json({ error: 'Không tìm thấy phiên khách.' });
        return;
      }
      res.status(204).end();
    } catch (error) {
      console.error('[QuizAI][admin-guest-block] Error:', error);
      res.status(500).json({ error: 'Không thể cập nhật trạng thái chặn khách.' });
    }
  });

  app.get('/api/admin/draft-questions', async (req, res) => {
    const statusParam = req.query.status;
    const statusFilter =
      statusParam === 'draft' || statusParam === 'approved' ? statusParam : 'all';
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ questions: await listAdminDraftQuestions(statusFilter) });
    } catch (error) {
      console.error('[QuizAI][admin-draft-questions] Error:', error);
      res.status(500).json({ error: 'Không thể tải danh sách câu hỏi chờ duyệt.' });
    }
  });

  app.post('/api/admin/draft-questions/:id/approve', async (req, res) => {
    try {
      const result = await approveDraftQuestion(req.params.id);
      if (!result) {
        res.status(404).json({ error: 'Không tìm thấy câu hỏi cần duyệt.' });
        return;
      }
      res.json({ ok: true, publishedQuizId: result.publishedQuizId });
    } catch (error) {
      console.error('[QuizAI][admin-draft-approve] Error:', error);
      res.status(500).json({ error: 'Không thể duyệt câu hỏi.' });
    }
  });

  app.delete('/api/admin/draft-questions/:id', async (req, res) => {
    try {
      const ok = await deleteDraftQuestion(req.params.id);
      if (!ok) {
        res.status(404).json({ error: 'Không tìm thấy câu hỏi cần xóa.' });
        return;
      }
      res.status(204).end();
    } catch (error) {
      console.error('[QuizAI][admin-draft-delete] Error:', error);
      res.status(500).json({ error: 'Không thể xóa câu hỏi.' });
    }
  });

  // POST /api/documents/extract
  // Safe extraction for DOCX (via mammoth), PDF (via pdf-parse), and TXT
  app.post('/api/documents/extract', async (req, res) => {
    try {
      const { fileBase64, fileName, fileType } = req.body;
      if (!fileBase64 || typeof fileBase64 !== 'string') {
        res.status(400).json({ error: 'Missing fileBase64 payload' });
        return;
      }

      // Convert base64 to buffer
      const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');

      const result = await extractTextFromBuffer(
        buffer,
        fileName || 'TaiLieu.docx',
        fileType
      );

      res.json(result);
    } catch (err: any) {
      console.error('Error extracting document text:', err);
      res.status(500).json({
        extractionStatus: 'failed',
        error: err.message || 'Lỗi khi trích xuất tài liệu',
      });
    }
  });

  // POST /api/documents/print-html
  // Tạo bản in HTML chuyên nghiệp cho tài liệu trong kho
  app.post('/api/documents/print-html', (req, res) => {
    try {
      const { document, uploadDate } = req.body;
      if (!document) {
        res.status(400).json({ error: 'Missing document payload' });
        return;
      }

      const html = generateDocumentPrintHTML(document, { uploadDate });
      res.json({ html });
    } catch (err: any) {
      console.error('Error generating document print HTML:', err);
      res.status(500).json({ error: err.message || 'Failed to generate document print HTML' });
    }
  });

  // POST /api/documents/process
  // Trích xuất cấu trúc tài liệu, chapters, sections, chunks, knowledge units
  app.post('/api/documents/process', async (req, res) => {
    try {
      const { text, fileName, fileType, fileSize } = req.body;
      if (!text || typeof text !== 'string') {
        res.status(400).json({ error: 'Missing document text content' });
        return;
      }

      // Safeguard against raw binary DOCX strings
      if (isBinaryZipOrDocx(text)) {
        res.status(400).json({
          error:
            'Tài liệu nhận được chứa chuỗi nhị phân ZIP/DOCX (PK.../[Content_Types].xml). Vui lòng trích xuất qua endpoint /api/documents/extract trước khi xử lý.',
        });
        return;
      }

      const docSource = await processDocument(
        text,
        fileName || 'TaiLieu.pdf',
        fileType || 'pdf',
        fileSize || '1.8 MB'
      );

      res.json(docSource);
    } catch (err: any) {
      console.error('Error processing document:', err);
      res.status(500).json({ error: err.message || 'Failed to process document' });
    }
  });

  // POST /api/quizzes/generate
  // Tạo đề từ tài liệu đã tải — user không giới hạn; guest trong quota hằng ngày (vẫn lưu server)
  app.post(
    '/api/quizzes/generate',
    attachActorMiddleware,
    enforceGuestGenerationQuota,
    async (req: ActorRequest, res) => {
      try {
        const {
          document,
          numQuestions,
          difficulty,
          cognitiveDistribution,
          customMatrix,
          focusChapterTitle,
          strictSourceOnly,
        } = req.body;
        if (!document || !document.rawText) {
          res.status(400).json({ error: 'Invalid document payload' });
          return;
        }

        if (
          cognitiveDistribution !== undefined &&
          !isValidCognitiveLevelDistribution(cognitiveDistribution)
        ) {
          res.status(400).json({
            error:
              'Phân bổ mức độ phải là số nguyên không âm, có tổng từ 1 đến 50 câu hỏi.',
            code: 'INVALID_COGNITIVE_DISTRIBUTION',
          });
          return;
        }

        if (focusChapterTitle !== undefined && typeof focusChapterTitle !== 'string') {
          res.status(400).json({
            error: 'Tên chương cần lọc phải là chuỗi hợp lệ.',
            code: 'INVALID_CHAPTER_SCOPE',
          });
          return;
        }

        const questionCount = cognitiveDistribution
          ? getCognitiveQuestionCount(cognitiveDistribution)
          : Math.max(1, Math.min(50, Number(numQuestions) || 10));
        if (
          cognitiveDistribution &&
          numQuestions !== undefined &&
          Number(numQuestions) !== questionCount
        ) {
          res.status(400).json({
            error: 'Tổng số câu không khớp với tổng phân bổ các mức độ.',
            code: 'COGNITIVE_DISTRIBUTION_TOTAL_MISMATCH',
          });
          return;
        }
        const diffLevel = difficulty || 'medium';

        // Nếu client gửi rawText nhưng thiếu chunks (bỏ qua bước process),
        // tự lập chỉ mục nguồn để validation gắn nguồn không loại hết câu hỏi.
        let documentForGenerate = document;
        const hasChunks = Array.isArray(document.chunks) && document.chunks.length > 0;
        if (!hasChunks && typeof document.rawText === 'string' && document.rawText.trim()) {
          documentForGenerate = await processDocument(
            document.rawText,
            String(document.fileName || document.title || 'document.txt'),
            String(document.fileType || 'txt'),
            String(document.fileSize || '1 KB')
          );
        }

        const result = await generateExamWithAI({
          document: documentForGenerate,
          numQuestions: questionCount,
          difficulty: diffLevel,
          cognitiveDistribution,
          customMatrix,
          focusChapterTitle: focusChapterTitle || undefined,
          strictSourceOnly: strictSourceOnly !== false,
        });

        const actor = req.actor!;
        if (result.questions.length > 0) {
          if (actor.type === 'guest') {
            await incrementGuestGenerationCount(actor.guestId);
          }
          await saveDraftQuestionsFromQuiz({
            quizId: null,
            quizTitle: String(document.fileName || document.title || 'Đề thi tài liệu'),
            subject: 'Khác',
            grade: 'Chưa phân loại',
            questions: result.questions,
            creatorType: actor.type,
            creatorId: actor.type === 'user' ? actor.userId : actor.guestId,
          });
        }

        res.json(result);
      } catch (err: any) {
        console.error('Error generating exam:', err);
        const status = err instanceof SourceGroundingError ? err.statusCode : 500;
        res.status(status).json({
          error: err.message || 'Failed to generate exam',
          code: err instanceof SourceGroundingError ? err.code : 'GENERATE_EXAM_ERROR',
        });
      }
    }
  );

  // POST /api/quizzes/matrix
  // Tạo ma trận đề tham khảo theo danh sách chương
  app.post('/api/quizzes/matrix', (req, res) => {
    try {
      const { chapters, totalQuestions, difficulty } = req.body;
      if (!chapters || !Array.isArray(chapters)) {
        res.status(400).json({ error: 'Chapters array is required' });
        return;
      }

      const matrix = buildExamMatrix(chapters, Number(totalQuestions) || 10, difficulty || 'medium');
      res.json(matrix);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /api/questions/regenerate
  // Tạo lại một câu hỏi cụ thể — yêu cầu đăng nhập
  app.post(
    '/api/questions/regenerate',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    try {
      const { document, knowledgeUnitName, questionNumber, difficulty } = req.body;
      if (!document || !knowledgeUnitName) {
        res.status(400).json({ error: 'Missing document or knowledge unit name' });
        return;
      }

      const regenerated = await regenerateSingleQuestion(
        document,
        knowledgeUnitName,
        Number(questionNumber) || 1,
        difficulty || 'medium'
      );

      res.json(regenerated);
    } catch (err: any) {
      console.error('Error regenerating question:', err);
      res.status(500).json({ error: err.message || 'Failed to regenerate question' });
    }
  });

  // POST /api/questions/practice
  // Flow học lại: tạo 3-5 câu luyện tập — yêu cầu đăng nhập
  app.post(
    '/api/questions/practice',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    try {
      const { document, knowledgeUnitName, count } = req.body;
      if (!document || !knowledgeUnitName) {
        res.status(400).json({ error: 'Missing document or knowledge unit' });
        return;
      }

      const practiceQuestions = await generatePracticeQuestions(
        document,
        knowledgeUnitName,
        Number(count) || 3
      );

      res.json(practiceQuestions);
    } catch (err: any) {
      console.error('Error generating practice questions:', err);
      res.status(500).json({ error: err.message || 'Failed to generate practice questions' });
    }
  });

  app.post(
    '/api/questions/tikz-preview',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    const tikzCode = req.body?.tikzCode;
    if (typeof tikzCode !== 'string') {
      res.status(400).json({ error: 'Thiếu mã TikZ.' });
      return;
    }

    try {
      const svg = await renderTikzPreview(tikzCode);
      res.json({ svg });
    } catch (error) {
      if (error instanceof TikzPreviewError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }

      console.error('Error rendering TikZ preview:', error);
      res.status(500).json({ error: 'Không thể dựng hình TikZ.' });
    }
  });

  // POST /api/quizzes/export
  // Xuất đề thi giấy chuẩn trường đại học / THPT (HTML / PDF print)
  app.post('/api/quizzes/export', (req, res) => {
    try {
      const { quizSet, config } = req.body;
      if (!quizSet || !quizSet.questions) {
        res.status(400).json({ error: 'Missing quizSet data' });
        return;
      }

      const html = generatePaperExamHTML(quizSet, config || {});
      res.json({ html });
    } catch (err: any) {
      console.error('Error exporting exam:', err);
      res.status(500).json({ error: err.message || 'Failed to export exam' });
    }
  });

  // POST /api/quizzes/export-docx
  // Xuất đề thi dạng Microsoft Word .docx thực thụ bằng thư viện docx
  app.post('/api/quizzes/export-docx', async (req, res) => {
    try {
      const { quizSet, config } = req.body;
      if (!quizSet || !quizSet.questions) {
        res.status(400).json({ error: 'Missing quizSet data' });
        return;
      }

      const docxBuffer = await generatePaperExamDOCX(quizSet, config || {});
      const examCode = config?.examCode || '001';
      const safeFilename = `DeThi_${examCode}.docx`;

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.send(docxBuffer);
    } catch (err: any) {
      console.error('Error exporting docx exam:', err);
      res.status(500).json({ error: err.message || 'Failed to export DOCX exam' });
    }
  });

  // ==========================================
  // AI_TEXT PIPELINE API ENDPOINTS
  // ==========================================

  // Step 2: Parse natural language request into normalized quiz specification
  app.post(
    ['/api/ai/parse-request', '/api/ai/parse-request/'],
    attachActorMiddleware,
    requireRegisteredUser,
    async (req: ActorRequest, res) => {
      try {
        const { rawPrompt, quizTitle, difficultyMode } = req.body || {};
        const parsed = await parseUserRequest({
          rawPrompt,
          quizTitle,
          difficultyMode,
        });
        res.json(parsed);
      } catch (err: any) {
        const status = err instanceof AiServiceError ? err.statusCode : 500;
        console.error('[QuizAI][parse-request] Error:', err);
        res.status(status).json({
          error: err.message || 'Không thể phân tích yêu cầu tạo đề.',
          code: err instanceof AiServiceError ? err.code : 'PARSE_ERROR',
          step: err instanceof AiServiceError ? err.step : 'parse-request',
        });
      }
    }
  );

  // Step 3: Build learning knowledge content (Web Research -> Fallback AI Synthesis)
  // Supports both SSE real-time step streaming (Accept: text/event-stream or body.stream=true) and JSON
  app.post(
    ['/api/ai/build-knowledge', '/api/ai/build-knowledge/'],
    attachActorMiddleware,
    requireRegisteredUser,
    async (req: ActorRequest, res) => {
    const wantsStream =
      req.body?.stream === true ||
      (req.headers.accept || '').includes('text/event-stream');

    const { request: parsedRequest } = req.body || {};
    if (!parsedRequest || !parsedRequest.topic) {
      res.status(400).json({
        error: 'Thiếu thông tin yêu cầu đã phân tích (request.topic).',
        code: 'INVALID_REQUEST',
        step: 'build-knowledge',
      });
      return;
    }

    const knowledgeAreas = normalizeKnowledgeAreas(parsedRequest.knowledgeAreas);
    if (knowledgeAreas.length === 0) {
      res.status(400).json({
        error: 'Vui lòng cung cấp ít nhất một mảng kiến thức.',
        code: 'INVALID_KNOWLEDGE_AREAS',
        step: 'build-knowledge',
      });
      return;
    }
    const buildRequest = {
      ...parsedRequest,
      knowledgeAreas,
      focusChapters: knowledgeAreas,
    };

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const sendEvent = (eventName: string, data: unknown) => {
        res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      try {
        const pkg = await buildKnowledgeContent(buildRequest, (stepEvent) => {
          sendEvent('progress', stepEvent);
        });
        sendEvent('result', pkg);
        res.end();
      } catch (err: any) {
        const status = err instanceof AiServiceError ? err.statusCode : 500;
        console.error('[QuizAI][build-knowledge][stream] Error:', err);
        sendEvent('error', {
          statusCode: status,
          error: err.message || 'Không thể xây dựng nội dung học tập.',
          code: err instanceof AiServiceError ? err.code : 'BUILD_KNOWLEDGE_ERROR',
          step: err instanceof AiServiceError ? err.step : 'build-knowledge',
        });
        res.end();
      }
      return;
    }

    try {
      const pkg = await buildKnowledgeContent(buildRequest);
      res.json(pkg);
    } catch (err: any) {
      const status = err instanceof AiServiceError ? err.statusCode : 500;
      console.error('[QuizAI][build-knowledge] Error:', err);
      res.status(status).json({
        error: err.message || 'Không thể xây dựng nội dung học tập.',
        code: err instanceof AiServiceError ? err.code : 'BUILD_KNOWLEDGE_ERROR',
        step: err instanceof AiServiceError ? err.step : 'build-knowledge',
      });
    }
  });

  // Step 4: Retrieve knowledge preview by ID — yêu cầu đăng nhập
  app.get(
    '/api/ai/knowledge-preview/:id',
    attachActorMiddleware,
    requireRegisteredUser,
    async (req, res) => {
    try {
      const pkg = await getKnowledgePackage(req.params.id);
      if (!pkg) {
        res.status(404).json({ error: 'Không tìm thấy nội dung học tập.' });
        return;
      }
      res.json(pkg);
    } catch (error) {
      console.error('[QuizAI][knowledge-preview] Error:', error);
      res.status(500).json({ error: 'Không thể tải nội dung học tập.' });
    }
  });

  // Step 5 & 6: Generate questions from confirmed knowledge — chỉ tài khoản đã đăng nhập
  app.post(
    ['/api/ai/generate-from-knowledge', '/api/ai/generate-from-knowledge/'],
    attachActorMiddleware,
    requireRegisteredUser,
    async (req: ActorRequest, res) => {
      const actor = req.actor!;
      const wantsStream =
        req.body?.stream === true ||
        (req.headers.accept || '').includes('text/event-stream');

      const { knowledgePackageId, editedMarkdown, editedChapters, editedRequest } =
        req.body || {};

      if (!knowledgePackageId) {
        res.status(400).json({
          error: 'Thiếu mã nội dung học tập (knowledgePackageId).',
          code: 'MISSING_KNOWLEDGE_ID',
          step: 'generate-from-knowledge',
        });
        return;
      }

      const executeGeneration = async (
        onProgress?: (ev: any) => void
      ): Promise<QuizSet> => {
        const confirmedPkg = await updateKnowledgePackageFromUserEdit(knowledgePackageId, {
          chapters: editedChapters,
          compiledMarkdown: editedMarkdown,
          request: editedRequest,
        });

        const { matrix, questions, warning } = await generateAndValidateWithRepair(
          confirmedPkg,
          onProgress
        );

        onProgress?.({
          step: 'saving',
          status: 'running',
          message:
            actor.type === 'user'
              ? 'Đang lưu bộ đề, đáp án, nội dung học tập và nguồn tham khảo...'
              : 'Đang hoàn tất bộ đề dùng thử cho Khách...',
          timestamp: new Date().toISOString(),
        });

        const quizSet: QuizSet = {
          id: `quiz-ai-${Date.now()}`,
          title: confirmedPkg.request.quizTitle,
          documentId: confirmedPkg.documentSource.id,
          documentName: confirmedPkg.documentSource.fileName,
          documentExcerpt: confirmedPkg.compiledMarkdown.slice(0, 200),
          createdAt: new Date().toISOString(),
          totalQuestions: questions.length,
          generationWarning: warning,
          recommendedMinutes: Math.max(5, Math.round(questions.length * 1.5)),
          difficulty: confirmedPkg.request.difficultyMode,
          questionType: 'multiple_choice',
          quizStyle: 'standard',
          matrix,
          chapters: confirmedPkg.documentSource.chapters,
          knowledgeUnits: confirmedPkg.documentSource.knowledgeUnits,
          questions,
          rawDocumentText: confirmedPkg.compiledMarkdown,
          originType: 'AI_TEXT',
          aiRequest: confirmedPkg.request,
          knowledgePackageId: confirmedPkg.id,
          contentOrigin: confirmedPkg.contentOrigin,
          originNotice: confirmedPkg.originNotice,
          freshnessWarning: confirmedPkg.freshnessWarning,
          webSources: confirmedPkg.webSources,
          compiledKnowledgeText: confirmedPkg.compiledMarkdown,
          subject: confirmedPkg.request.subject || 'Khác',
          grade: confirmedPkg.request.audience || 'Chưa phân loại',
        };

        if (actor.type === 'user') {
          await saveQuizAndSources(quizSet, confirmedPkg, actor.userId);
        } else {
          await incrementGuestGenerationCount(actor.guestId);
          await saveGuestQuizDraft(quizSet, actor.guestId);
        }

        await saveDraftQuestionsFromQuiz({
          quizId: quizSet.id,
          quizTitle: quizSet.title,
          subject: quizSet.subject || 'Khác',
          grade: quizSet.grade || 'Chưa phân loại',
          questions: quizSet.questions,
          creatorType: actor.type,
          creatorId: actor.type === 'user' ? actor.userId : actor.guestId,
        });

        onProgress?.({
          step: 'saving',
          status: 'completed',
          message:
            actor.type === 'user'
              ? `Đã lưu thành công bộ đề "${quizSet.title}" (${quizSet.totalQuestions} câu).`
              : `Đã tạo bộ đề dùng thử "${quizSet.title}" (${quizSet.totalQuestions} câu). Đăng nhập để lưu vĩnh viễn.`,
          timestamp: new Date().toISOString(),
        });

        return quizSet;
      };

      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        const sendEvent = (eventName: string, data: unknown) => {
          res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
        };

        try {
          const quizSet = await executeGeneration((stepEvent) => {
            sendEvent('progress', stepEvent);
          });
          sendEvent('result', quizSet);
          res.end();
        } catch (err: any) {
          const status = err instanceof AiServiceError ? err.statusCode : 500;
          console.error('[QuizAI][generate-from-knowledge][stream] Error:', err);
          sendEvent('error', {
            statusCode: status,
            error: err.message || 'Không thể tạo bộ đề trắc nghiệm.',
            code: err instanceof AiServiceError ? err.code : 'GENERATE_ERROR',
            step: err instanceof AiServiceError ? err.step : 'generate-from-knowledge',
          });
          res.end();
        }
        return;
      }

      try {
        const quizSet = await executeGeneration();
        res.json(quizSet);
      } catch (err: any) {
        const status = err instanceof AiServiceError ? err.statusCode : 500;
        console.error('[QuizAI][generate-from-knowledge] Error:', err);
        res.status(status).json({
          error: err.message || 'Không thể tạo bộ đề trắc nghiệm.',
          code: err instanceof AiServiceError ? err.code : 'GENERATE_ERROR',
          step: err instanceof AiServiceError ? err.step : 'generate-from-knowledge',
        });
      }
    }
  );

  // List saved AI_TEXT quizzes
  app.get('/api/quizzes', async (req, res) => {
    try {
      const user = await getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Vui lòng đăng nhập để xem bộ đề đã lưu.' });
        return;
      }
      res.set('Cache-Control', 'no-store');
      res.json({ quizzes: await listQuizzes(user.id) });
    } catch (error) {
      console.error('[QuizAI][quizzes] Error:', error);
      res.status(500).json({ error: 'Không thể tải danh sách bộ đề.' });
    }
  });

  // Get single quiz by ID
  app.get('/api/quizzes/:id', async (req, res) => {
    try {
      const user = await getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Vui lòng đăng nhập để xem bộ đề.' });
        return;
      }
      const quiz = await getQuizById(req.params.id, user.id);
      if (!quiz) {
        res.status(404).json({ error: 'Không tìm thấy bộ đề.' });
        return;
      }
      res.json(quiz);
    } catch (error) {
      console.error('[QuizAI][quiz] Error:', error);
      res.status(500).json({ error: 'Không thể tải bộ đề.' });
    }
  });

  // Get quiz sources & knowledge links
  app.get(['/api/quizzes/:id/sources', '/api/quizzes/:id/sources/'], async (req, res) => {
    try {
      const user = await getRequestUser(req);
      if (!user) {
        res.status(401).json({ error: 'Vui lòng đăng nhập để xem nguồn bộ đề.' });
        return;
      }
      const sources = await getQuizSources(req.params.id, user.id);
      if (!sources) {
        res.status(404).json({ error: 'Không tìm thấy nguồn của bộ đề.' });
        return;
      }
      res.json(sources);
    } catch (error) {
      console.error('[QuizAI][quiz-sources] Error:', error);
      res.status(500).json({ error: 'Không thể tải nguồn của bộ đề.' });
    }
  });

  // GDPT 2018 Question Bank Generator (Single & Batch Multi-Chapter, supports Guest Mode rate limit)
  app.post(
    ['/api/ai/gdpt-generate', '/api/ai/gdpt-generate/'],
    attachActorMiddleware,
    requireRegisteredUser,
    async (req: ActorRequest, res) => {
      const actor = req.actor!;
      const wantsStream =
        req.body?.stream === true ||
        (req.headers.accept || '').includes('text/event-stream');

      const body = isObjectRecord(req.body) ? req.body : {};
      const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
      const grade =
        typeof body.grade === 'string'
          ? body.grade.trim()
          : typeof body.grade === 'number'
            ? String(body.grade)
            : '';
      const mode = body.mode === 'batch' ? 'batch' : 'single';
      const rawChapters = Array.isArray(body.chapters)
        ? body.chapters.filter((c): c is string => typeof c === 'string')
        : typeof body.chapter === 'string'
          ? [body.chapter]
          : [];
      const questionsPerChapter = Number(body.questionsPerChapter) || 10;

      if (!subject || !grade || rawChapters.length === 0) {
        res.status(400).json({
          error: 'Vui lòng cung cấp đầy đủ Môn học, Khối lớp và Chương/Chủ đề.',
          code: 'INVALID_GDPT_INPUT',
          step: 'gdpt-generate',
        });
        return;
      }

      const input = {
        subject,
        grade,
        mode,
        chapters: rawChapters,
        questionsPerChapter,
      } as const;

      if (!getConfiguredApiKey()) {
        res.status(503).json({
          error: 'Chưa cấu hình API Key Gemini trên máy chủ. Vui lòng thiết lập GEMINI_API_KEY.',
          code: 'MISSING_API_KEY',
          step: 'gdpt-generate',
        });
        return;
      }

      const recordGdptResult = async (result: Awaited<ReturnType<typeof generateGdptQuestions>>) => {
        if (result.quizSet && result.quizSet.questions.length > 0) {
          if (actor.type === 'guest') {
            await incrementGuestGenerationCount(actor.guestId);
            await saveGuestQuizDraft(result.quizSet, actor.guestId);
          } else {
            // Đăng nhập: lưu vào bộ đề cá nhân (quizai_quizzes) để hiện trong "Bộ câu hỏi".
            await saveQuizForUser(result.quizSet, actor.userId);
          }
          await saveDraftQuestionsFromQuiz({
            quizId: result.quizSet.id,
            quizTitle: result.quizSet.title,
            subject,
            grade: `Lớp ${grade}`,
            questions: result.quizSet.questions,
            creatorType: actor.type,
            creatorId: actor.type === 'user' ? actor.userId : actor.guestId,
          });
        }
      };

      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        const abortController = new AbortController();
        res.once('close', () => {
          if (!res.writableEnded) abortController.abort();
        });

        const sendEvent = (eventName: string, data: unknown) => {
          if (!res.destroyed && !res.writableEnded) {
            res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
          }
        };

        try {
          const result = await generateGdptQuestions(input, (stepEvent) => {
            sendEvent('progress', stepEvent);
          }, abortController.signal);
          await recordGdptResult(result);
          sendEvent('result', result);
          res.end();
        } catch (err: any) {
          if (abortController.signal.aborted || res.destroyed) return;
          const status = err instanceof AiServiceError ? err.statusCode : 500;
          console.error('[QuizAI][gdpt-generate][stream] Error:', err);
          sendEvent('error', {
            statusCode: status,
            error: err.message || 'Không thể tạo câu hỏi GDPT 2018.',
            code: err instanceof AiServiceError ? err.code : 'GDPT_GENERATE_ERROR',
            step: err instanceof AiServiceError ? err.step : 'gdpt-generate',
          });
          res.end();
        }
        return;
      }

      try {
        const result = await generateGdptQuestions(input);
        await recordGdptResult(result);
        res.json(result);
      } catch (err: any) {
        const status = err instanceof AiServiceError ? err.statusCode : 500;
        console.error('[QuizAI][gdpt-generate] Error:', err);
        res.status(status).json({
          error: err.message || 'Không thể tạo câu hỏi GDPT 2018.',
          code: err instanceof AiServiceError ? err.code : 'GDPT_GENERATE_ERROR',
          step: err instanceof AiServiceError ? err.step : 'gdpt-generate',
        });
      }
    }
  );

  // Ensure unknown /api/* routes always return JSON 404 instead of HTML
  app.all('/api/*', (req, res) => {
    res.status(404).json({
      error: `Không tìm thấy API endpoint: ${req.method} ${req.path}`,
      code: 'API_NOT_FOUND',
    });
  });

  // Ensure unexpected API errors (e.g., invalid JSON body or unhandled throws) always return JSON
  app.use(
    '/api',
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error('[QuizAI][api-error-middleware]', err);
      const statusCode =
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        typeof (err as Record<string, unknown>).status === 'number'
          ? ((err as Record<string, unknown>).status as number)
          : 500;
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Lỗi máy chủ nội bộ khi xử lý API.';
      res.status(statusCode).json({
        error: message,
        code: statusCode === 400 ? 'INVALID_REQUEST_PAYLOAD' : 'INTERNAL_API_ERROR',
      });
    }
  );

  // ==========================================
  // VITE & STATIC SERVING
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    let viteInstance: Awaited<ReturnType<typeof createViteServer>> | null = null;
    let vitePromise: Promise<Awaited<ReturnType<typeof createViteServer>>> | null = null;

    app.use((req, res, next) => {
      if (viteInstance) {
        return viteInstance.middlewares(req, res, next);
      }
      if (!vitePromise) {
        return next();
      }
      vitePromise
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });

    const httpServer = app.listen(PORT, '0.0.0.0', () => {
      console.log(`QuizAI server running on http://localhost:${PORT}`);
    });

    vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    }).then((vite) => {
      viteInstance = vite;
      return vite;
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`QuizAI server running on http://localhost:${PORT}`);
    });
  }
}

startServer().catch((error) => {
  console.error('[QuizAI] Server startup failed:', error);
  process.exitCode = 1;
});
