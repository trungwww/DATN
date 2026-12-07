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
        error: `Bạn đã dùng hết ${GUEST_DAILY_GENERATION_LIMIT} lượt tạo đề miễn phí hôm nay cho Khách. Đăng nhập hoặc đăng ký tài khoản để tạo đề không giới hạn!`,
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
