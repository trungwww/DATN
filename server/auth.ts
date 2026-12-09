import {
  createHash,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';

const PASSWORD_KEY_LENGTH = 64;

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

function derivePasswordKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, PASSWORD_KEY_LENGTH, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key as Buffer);
    });
  });
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Normalize user-entered passwords (trim accidental leading/trailing spaces from paste). */
export function normalizePasswordInput(password: string): string {
  return password.trim();
}

export async function hashPassword(password: string): Promise<string> {
  const normalized = normalizePasswordInput(password);
  const salt = randomBytes(16).toString('hex');
  const key = await derivePasswordKey(normalized, salt);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const normalized = normalizePasswordInput(password);
  // Coerce in case drivers return Buffer-like values at runtime
  const rawHash = String(storedHash ?? '');
  const cleanedHash = rawHash.trim();
  const [algorithm, salt, hash] = cleanedHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !/^[a-f0-9]{128}$/i.test(hash || '')) {
    return false;
  }
  const expected = Buffer.from(hash, 'hex');
  const actual = await derivePasswordKey(normalized, salt);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(actual, expected);
}

export function hashResetCode(code: string): string {
  return createHash('sha256').update(code.trim()).digest('hex');
}

export function createPasswordResetCode(): string {
  // 6-digit numeric code, cryptographically random
  const n = randomBytes(3).readUIntBE(0, 3) % 1_000_000;
  return n.toString().padStart(6, '0');
}

export const PASSWORD_RESET_EXPIRY_MINUTES = 15;

export function createSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createAccountId(): string {
  return `user-${randomUUID()}`;
}
