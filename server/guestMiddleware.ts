import { randomUUID } from 'node:crypto';
import type express from 'express';
import { AccountUser } from '../src/types';
import { hashSessionToken, SESSION_MAX_AGE_SECONDS } from './auth';
import {
  getAccountForSession,
  GUEST_DAILY_GENERATION_LIMIT,
  GuestSessionInfo,
  touchGuestSession,
} from './storage';

const GUEST_TOKEN_REGEX = /^[A-Za-z0-9-]{8,64}$/;

export type RequestActor =
  | {
      type: 'user';
      userId: string;
      user: AccountUser;
      guestId: string | null;
    }
  | {
      type: 'guest';
      guestId: string;
      sessionInfo: GuestSessionInfo;
    };

export interface ActorRequest extends express.Request {
  actor?: RequestActor;
}

export function getAdminEmailAllowlist(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function applyAdminAllowlistRole(user: AccountUser): AccountUser {
  const allowlist = getAdminEmailAllowlist();
  if (allowlist.has(user.email.trim().toLowerCase())) {
    return { ...user, role: 'admin' };
  }
  return user;
}

export function isHttpsRequest(req: express.Request): boolean {
  return (
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production'
  );
}

function readCookieValue(req: express.Request, name: string): string | null {
  const prefix = `${name}=`;
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

export function getSessionTokenFromRequest(req: express.Request): string | null {
  return readCookieValue(req, 'quizai_session');
}

export function getGuestTokenFromRequest(req: express.Request): string | null {
  const headerToken = req.get('x-guest-token')?.trim();
  if (headerToken && GUEST_TOKEN_REGEX.test(headerToken)) {
    return headerToken;
  }
  const cookieToken = readCookieValue(req, 'quizai_guest_token')?.trim();
  if (cookieToken && GUEST_TOKEN_REGEX.test(cookieToken)) {
    return cookieToken;
  }
  return null;
}

export function setGuestTokenCookie(
  req: express.Request,
  res: express.Response,
  guestId: string
): void {
  const cookieAttrs = isHttpsRequest(req)
    ? '; SameSite=None; Secure; Partitioned'
    : '; SameSite=Lax';
  res.append(
    'Set-Cookie',
    `quizai_guest_token=${encodeURIComponent(guestId)}; HttpOnly${cookieAttrs}; Path=/; Max-Age=${SESSION_MAX_AGE_SECONDS}`
  );
}

export async function resolveRequestActor(
  req: express.Request,
  res?: express.Response
): Promise<RequestActor> {
  const sessionToken = getSessionTokenFromRequest(req);
  const existingGuestId = getGuestTokenFromRequest(req);

  if (sessionToken) {
    const rawUser = await getAccountForSession(hashSessionToken(sessionToken));
    if (rawUser) {
      const user = applyAdminAllowlistRole(rawUser);
      return {
        type: 'user',
        userId: user.id,
        user,
        guestId: existingGuestId,
      };
    }
  }

  let guestId = existingGuestId;
  if (!guestId) {
    guestId = randomUUID();
    if (res) {
      setGuestTokenCookie(req, res, guestId);
    }
  } else if (res && !readCookieValue(req, 'quizai_guest_token')) {
    setGuestTokenCookie(req, res, guestId);
  }

  const sessionInfo = await touchGuestSession(guestId, req.get('user-agent') || '');
  return {
    type: 'guest',
    guestId,
    sessionInfo,
  };
}

export async function attachActorMiddleware(
  req: ActorRequest,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  try {
    req.actor = await resolveRequestActor(req, res);
    next();
  } catch (error) {
    console.error('[QuizAI][actor-middleware] Error:', error);
    res.status(500).json({ error: 'Không thể xác định phiên làm việc.' });
  }
}

/**
 * Guest policy:
 * - Allowed: upload/process documents + generate quiz FROM uploaded document (quota).
 * - Blocked: AI-request flow, question bank / sample / public catalog → requireRegisteredUser.
 */
export const GUEST_LOGIN_REQUIRED_MESSAGE =
  'Khách vãng lai không dùng được tính năng yêu cầu AI hoặc ngân hàng câu hỏi. Vui lòng đăng nhập.';

/**
 * Require a registered (logged-in) user. Guests receive 403 LOGIN_REQUIRED.
 * Use on AI-request, GDPT bank, samples, and public quiz-bank endpoints.
 */
export async function requireRegisteredUser(
  req: ActorRequest,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  try {
    const actor = req.actor || (await resolveRequestActor(req, res));
    req.actor = actor;

    if (actor.type === 'user') {
      next();
      return;
    }

    if (actor.sessionInfo.isBlocked) {
      res.status(403).json({
        error:
          'Phiên khách của bạn đã bị tạm khóa do dấu hiệu spam. Vui lòng đăng nhập hoặc liên hệ quản trị viên.',
        code: 'GUEST_BLOCKED',
      });
      return;
    }

    res.status(403).json({
      error: GUEST_LOGIN_REQUIRED_MESSAGE,
      code: 'LOGIN_REQUIRED',
      permissions: {
        canUploadDocuments: true,
        canGenerateFromDocument: true,
        canUseAi: false,
        canUseQuestionBank: false,
      },
    });
  } catch (error) {
    console.error('[QuizAI][require-registered-user] Error:', error);
    res.status(500).json({ error: 'Không thể kiểm tra quyền truy cập.' });
  }
}

/**
 * Allow guests to generate quizzes from uploaded documents within daily quota.
 * Still blocks blocked guest sessions.
 */
export async function enforceGuestGenerationQuota(
  req: ActorRequest,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  try {
    const actor = req.actor || (await resolveRequestActor(req, res));
    req.actor = actor;

    if (actor.type === 'user') {
      next();
      return;
    }

    if (actor.sessionInfo.isBlocked) {
      res.status(403).json({
        error:
          'Phiên khách của bạn đã bị tạm khóa do dấu hiệu spam. Vui lòng đăng nhập hoặc liên hệ quản trị viên.',
        code: 'GUEST_BLOCKED',
      });
      return;
    }

    if (actor.sessionInfo.dailyGeneratedCount >= GUEST_DAILY_GENERATION_LIMIT) {
      res.status(429).json({
        error: `Bạn đã dùng hết ${GUEST_DAILY_GENERATION_LIMIT} lượt tạo đề từ tài liệu hôm nay cho Khách. Đăng nhập để tạo đề không giới hạn!`,
        code: 'GUEST_RATE_LIMIT_EXCEEDED',
        dailyUsed: actor.sessionInfo.dailyGeneratedCount,
        dailyLimit: GUEST_DAILY_GENERATION_LIMIT,
      });
      return;
    }

    next();
  } catch (error) {
    console.error('[QuizAI][guest-rate-limit] Error:', error);
    res.status(500).json({ error: 'Không thể kiểm tra giới hạn tạo đề.' });
  }
}
