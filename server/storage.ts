import {
  createConnection,
  createPool,
  Pool,
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  AdminAttemptStats,
  AdminAttemptDetail,
  AdminAttemptQuestionDetail,
  AdminDraftQuestion,
  AdminGuestDailyPoint,
  AdminGuestPageResponse,
  AdminGuestStats,
  AdminOverview,
  AdminQuizAttempt,
  AdminQuizStats,
  AdminTodayQuizCreation,
  AdminUserStats,
  AdminUserAiRequest,
  AdminUserDetail,
  AdminUserSession,
  AccountUser,
  KnowledgePackage,
  ParsedQuizRequest,
  PublicQuizSummary,
  Question,
  QuizAttempt,
  QuizAttemptHistoryItem,
  QuizAttemptRecord,
  QuizHistoryResponse,
  QuizSet,
  SampleQuizSummary,
  WebResearchSource,
} from '../src/types';
import { withKnowledgeReviewStatus } from './aiText/knowledgeValidation';
import { sanitizeQuizSetDiagrams } from './svgSanitizer';
import {
  getSampleGradeAliases,
  getSampleSubjectAliases,
  normalizeSampleGrade,
  normalizeSampleSubject,
} from '../src/utils/sampleQuizCatalog';

const LEGACY_DB_FILE = path.join(process.cwd(), '.data', 'quizai-store.json');
const LEGACY_MIGRATION_KEY = 'legacy_json_store_imported';

interface LegacyStore {
  requests?: Record<string, ParsedQuizRequest>;
  knowledgePackages?: Record<string, KnowledgePackage>;
  webSources?: Record<string, WebResearchSource>;
  quizzes?: Record<string, QuizSet>;
}

interface PayloadRow extends RowDataPacket {
  payload: string;
}

interface AccountRow extends RowDataPacket {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  role: 'user' | 'admin';
  status?: 'active' | 'banned';
  created_at?: string;
  last_login_at?: Date | null;
}

interface QuizRow extends RowDataPacket {
  id: string;
  payload: string;
  subject: string;
  grade: string;
  is_public: number | boolean;
  is_sample?: number | boolean;
  attempt_count: number;
}

interface AdminQuizRow extends QuizRow {
  creator: string;
  creator_id: string | null;
  creator_email: string | null;
  guest_id?: string | null;
  is_sample?: number | boolean;
  created_at: string;
  origin: string;
  source_file_name: string | null;
  practice_attempt_count: number;
  review_attempt_count: number;
  timed_attempt_count: number;
  average_score: number | null;
}

interface QuizAttemptRow extends RowDataPacket {
  id: string;
  user_id: string;
  quiz_id: string;
  attempt_type: 'quiz' | 'review';
  source_attempt_id: string | null;
  attempt_payload: string;
  quiz_payload: string;
}

interface AdminAttemptRow extends RowDataPacket {
  id: number | string;
  attempt_id: string;
  quiz_id: string;
  user_id: string | null;
  guest_id?: string | null;
  visitor_id: string | null;
  score: number;
  total_questions: number;
  correct_count: number;
  duration_seconds: number;
  submitted_at: Date | string;
  participant: string | null;
  quiz_payload?: string;
  subject?: string;
  grade?: string;
}

interface AdminUserAttemptRow extends RowDataPacket {
  id: string;
  quiz_id: string;
  user_id: string | null;
  guest_id: string | null;
  attempt_type: 'quiz' | 'review';
  attempt_payload: string;
  quiz_payload: string;
  created_at: string;
  participant: string;
  subject?: string;
  grade?: string;
}

// ==========================================
// IN-MEMORY FALLBACK STORE (when MySQL is unavailable)
// ==========================================
interface MemoryUserRecord {
  user: AccountUser;
  passwordHash: string;
  status: 'active' | 'banned';
  createdAt: string;
  lastLoginAt: string | null;
}

interface MemorySessionRecord {
  userId: string;
  expiresAtMs: number;
}

interface MemoryQuizRecord {
  quiz: QuizSet;
  userId: string | null;
  guestId?: string | null;
  knowledgePackageId: string | null;
  createdAt: string;
  subject: string;
  grade: string;
  isPublic: boolean;
  isSample: boolean;
  attemptCount: number;
}

interface MemoryAttemptRecord {
  userId: string | null;
  guestId?: string | null;
  record: QuizAttemptRecord;
  createdAt: string;
}

interface MemoryPublicExamAttemptRecord {
  id: number;
  attemptId: string;
  quizId: string;
  userId: string | null;
  guestId?: string | null;
  visitorId: string | null;
  score: number;
  totalQuestions: number;
  correctCount: number;
  durationSeconds: number;
  submittedAt: string;
  attempt: QuizAttempt;
  quizSet: QuizSet;
}

interface MemoryVisitorRecord {
  visitorId: string;
  firstVisitAtMs: number;
  lastVisitAtMs: number;
  lastCountedAtMs: number;
  visitCount: number;
  userAgent: string;
}

interface MemoryGuestSessionRecord {
  guestId: string;
  createdAt: string;
  lastActiveAt: string;
  generatedCount: number;
  dailyGeneratedCount: number;
  dailyResetDate: string;
  isBlocked: boolean;
  mergedUserId: string | null;
  userAgent: string;
}

interface MemoryDraftQuestionRecord {
  id: string;
  quizId: string | null;
  quizTitle: string;
  subject: string;
  grade: string;
  chapter: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'draft' | 'approved';
  creatorType: 'user' | 'guest';
  creatorId: string;
  question: Question;
  createdAt: string;
  approvedAt: string | null;
  reviewReason: string | null;
  reviewedAt: string | null;
}

interface MemoryPasswordResetRecord {
  email: string;
  codeHash: string;
  expiresAtMs: number;
  createdAtMs: number;
}

const memStore = {
  usersById: new Map<string, MemoryUserRecord>(),
  userIdByEmail: new Map<string, string>(),
  sessions: new Map<string, MemorySessionRecord>(),
  requests: new Map<string, ParsedQuizRequest>(),
  knowledgePackages: new Map<string, KnowledgePackage>(),
  quizzes: new Map<string, MemoryQuizRecord>(),
  attempts: new Map<string, MemoryAttemptRecord>(),
  examAttempts: [] as MemoryPublicExamAttemptRecord[],
  nextExamAttemptId: 1,
  visitors: new Map<string, MemoryVisitorRecord>(),
  guestSessions: new Map<string, MemoryGuestSessionRecord>(),
  draftQuestions: new Map<string, MemoryDraftQuestionRecord>(),
  passwordResets: new Map<string, MemoryPasswordResetRecord>(),
};

let memoryMode = false;
let pool: Pool | null = null;

function isMemoryMode(): boolean {
  return memoryMode;
}

export class StorageError extends Error {
  statusCode: number;
  code: string;
  detail?: string;

  constructor(message: string, statusCode = 500, code = 'STORAGE_ERROR', detail?: string) {
    super(message);
    this.name = 'StorageError';
    this.statusCode = statusCode;
    this.code = code;
    this.detail = detail;
  }
}

export function classifyStorageError(error: unknown, fallbackMessage: string): StorageError {
  if (error instanceof StorageError) return error;
  const errObj =
    typeof error === 'object' && error !== null ? (error as Record<string, unknown>) : {};
  const mysqlCode = typeof errObj.code === 'string' ? errObj.code : '';
  const rawMessage = error instanceof Error ? error.message : String(error || '');

  if (
    mysqlCode === 'ECONNREFUSED' ||
    mysqlCode === 'ETIMEDOUT' ||
    mysqlCode === 'ENOTFOUND' ||
    mysqlCode === 'PROTOCOL_CONNECTION_LOST' ||
    mysqlCode === 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR' ||
    mysqlCode === 'ECONNRESET'
  ) {
    return new StorageError(
      'Không thể kết nối tới cơ sở dữ liệu MySQL. Vui lòng kiểm tra trạng thái dịch vụ MySQL.',
      503,
      `MYSQL_${mysqlCode}`,
      mysqlCode
    );
  }

  if (mysqlCode === 'ER_ACCESS_DENIED_ERROR' || mysqlCode === 'ER_BAD_DB_ERROR') {
    return new StorageError(
      'Cấu hình xác thực hoặc tên cơ sở dữ liệu MySQL không hợp lệ.',
      503,
      `MYSQL_${mysqlCode}`,
      mysqlCode
    );
  }

  if (mysqlCode === 'ER_NO_SUCH_TABLE' || mysqlCode === 'ER_BAD_FIELD_ERROR') {
    return new StorageError(
      'Cấu trúc bảng dữ liệu MySQL chưa đầy đủ hoặc cần cập nhật schema.',
      500,
      `MYSQL_${mysqlCode}`,
      mysqlCode
    );
  }

  return new StorageError(fallbackMessage, 500, mysqlCode || 'STORAGE_QUERY_ERROR', rawMessage);
}

function getPool(): Pool {
  if (!pool) {
    throw new StorageError(
      'Kết nối cơ sở dữ liệu MySQL chưa được khởi tạo.',
      503,
      'MYSQL_NOT_INITIALIZED'
    );
  }
  return pool;
}

export async function verifyStorageConnection(): Promise<{
  mode: 'memory' | 'mysql';
  connected: boolean;
}> {
  if (isMemoryMode()) {
    return { mode: 'memory', connected: true };
  }
  try {
    await getPool().query('SELECT 1 AS ok');
    return { mode: 'mysql', connected: true };
  } catch (error) {
    throw classifyStorageError(
      error,
      'Mất kết nối tới cơ sở dữ liệu MySQL.'
    );
  }
}

function quoteDatabaseName(name: string): string {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error('MYSQL_DATABASE must contain only letters, numbers, and underscores.');
  }
  return `\`${name}\``;
}

async function storeRequest(connection: PoolConnection, request: ParsedQuizRequest): Promise<void> {
  await connection.execute(
    `INSERT INTO quizai_requests (id, payload, created_at)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE payload = VALUES(payload)`,
    [request.id, JSON.stringify(request), request.createdAt]
  );
}

async function storeKnowledgePackage(
  connection: PoolConnection,
  pkg: KnowledgePackage
): Promise<void> {
  await storeRequest(connection, pkg.request);
  await connection.execute(
    `INSERT INTO quizai_knowledge_packages (id, request_id, payload, updated_at)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       request_id = VALUES(request_id),
       payload = VALUES(payload),
       updated_at = VALUES(updated_at)`,
    [pkg.id, pkg.request.id, JSON.stringify(pkg), pkg.updatedAt]
  );

  await connection.execute('DELETE FROM quizai_web_sources WHERE package_id = ?', [pkg.id]);
  for (const source of pkg.webSources) {
    await connection.execute(
      'INSERT INTO quizai_web_sources (package_id, source_id, payload) VALUES (?, ?, ?)',
      [pkg.id, source.id, JSON.stringify(source)]
    );
  }
}

async function storeQuiz(
  connection: PoolConnection,
  quiz: QuizSet,
  userId?: string
): Promise<void> {
  const safeQuiz = sanitizeQuizSetDiagrams(quiz);
  await connection.execute(
    `INSERT INTO quizai_quizzes
       (id, user_id, knowledge_package_id, created_at, payload, subject, grade, is_public, is_sample, attempt_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       knowledge_package_id = VALUES(knowledge_package_id),
       created_at = VALUES(created_at),
       payload = VALUES(payload),
       subject = VALUES(subject),
       grade = VALUES(grade),
       is_public = VALUES(is_public),
       is_sample = VALUES(is_sample)`,
    [
      safeQuiz.id,
      userId || null,
      safeQuiz.knowledgePackageId || null,
      safeQuiz.createdAt,
      JSON.stringify(safeQuiz),
      safeQuiz.subject?.trim() || 'Khác',
      safeQuiz.grade?.trim() || 'Chưa phân loại',
      safeQuiz.isPublic === true,
      safeQuiz.isSample === true,
      0,
    ]
  );
}

async function withTransaction<T>(work: (connection: PoolConnection) => Promise<T>): Promise<T> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function migrateLegacyJsonStore(): Promise<void> {
  const db = getPool();
  const [markers] = await db.execute<RowDataPacket[]>(
    'SELECT metadata_key FROM quizai_storage_metadata WHERE metadata_key = ?',
    [LEGACY_MIGRATION_KEY]
  );
  if (markers.length > 0) return;

  let legacy: LegacyStore = {};
  try {
    const contents = await readFile(LEGACY_DB_FILE, 'utf8');
    const parsed: unknown = JSON.parse(contents);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('Legacy QuizAI store must contain a JSON object.');
    }
    legacy = parsed as LegacyStore;
  } catch (error) {
    if (typeof error !== 'object' || error === null || !('code' in error) || error.code !== 'ENOENT') {
      throw error;
    }
  }

  await withTransaction(async (connection) => {
    for (const request of Object.values(legacy.requests || {})) {
      await storeRequest(connection, request);
    }
    for (const pkg of Object.values(legacy.knowledgePackages || {})) {
      await storeKnowledgePackage(connection, pkg);
    }
    for (const quiz of Object.values(legacy.quizzes || {})) {
      await storeQuiz(connection, quiz);
    }
    await connection.execute(
      'INSERT INTO quizai_storage_metadata (metadata_key, metadata_value) VALUES (?, ?)',
      [LEGACY_MIGRATION_KEY, new Date().toISOString()]
    );
  });
}

async function ensureQuizOwnerColumn(
  connection: Awaited<ReturnType<typeof createConnection>>,
  database: string
): Promise<void> {
  const [columns] = await connection.execute<RowDataPacket[]>(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'quizai_quizzes' AND COLUMN_NAME = 'user_id'`,
    [database]
  );
  if (columns.length === 0) {
    await connection.query(
      'ALTER TABLE quizai_quizzes ADD COLUMN user_id VARCHAR(191) NULL AFTER id'
    );
  }

  const [indexes] = await connection.execute<RowDataPacket[]>(
    `SELECT INDEX_NAME FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'quizai_quizzes'
       AND INDEX_NAME = 'idx_quizai_quiz_user_created'`,
    [database]
  );
  if (indexes.length === 0) {
    await connection.query(
      'ALTER TABLE quizai_quizzes ADD INDEX idx_quizai_quiz_user_created (user_id, created_at)'
    );
  }
}

async function ensureFeatureColumns(
  connection: Awaited<ReturnType<typeof createConnection>>,
  database: string
): Promise<void> {
  const columns = [
    { table: 'quizai_users', name: 'role', definition: "ENUM('user', 'admin') NOT NULL DEFAULT 'user'" },
    { table: 'quizai_users', name: 'status', definition: "ENUM('active', 'banned') NOT NULL DEFAULT 'active'" },
    { table: 'quizai_users', name: 'last_login_at', definition: 'DATETIME NULL' },
    { table: 'quizai_quizzes', name: 'guest_id', definition: 'VARCHAR(64) NULL AFTER user_id' },
    { table: 'quizai_quizzes', name: 'subject', definition: "VARCHAR(100) NOT NULL DEFAULT 'Khác'" },
    { table: 'quizai_quizzes', name: 'grade', definition: "VARCHAR(50) NOT NULL DEFAULT 'Chưa phân loại'" },
    { table: 'quizai_quizzes', name: 'is_public', definition: 'BOOLEAN NOT NULL DEFAULT FALSE' },
    { table: 'quizai_quizzes', name: 'is_sample', definition: 'BOOLEAN NOT NULL DEFAULT FALSE' },
    { table: 'quizai_quizzes', name: 'attempt_count', definition: 'INT NOT NULL DEFAULT 0' },
    { table: 'quizai_attempts', name: 'guest_id', definition: 'VARCHAR(64) NULL AFTER user_id' },
    { table: 'quizai_exam_attempts', name: 'guest_id', definition: 'VARCHAR(64) NULL AFTER user_id' },
  ];

  for (const column of columns) {
    const [existing] = await connection.execute<RowDataPacket[]>(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
      [database, column.table, column.name]
    );
    if (existing.length === 0) {
      await connection.query(
        `ALTER TABLE ${column.table} ADD COLUMN ${column.name} ${column.definition}`
      );
    }
  }

  // Ensure quizai_attempts.user_id is nullable so guest attempts can be stored prior to login merge
  const [attemptUserCol] = await connection.execute<RowDataPacket[]>(
    `SELECT IS_NULLABLE FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'quizai_attempts' AND COLUMN_NAME = 'user_id'`,
    [database]
  );
  if (attemptUserCol.length > 0 && String(attemptUserCol[0].IS_NULLABLE) === 'NO') {
    await connection.query('ALTER TABLE quizai_attempts MODIFY COLUMN user_id VARCHAR(191) NULL');
  }

  const [indexes] = await connection.execute<RowDataPacket[]>(
    `SELECT INDEX_NAME FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'quizai_quizzes'
       AND INDEX_NAME IN ('idx_quizai_quiz_public_subject_grade', 'idx_quizai_quiz_sample_subject_grade', 'idx_quizai_quiz_guest_created')`,
    [database]
  );
  const existingIndexNames = new Set(indexes.map((row) => String(row.INDEX_NAME)));
  if (!existingIndexNames.has('idx_quizai_quiz_public_subject_grade')) {
    await connection.query(
      'ALTER TABLE quizai_quizzes ADD INDEX idx_quizai_quiz_public_subject_grade (is_public, subject, grade)'
    );
  }
  if (!existingIndexNames.has('idx_quizai_quiz_sample_subject_grade')) {
    await connection.query(
      'ALTER TABLE quizai_quizzes ADD INDEX idx_quizai_quiz_sample_subject_grade (is_sample, subject, grade)'
    );
  }
  if (!existingIndexNames.has('idx_quizai_quiz_guest_created')) {
    await connection.query(
      'ALTER TABLE quizai_quizzes ADD INDEX idx_quizai_quiz_guest_created (guest_id, created_at)'
    );
  }
}

export async function initializeStorage(): Promise<void> {
  if (pool || memoryMode) return;

  const database = process.env.MYSQL_DATABASE || 'quizz_ai';
  const host = process.env.MYSQL_HOST || '';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';

  if (!host) {
    console.warn('[AI Studio] MYSQL_HOST not configured — using in-memory mock storage.');
    memoryMode = true;
    return;
  }

  try {
    const quotedDatabase = quoteDatabaseName(database);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('MYSQL_PORT must be a valid TCP port.');
    }

    const schema = await readFile(path.join(process.cwd(), 'server', 'schema.sql'), 'utf8');
    const bootstrap = await createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true,
      charset: 'utf8mb4',
      timezone: 'Z',
      connectTimeout: 2500,
    });

    try {
      await bootstrap.query(
        `CREATE DATABASE IF NOT EXISTS ${quotedDatabase} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
         USE ${quotedDatabase};`
      );
      await bootstrap.query(schema);
      await ensureQuizOwnerColumn(bootstrap, database);
      await ensureFeatureColumns(bootstrap, database);
      await bootstrap.query(
        `UPDATE quizai_quizzes q
         SET attempt_count =
           (SELECT COUNT(*) FROM quizai_attempts a
            WHERE a.quiz_id = q.id AND a.attempt_type = 'quiz') +
           (SELECT COUNT(*) FROM quizai_exam_attempts a
            WHERE a.quiz_id = q.id AND a.user_id IS NULL)`
      );
    } finally {
      await bootstrap.end();
    }

    pool = createPool({
      host,
      port,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: 'utf8mb4',
      timezone: 'Z',
      connectTimeout: 2500,
    });

    await pool.query('SELECT 1');
    await migrateLegacyJsonStore();
  } catch (error) {
    if (pool) {
      await pool.end().catch(() => {});
      pool = null;
    }
    console.warn(
      '[AI Studio] MySQL not connected — using in-memory mock storage:',
      error instanceof Error ? error.message : error
    );
    memoryMode = true;
  }
}

export async function closeStorage(): Promise<void> {
  memoryMode = false;
  if (!pool) return;
  const activePool = pool;
  pool = null;
  await activePool.end();
}

export async function createAccountWithSession(
  user: AccountUser,
  passwordHash: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  const status = user.status === 'banned' ? 'banned' : 'active';
  if (isMemoryMode()) {
    if (memStore.userIdByEmail.has(user.email)) {
      const dupErr = Object.assign(new Error('Duplicate email'), { code: 'ER_DUP_ENTRY' });
      throw dupErr;
    }
    const now = new Date().toISOString();
    memStore.usersById.set(user.id, {
      user: { ...user, status },
      passwordHash,
      status,
      createdAt: now,
      lastLoginAt: now,
    });
    memStore.userIdByEmail.set(user.email, user.id);
    memStore.sessions.set(tokenHash, { userId: user.id, expiresAtMs: expiresAt.getTime() });
    return;
  }

  await withTransaction(async (connection) => {
    await connection.execute(
      `INSERT INTO quizai_users (id, email, display_name, password_hash, created_at, role, status, last_login_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
      [user.id, user.email, user.displayName, passwordHash, new Date().toISOString(), user.role, status]
    );
    await connection.execute(
      'INSERT INTO quizai_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
      [tokenHash, user.id, expiresAt]
    );
  });
}

export async function getAccountCredentials(email: string): Promise<{
  user: AccountUser;
  passwordHash: string;
} | null> {
  if (isMemoryMode()) {
    const userId = memStore.userIdByEmail.get(email);
    if (!userId) return null;
    const record = memStore.usersById.get(userId);
    if (!record) return null;
    return {
      user: { ...record.user, status: record.status },
      passwordHash: record.passwordHash,
    };
  }

  const [rows] = await getPool().execute<AccountRow[]>(
    'SELECT id, email, display_name, password_hash, role, status FROM quizai_users WHERE email = ?',
    [email]
  );
  if (!rows.length) return null;

  return {
    user: {
      id: rows[0].id,
      email: rows[0].email,
      displayName: rows[0].display_name,
      role: rows[0].role,
      status: rows[0].status === 'banned' ? 'banned' : 'active',
    },
    passwordHash: rows[0].password_hash,
  };
}

export async function createAuthSession(
  userId: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  if (isMemoryMode()) {
    const now = Date.now();
    for (const [k, s] of memStore.sessions) {
      if (s.expiresAtMs <= now) memStore.sessions.delete(k);
    }
    memStore.sessions.set(tokenHash, { userId, expiresAtMs: expiresAt.getTime() });
    return;
  }

  await getPool().execute('DELETE FROM quizai_sessions WHERE expires_at <= UTC_TIMESTAMP()');
  await getPool().execute(
    'INSERT INTO quizai_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    [tokenHash, userId, expiresAt]
  );
}

export async function updateLastLogin(userId: string): Promise<void> {
  if (isMemoryMode()) {
    const record = memStore.usersById.get(userId);
    if (record) record.lastLoginAt = new Date().toISOString();
    return;
  }

  await getPool().execute(
    'UPDATE quizai_users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?',
    [userId]
  );
}

export async function accountExistsByEmail(email: string): Promise<boolean> {
  if (isMemoryMode()) {
    return memStore.userIdByEmail.has(email);
  }
  const [rows] = await getPool().execute<RowDataPacket[]>(
    'SELECT id FROM quizai_users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows.length > 0;
}

export async function savePasswordResetCode(
  email: string,
  codeHash: string,
  expiresAt: Date
): Promise<void> {
  if (isMemoryMode()) {
    memStore.passwordResets.set(email, {
      email,
      codeHash,
      expiresAtMs: expiresAt.getTime(),
      createdAtMs: Date.now(),
    });
    return;
  }

  await getPool().execute(
    `INSERT INTO quizai_password_resets (email, code_hash, expires_at, created_at)
     VALUES (?, ?, ?, UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE
       code_hash = VALUES(code_hash),
       expires_at = VALUES(expires_at),
       created_at = UTC_TIMESTAMP()`,
    [email, codeHash, expiresAt]
  );
}

export type PasswordResetLookup =
  | { status: 'ok'; codeHash: string; expiresAt: Date }
  | { status: 'missing' }
  | { status: 'expired' };

export async function getPasswordResetCode(email: string): Promise<PasswordResetLookup> {
  if (isMemoryMode()) {
    const record = memStore.passwordResets.get(email);
    if (!record) return { status: 'missing' };
    if (record.expiresAtMs <= Date.now()) {
      memStore.passwordResets.delete(email);
      return { status: 'expired' };
    }
    return {
      status: 'ok',
      codeHash: record.codeHash,
      expiresAt: new Date(record.expiresAtMs),
    };
  }

  const [rows] = await getPool().execute<RowDataPacket[]>(
    `SELECT code_hash, expires_at FROM quizai_password_resets WHERE email = ? LIMIT 1`,
    [email]
  );
  if (!rows.length) return { status: 'missing' };
  const expiresAt =
    rows[0].expires_at instanceof Date
      ? rows[0].expires_at
      : new Date(String(rows[0].expires_at));
  if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
    await getPool().execute('DELETE FROM quizai_password_resets WHERE email = ?', [email]);
    return { status: 'expired' };
  }
  return {
    status: 'ok',
    codeHash: String(rows[0].code_hash),
    expiresAt,
  };
}

export async function deletePasswordResetCode(email: string): Promise<void> {
  if (isMemoryMode()) {
    memStore.passwordResets.delete(email);
    return;
  }
  await getPool().execute('DELETE FROM quizai_password_resets WHERE email = ?', [email]);
}

export async function updateAccountPasswordHash(
  email: string,
  passwordHash: string
): Promise<boolean> {
  const cleanedHash = passwordHash.trim();
  if (isMemoryMode()) {
    const userId = memStore.userIdByEmail.get(email);
    if (!userId) return false;
    const record = memStore.usersById.get(userId);
    if (!record) return false;
    record.passwordHash = cleanedHash;
    return true;
  }

  const [result] = await getPool().execute<ResultSetHeader>(
    'UPDATE quizai_users SET password_hash = ? WHERE email = ?',
    [cleanedHash, email]
  );
  return Number(result.affectedRows || 0) > 0;
}

export async function getAccountForSession(tokenHash: string): Promise<AccountUser | null> {
  if (isMemoryMode()) {
    const session = memStore.sessions.get(tokenHash);
    if (!session || session.expiresAtMs <= Date.now()) return null;
    const record = memStore.usersById.get(session.userId);
    if (!record || record.status === 'banned') return null;
    return { ...record.user, status: record.status };
  }

  const [rows] = await getPool().execute<AccountRow[]>(
    `SELECT u.id, u.email, u.display_name, u.password_hash, u.role, u.status
     FROM quizai_sessions s
     JOIN quizai_users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND u.status = 'active'`,
    [tokenHash]
  );
  if (!rows.length) return null;
  return {
    id: rows[0].id,
    email: rows[0].email,
    displayName: rows[0].display_name,
    role: rows[0].role,
    status: rows[0].status === 'banned' ? 'banned' : 'active',
  };
}

export async function deleteAuthSession(tokenHash: string): Promise<void> {
  if (isMemoryMode()) {
    memStore.sessions.delete(tokenHash);
    return;
  }

  await getPool().execute('DELETE FROM quizai_sessions WHERE token_hash = ?', [tokenHash]);
}

export async function saveQuizAttemptRecord(
  userId: string,
  record: QuizAttemptRecord
): Promise<QuizAttemptRecord> {
  const safeRecord: QuizAttemptRecord = {
    ...record,
    quizSet: sanitizeQuizSetDiagrams(record.quizSet),
  };

  if (isMemoryMode()) {
    const existing = memStore.attempts.get(safeRecord.attempt.id);
    if (existing) {
      if (
        existing.userId !== userId ||
        existing.record.quizSet.id !== safeRecord.quizSet.id ||
        existing.record.attemptType !== safeRecord.attemptType ||
        (existing.record.sourceAttemptId || undefined) !== safeRecord.sourceAttemptId ||
        JSON.stringify(existing.record.quizSet) !== JSON.stringify(safeRecord.quizSet) ||
        JSON.stringify(existing.record.attempt.answers) !== JSON.stringify(safeRecord.attempt.answers)
      ) {
        throw new Error('Mã lượt làm bài đã được sử dụng cho dữ liệu khác.');
      }
      return existing.record;
    }

    memStore.attempts.set(safeRecord.attempt.id, {
      userId,
      record: safeRecord,
      createdAt: safeRecord.attempt.completedAt,
    });
    if (safeRecord.attemptType === 'quiz') {
      const q = memStore.quizzes.get(safeRecord.quizSet.id);
      if (q) q.attemptCount += 1;
    }
    return safeRecord;
  }

  try {
    await withTransaction(async (connection) => {
      await connection.execute(
        `INSERT INTO quizai_attempts
          (id, user_id, quiz_id, attempt_type, source_attempt_id, attempt_payload, quiz_payload, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          safeRecord.attempt.id,
          userId,
          safeRecord.quizSet.id,
          safeRecord.attemptType,
          safeRecord.sourceAttemptId || null,
          JSON.stringify(safeRecord.attempt),
          JSON.stringify(safeRecord.quizSet),
          safeRecord.attempt.completedAt,
        ]
      );
      if (safeRecord.attemptType === 'quiz') {
        await connection.execute(
          'UPDATE quizai_quizzes SET attempt_count = attempt_count + 1 WHERE id = ?',
          [safeRecord.quizSet.id]
        );
      }
    });
    return safeRecord;
  } catch (error) {
    const duplicate =
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'ER_DUP_ENTRY';
    if (!duplicate) throw error;

    const [rows] = await getPool().execute<QuizAttemptRow[]>(
      `SELECT id, user_id, quiz_id, attempt_type, source_attempt_id, attempt_payload, quiz_payload
       FROM quizai_attempts WHERE id = ?`,
      [safeRecord.attempt.id]
    );
    const existing = rows[0];
    if (
      !existing ||
      existing.user_id !== userId ||
      existing.quiz_id !== safeRecord.quizSet.id ||
      existing.attempt_type !== safeRecord.attemptType ||
      existing.source_attempt_id !== (safeRecord.sourceAttemptId || null) ||
      JSON.stringify(sanitizeQuizSetDiagrams(JSON.parse(existing.quiz_payload) as QuizSet)) !==
        JSON.stringify(safeRecord.quizSet) ||
      JSON.stringify(
        (JSON.parse(existing.attempt_payload) as QuizAttemptRecord['attempt']).answers
      ) !== JSON.stringify(safeRecord.attempt.answers)
    ) {
      throw new Error('Mã lượt làm bài đã được sử dụng cho dữ liệu khác.');
    }

    return {
      attempt: JSON.parse(existing.attempt_payload) as QuizAttemptRecord['attempt'],
      quizSet: sanitizeQuizSetDiagrams(JSON.parse(existing.quiz_payload) as QuizSet),
      attemptType: existing.attempt_type,
      sourceAttemptId: existing.source_attempt_id || undefined,
    };
  }
}

export async function trackVisitor(visitorId: string, userAgent: string): Promise<void> {
  if (isMemoryMode()) {
    const now = Date.now();
    const existing = memStore.visitors.get(visitorId);
    if (!existing) {
      memStore.visitors.set(visitorId, {
        visitorId,
        firstVisitAtMs: now,
        lastVisitAtMs: now,
        lastCountedAtMs: now,
        visitCount: 1,
        userAgent: userAgent.slice(0, 255),
      });
    } else {
      if (existing.lastCountedAtMs <= now - 30 * 60 * 1000) {
        existing.visitCount += 1;
        existing.lastCountedAtMs = now;
      }
      existing.lastVisitAtMs = now;
      existing.userAgent = userAgent.slice(0, 255);
    }
    return;
  }

  await getPool().execute(
    `INSERT INTO quizai_visitors
       (visitor_id, first_visit_at, last_visit_at, last_counted_at, visit_count, user_agent)
     VALUES (?, UTC_TIMESTAMP(), UTC_TIMESTAMP(), UTC_TIMESTAMP(), 1, ?)
     ON DUPLICATE KEY UPDATE
       visit_count = visit_count + IF(
         last_counted_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 MINUTE), 1, 0
       ),
       last_counted_at = IF(
         last_counted_at <= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 MINUTE),
         UTC_TIMESTAMP(), last_counted_at
       ),
       last_visit_at = UTC_TIMESTAMP(),
       user_agent = VALUES(user_agent)`,
    [visitorId, userAgent.slice(0, 255)]
  );
}

export async function savePublicQuizAttempt(
  record: QuizAttemptRecord,
  userId: string | null,
  visitorId: string | null
): Promise<QuizAttemptRecord> {
  const safeRecord: QuizAttemptRecord = {
    ...record,
    quizSet: sanitizeQuizSetDiagrams(record.quizSet),
  };

  if (isMemoryMode()) {
    const q = memStore.quizzes.get(safeRecord.quizSet.id);
    if (!q || (!q.isPublic && !q.isSample)) {
      throw new Error('Bộ đề không còn được công khai.');
    }
    q.attemptCount += 1;
    const now = new Date().toISOString();
    memStore.examAttempts.push({
      id: memStore.nextExamAttemptId++,
      attemptId: safeRecord.attempt.id,
      quizId: safeRecord.quizSet.id,
      userId,
      visitorId,
      score: safeRecord.attempt.score,
      totalQuestions: safeRecord.attempt.totalQuestions,
      correctCount: safeRecord.attempt.correctCount,
      durationSeconds: safeRecord.attempt.timeSpentSeconds,
      submittedAt: now,
      attempt: safeRecord.attempt,
      quizSet: safeRecord.quizSet,
    });
    if (userId) {
      memStore.attempts.set(safeRecord.attempt.id, {
        userId,
        record: safeRecord,
        createdAt: safeRecord.attempt.completedAt,
      });
    }
    return safeRecord;
  }

  await withTransaction(async (connection) => {
    const [updatedQuiz] = await connection.execute<ResultSetHeader>(
      `UPDATE quizai_quizzes SET attempt_count = attempt_count + 1
       WHERE id = ? AND (is_public = TRUE OR is_sample = TRUE)`,
      [safeRecord.quizSet.id]
    );
    if (updatedQuiz.affectedRows !== 1) {
      throw new Error('Bộ đề không còn được công khai.');
    }

    await connection.execute(
      `INSERT INTO quizai_exam_attempts
         (attempt_id, quiz_id, user_id, visitor_id, score, total_questions, correct_count,
          duration_seconds, submitted_at, attempt_payload, quiz_payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), ?, ?)`,
      [
        safeRecord.attempt.id,
        safeRecord.quizSet.id,
        userId,
        visitorId,
        safeRecord.attempt.score,
        safeRecord.attempt.totalQuestions,
        safeRecord.attempt.correctCount,
        safeRecord.attempt.timeSpentSeconds,
        JSON.stringify(safeRecord.attempt),
        JSON.stringify(safeRecord.quizSet),
      ]
    );

    if (userId) {
      await connection.execute(
        `INSERT INTO quizai_attempts
           (id, user_id, quiz_id, attempt_type, source_attempt_id, attempt_payload, quiz_payload, created_at)
         VALUES (?, ?, ?, 'quiz', NULL, ?, ?, ?)`,
        [
          safeRecord.attempt.id,
          userId,
          safeRecord.quizSet.id,
          JSON.stringify(safeRecord.attempt),
          JSON.stringify(safeRecord.quizSet),
          safeRecord.attempt.completedAt,
        ]
      );
    }
  });
  return safeRecord;
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function parseFileSizeBytes(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^([\d.]+)\s*(B|KB|MB|GB)$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount < 0) return null;
  const unit = match[2].toUpperCase();
  const multiplier = unit === 'GB' ? 1024 ** 3 : unit === 'MB' ? 1024 ** 2 : unit === 'KB' ? 1024 : 1;
  return Math.round(amount * multiplier);
}

function getQuizOrigin(quiz: QuizSet, pkg?: KnowledgePackage | null): {
  origin: string;
  sourceFileName: string | null;
} {
  const documentSource = pkg?.documentSource;
  if (documentSource?.fileType) {
    return {
      origin: documentSource.fileType.toUpperCase(),
      sourceFileName: documentSource.fileName || null,
    };
  }
  if (quiz.originType === 'AI_TEXT' || quiz.aiRequest) {
    return { origin: 'Prompt', sourceFileName: null };
  }
  if (quiz.originType === 'DOCUMENT' || quiz.documentName) {
    return { origin: 'Tài liệu', sourceFileName: quiz.documentName || null };
  }
  return { origin: 'Không rõ', sourceFileName: null };
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return value === null || value === undefined ? '' : String(value);
}

function buildDailyDateSeries(days: number): string[] {
  const result: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

function formatTodayQuizCreation(entry: {
  quizId: string;
  quizTitle: string;
  createdAt: string;
  isSample: boolean;
  userId: string | null;
  guestId: string | null;
  subject: string;
  grade: string;
  questionCount: number;
  userDisplayName?: string | null;
  userEmail?: string | null;
}): AdminTodayQuizCreation {
  if (entry.isSample) {
    return {
      quizId: entry.quizId,
      quizTitle: entry.quizTitle,
      createdAt: entry.createdAt,
      creatorType: 'system',
      creatorId: null,
      creatorLabel: 'Hệ thống',
      creatorEmail: null,
      subject: entry.subject,
      grade: entry.grade,
      questionCount: entry.questionCount,
    };
  }
  if (entry.userId) {
    return {
      quizId: entry.quizId,
      quizTitle: entry.quizTitle,
      createdAt: entry.createdAt,
      creatorType: 'user',
      creatorId: entry.userId,
      creatorLabel: entry.userDisplayName?.trim() || 'Người dùng',
      creatorEmail: entry.userEmail || null,
      subject: entry.subject,
      grade: entry.grade,
      questionCount: entry.questionCount,
    };
  }
  const guestShort = entry.guestId ? entry.guestId.slice(0, 8) : '????';
  return {
    quizId: entry.quizId,
    quizTitle: entry.quizTitle,
    createdAt: entry.createdAt,
    creatorType: 'guest',
    creatorId: entry.guestId,
    creatorLabel: `Khách vãng lai (#${guestShort})`,
    creatorEmail: null,
    subject: entry.subject,
    grade: entry.grade,
    questionCount: entry.questionCount,
  };
}

export async function listAdminTodayQuizCreations(): Promise<AdminTodayQuizCreation[]> {
  const today = getTodayDateKey();

  if (isMemoryMode()) {
    return [...memStore.quizzes.values()]
      .filter((q) => !q.isSample && q.createdAt.slice(0, 10) === today)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((entry) => {
        const user = entry.userId ? memStore.usersById.get(entry.userId) : undefined;
        return formatTodayQuizCreation({
          quizId: entry.quiz.id,
          quizTitle: entry.quiz.title,
          createdAt: entry.createdAt,
          isSample: entry.isSample,
          userId: entry.userId,
          guestId: entry.guestId || null,
          subject: entry.subject,
          grade: entry.grade,
          questionCount: entry.quiz.questions.length,
          userDisplayName: user?.user.displayName || null,
          userEmail: user?.user.email || null,
        });
      });
  }

  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT q.id, q.payload, q.subject, q.grade, q.created_at, q.is_sample,
            q.user_id, q.guest_id, u.display_name, u.email
     FROM quizai_quizzes q
     LEFT JOIN quizai_users u ON u.id = q.user_id
     WHERE q.is_sample = FALSE AND LEFT(q.created_at, 10) = ?
     ORDER BY q.created_at DESC`,
    [today]
  );

  return rows.map((row) => {
    const quiz = JSON.parse(String(row.payload)) as QuizSet;
    return formatTodayQuizCreation({
      quizId: String(row.id),
      quizTitle: quiz.title,
      createdAt: toIsoString(row.created_at),
      isSample: Boolean(row.is_sample),
      userId: row.user_id ? String(row.user_id) : null,
      guestId: row.guest_id ? String(row.guest_id) : null,
      subject: String(row.subject || 'Khác'),
      grade: String(row.grade || 'Chưa phân loại'),
      questionCount: quiz.questions?.length || 0,
      userDisplayName: row.display_name ? String(row.display_name) : null,
      userEmail: row.email ? String(row.email) : null,
    });
  });
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const today = getTodayDateKey();
  const dateKeys = buildDailyDateSeries(14);
  const todayQuizCreations = await listAdminTodayQuizCreations();

  if (isMemoryMode()) {
    let totalVisits = 0;
    for (const v of memStore.visitors.values()) totalVisits += v.visitCount;
    const guestAttempts = memStore.examAttempts.filter((a) => a.userId === null).length;

    let todayGenerations = 0;
    for (const q of memStore.quizzes.values()) {
      if (!q.isSample && q.createdAt.slice(0, 10) === today) {
        todayGenerations += 1;
      }
    }
    for (const g of memStore.guestSessions.values()) {
      if (g.dailyResetDate === today) {
        todayGenerations = Math.max(todayGenerations, g.dailyGeneratedCount);
      }
    }
    const guestTodaySum = [...memStore.guestSessions.values()].reduce(
      (sum, g) => sum + (g.dailyResetDate === today ? g.dailyGeneratedCount : 0),
      0
    );
    const quizTodayCount = [...memStore.quizzes.values()].filter(
      (q) => !q.isSample && q.createdAt.slice(0, 10) === today
    ).length;
    todayGenerations = Math.max(quizTodayCount, guestTodaySum);

    const pendingDraftQuestions = [...memStore.draftQuestions.values()].filter(
      (q) => q.status === 'draft' && !q.reviewReason
    ).length;

    const newByDay = new Map<string, number>();
    const activeByDay = new Map<string, number>();
    for (const g of memStore.guestSessions.values()) {
      const cDate = g.createdAt.slice(0, 10);
      const aDate = g.lastActiveAt.slice(0, 10);
      newByDay.set(cDate, (newByDay.get(cDate) || 0) + 1);
      activeByDay.set(aDate, (activeByDay.get(aDate) || 0) + 1);
    }

    const guestDailyTraffic: AdminGuestDailyPoint[] = dateKeys.map((date) => ({
      date,
      label: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
      newGuests: newByDay.get(date) || 0,
      activeGuests: activeByDay.get(date) || 0,
    }));

    const totalAttempts = memStore.attempts.size + guestAttempts;
    const timedAttemptIds = new Set(
      memStore.examAttempts
        .filter((a) => a.submittedAt.slice(0, 10) === today)
        .map((a) => a.attemptId)
    );
    const todayAttempts =
      timedAttemptIds.size +
      [...memStore.attempts.values()].filter(
        (a) =>
          a.record.attempt.completedAt.slice(0, 10) === today &&
          !timedAttemptIds.has(a.record.attempt.id)
      ).length;
    return {
      totalUsers: memStore.usersById.size,
      totalQuizzesCreatedToday: todayGenerations,
      totalQuizzesCompleted: totalAttempts,
      uniqueVisitors: memStore.visitors.size,
      totalVisits,
      registeredUsers: memStore.usersById.size,
      totalGuests: memStore.guestSessions.size,
      todayGenerations,
      pendingDraftQuestions,
      totalQuizzes: memStore.quizzes.size,
      totalAttempts,
      todayAttempts,
      guestDailyTraffic,
      todayQuizCreations,
    };
  }

  try {
    await verifyStorageConnection();

    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT
         (SELECT COUNT(*) FROM quizai_visitors) AS unique_visitors,
         (SELECT COALESCE(SUM(visit_count), 0) FROM quizai_visitors) AS total_visits,
         (SELECT COUNT(*) FROM quizai_users) AS registered_users,
         (SELECT COUNT(*) FROM guest_sessions) AS total_guests,
         (SELECT COUNT(*) FROM quizai_quizzes WHERE is_sample = FALSE AND LEFT(created_at, 10) = ?) AS today_quizzes,
         (SELECT COALESCE(SUM(CASE WHEN daily_reset_date = ? THEN daily_generated_count ELSE 0 END), 0) FROM guest_sessions) AS today_guest_gens,
         (SELECT COUNT(*) FROM quizai_draft_questions WHERE status = 'draft') AS pending_drafts,
         (SELECT COUNT(*) FROM quizai_quizzes) AS total_quizzes,
         (SELECT COUNT(*) FROM quizai_attempts) +
         (SELECT COUNT(*) FROM quizai_exam_attempts WHERE user_id IS NULL) AS total_attempts,
         (SELECT COUNT(*) FROM quizai_exam_attempts WHERE DATE(submitted_at) = ?) +
         (SELECT COUNT(*) FROM quizai_attempts a
          WHERE LEFT(a.created_at, 10) = ?
            AND NOT EXISTS (
              SELECT 1 FROM quizai_exam_attempts e WHERE e.attempt_id = a.id
            )) AS today_attempts`,
      [today, today, today, today]
    );

    const [dailyRows] = await getPool().query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day_key, COUNT(*) AS new_count
       FROM guest_sessions
       WHERE created_at >= DATE_SUB(UTC_DATE(), INTERVAL 13 DAY)
       GROUP BY day_key`
    );
    const [activeRows] = await getPool().query<RowDataPacket[]>(
      `SELECT DATE_FORMAT(last_active_at, '%Y-%m-%d') AS day_key, COUNT(*) AS active_count
       FROM guest_sessions
       WHERE last_active_at >= DATE_SUB(UTC_DATE(), INTERVAL 13 DAY)
       GROUP BY day_key`
    );

    const newMap = new Map(dailyRows.map((r) => [String(r.day_key), Number(r.new_count)]));
    const activeMap = new Map(activeRows.map((r) => [String(r.day_key), Number(r.active_count)]));

    const guestDailyTraffic: AdminGuestDailyPoint[] = dateKeys.map((date) => ({
      date,
      label: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
      newGuests: newMap.get(date) || 0,
      activeGuests: activeMap.get(date) || 0,
    }));

    const row = (rows[0] || {}) as Record<string, unknown>;
    const registeredUsers = Number(row.registered_users || 0);
    const todayGenerations = Math.max(
      Number(row.today_quizzes || 0),
      Number(row.today_guest_gens || 0)
    );
    const totalAttempts = Number(row.total_attempts || 0);

    return {
      totalUsers: registeredUsers,
      totalQuizzesCreatedToday: todayGenerations,
      totalQuizzesCompleted: totalAttempts,
      uniqueVisitors: Number(row.unique_visitors || 0),
      totalVisits: Number(row.total_visits || 0),
      registeredUsers,
      totalGuests: Number(row.total_guests || 0),
      todayGenerations,
      pendingDraftQuestions: Number(row.pending_drafts || 0),
      totalQuizzes: Number(row.total_quizzes || 0),
      totalAttempts,
      todayAttempts: Number(row.today_attempts || 0),
      guestDailyTraffic,
      todayQuizCreations,
    };
  } catch (error) {
    throw classifyStorageError(
      error,
      'Không thể truy vấn thống kê quản trị từ MySQL.'
    );
  }
}

export async function listAdminUsers(): Promise<AdminUserStats[]> {
  const today = getTodayDateKey();
  if (isMemoryMode()) {
    const nowMs = Date.now();
    return [...memStore.usersById.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => {
        const userQuizzes = [...memStore.quizzes.values()].filter(
          (q) => q.userId === u.user.id
        );
        const userAttempts = [...memStore.attempts.values()].filter(
          (a) => a.userId === u.user.id
        );
        const averageScore =
          userAttempts.length > 0
            ? userAttempts.reduce((acc, a) => acc + a.record.attempt.score, 0) /
              userAttempts.length
            : null;
        const activeSessionCount = [...memStore.sessions.values()].filter(
          (s) => s.userId === u.user.id && s.expiresAtMs > nowMs
        ).length;
        return {
          id: u.user.id,
          email: u.user.email,
          displayName: u.user.displayName,
          role: u.user.role,
          status: u.status,
          createdAt: u.createdAt,
          lastLoginAt: u.lastLoginAt,
          createdQuizCount: userQuizzes.length,
          createdQuizCountToday: userQuizzes.filter((q) => q.createdAt.slice(0, 10) === today)
            .length,
          aiRequestCount: userQuizzes.filter((q) => getQuizOrigin(q.quiz).origin === 'Prompt')
            .length,
          uploadedFileBytes: null,
          activeSessionCount,
          attemptCount: userAttempts.length,
          averageScore,
        };
      });
  }

  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT u.id, u.email, u.display_name, u.role, u.status, u.created_at, u.last_login_at,
       (SELECT COUNT(*) FROM quizai_quizzes q WHERE q.user_id = u.id) AS created_quiz_count,
       (SELECT COUNT(*) FROM quizai_quizzes q
        WHERE q.user_id = u.id AND LEFT(q.created_at, 10) = ?) AS created_quiz_count_today,
       (SELECT COUNT(*) FROM quizai_quizzes q
        WHERE q.user_id = u.id
          AND JSON_UNQUOTE(JSON_EXTRACT(q.payload, '$.originType')) = 'AI_TEXT') AS ai_request_count,
       (SELECT COUNT(*) FROM quizai_sessions s
        WHERE s.user_id = u.id AND s.expires_at > UTC_TIMESTAMP()) AS active_session_count,
       (SELECT COUNT(*) FROM quizai_attempts a WHERE a.user_id = u.id) AS attempt_count,
       (SELECT AVG(CAST(JSON_UNQUOTE(JSON_EXTRACT(a.attempt_payload, '$.score')) AS DECIMAL(8,3)))
        FROM quizai_attempts a WHERE a.user_id = u.id) AS average_score
     FROM quizai_users u
     ORDER BY u.created_at DESC`,
    [today]
  );
  return rows.map((row) => ({
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name),
    role: row.role === 'admin' ? 'admin' : 'user',
    status: row.status === 'banned' ? 'banned' : 'active',
    createdAt: String(row.created_at),
    lastLoginAt: row.last_login_at
      ? row.last_login_at instanceof Date
        ? row.last_login_at.toISOString()
        : String(row.last_login_at)
      : null,
    createdQuizCount: Number(row.created_quiz_count),
    createdQuizCountToday: Number(row.created_quiz_count_today || 0),
    aiRequestCount: Number(row.ai_request_count || 0),
    uploadedFileBytes: null,
    activeSessionCount: Number(row.active_session_count || 0),
    attemptCount: Number(row.attempt_count),
    averageScore: row.average_score === null ? null : Number(row.average_score),
  }));
}

export async function setUserStatus(
  userId: string,
  status: 'active' | 'banned'
): Promise<boolean> {
  if (isMemoryMode()) {
    const record = memStore.usersById.get(userId);
    if (!record) return false;
    record.status = status;
    record.user = { ...record.user, status };
    if (status === 'banned') {
      for (const [tokenHash, session] of memStore.sessions) {
        if (session.userId === userId) {
          memStore.sessions.delete(tokenHash);
        }
      }
    }
    return true;
  }

  return withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      'UPDATE quizai_users SET status = ? WHERE id = ?',
      [status, userId]
    );
    if (result.affectedRows === 0) return false;
    if (status === 'banned') {
      await connection.execute('DELETE FROM quizai_sessions WHERE user_id = ?', [userId]);
    }
    return true;
  });
}

function formatAdminAttempt(row: AdminAttemptRow): AdminQuizAttempt {
  const participant = row.participant
    || (row.visitor_id
      ? `Khách vãng lai (#${row.visitor_id.slice(0, 8)})`
      : 'Tài khoản không còn tồn tại');
  return {
    id: String(row.id),
    participant,
    userId: row.user_id ? String(row.user_id) : null,
    quizId: String(row.quiz_id),
    score: Number(row.score),
    correctCount: Number(row.correct_count),
    totalQuestions: Number(row.total_questions),
    durationSeconds: Number(row.duration_seconds),
    submittedAt:
      row.submitted_at instanceof Date
        ? row.submitted_at.toISOString()
        : String(row.submitted_at),
  };
}

function formatAdminUserAttempt(row: AdminUserAttemptRow): AdminQuizAttempt {
  const attempt = JSON.parse(row.attempt_payload) as QuizAttempt;
  return {
    id: row.id,
    participant: row.participant,
    userId: row.user_id ? String(row.user_id) : null,
    quizId: String(row.quiz_id),
    score: Number(attempt.score),
    correctCount: Number(attempt.correctCount),
    totalQuestions: Number(attempt.totalQuestions),
    durationSeconds: Number(attempt.timeSpentSeconds),
    submittedAt: attempt.completedAt || row.created_at,
  };
}

export async function listAdminQuizStats(): Promise<AdminQuizStats[]> {
  if (isMemoryMode()) {
    return [...memStore.quizzes.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((entry) => {
        const guestAttempts = memStore.examAttempts
          .filter((a) => a.quizId === entry.quiz.id && a.userId === null)
          .map((a) => ({
            id: String(a.id),
            participant: a.visitorId
              ? `Khách vãng lai (#${a.visitorId.slice(0, 8)})`
              : 'Tài khoản không còn tồn tại',
            userId: null,
            quizId: a.quizId,
            score: a.score,
            correctCount: a.correctCount,
            totalQuestions: a.totalQuestions,
            durationSeconds: a.durationSeconds,
            submittedAt: a.submittedAt,
          }));
        const quizAttemptRecords = [...memStore.attempts.values()].filter(
          (a) => a.record.quizSet.id === entry.quiz.id
        );
        const reviewAttemptCount = quizAttemptRecords.filter(
          (a) => a.record.attemptType === 'review'
        ).length;
        const timedAttemptCount = memStore.examAttempts.filter(
          (a) => a.quizId === entry.quiz.id
        ).length;
        const userAttempts = quizAttemptRecords
          .filter((a) => a.record.attemptType === 'quiz')
          .map((a) => ({
            id: a.record.attempt.id,
            participant:
              (a.userId && memStore.usersById.get(a.userId)?.user.displayName) || 'Không rõ',
            userId: a.userId,
            quizId: entry.quiz.id,
            score: a.record.attempt.score,
            correctCount: a.record.attempt.correctCount,
            totalQuestions: a.record.attempt.totalQuestions,
            durationSeconds: a.record.attempt.timeSpentSeconds,
            submittedAt: a.record.attempt.completedAt || a.createdAt,
          }));
        const allQuizAttempts = [...guestAttempts, ...userAttempts].sort(
          (l, r) => Date.parse(r.submittedAt) - Date.parse(l.submittedAt)
        );
        const averageScore =
          allQuizAttempts.length > 0
            ? allQuizAttempts.reduce((sum, a) => sum + a.score, 0) / allQuizAttempts.length
            : null;
        const creatorRecord = entry.userId ? memStore.usersById.get(entry.userId) : undefined;
        const creatorType = entry.isSample
          ? 'system'
          : entry.userId
            ? 'user'
            : entry.guestId
              ? 'guest'
              : 'system';
        const guestLabel = entry.guestId
          ? `Khách vãng lai (#${entry.guestId.slice(0, 8)})`
          : 'Khách vãng lai';
        return {
          id: entry.quiz.id,
          title: entry.quiz.title,
          subject: entry.subject,
          grade: entry.grade,
          totalQuestions: entry.quiz.questions.length,
          recommendedMinutes: entry.quiz.recommendedMinutes,
          attemptCount: entry.attemptCount,
          isPublic: entry.isPublic,
          creator: creatorRecord?.user.displayName
            || (entry.isSample ? 'Hệ thống' : entry.guestId ? guestLabel : 'Không rõ'),
          creatorId: entry.userId || entry.guestId || null,
          creatorEmail: creatorRecord?.user.email || null,
          creatorType,
          guestId: entry.guestId || null,
          createdAt: entry.createdAt,
          ...getQuizOrigin(entry.quiz, entry.knowledgePackageId
            ? memStore.knowledgePackages.get(entry.knowledgePackageId)
            : null),
          practiceAttemptCount: userAttempts.length,
          reviewAttemptCount,
          timedAttemptCount,
          averageScore,
          attempts: allQuizAttempts,
        };
      });
  }

  const [quizRows] = await getPool().query<AdminQuizRow[]>(
    `SELECT q.id, q.payload, q.subject, q.grade, q.is_public, q.attempt_count, q.created_at,
       q.user_id AS creator_id, q.guest_id, q.is_sample, u.email AS creator_email,
       COALESCE(
         u.display_name,
         CASE WHEN q.is_sample THEN 'Hệ thống'
              WHEN q.guest_id IS NOT NULL THEN CONCAT('Khách vãng lai (#', LEFT(q.guest_id, 8), ')')
              ELSE 'Không rõ' END
       ) AS creator,
       (SELECT COUNT(*) FROM quizai_attempts pa
        WHERE pa.quiz_id = q.id AND pa.attempt_type = 'quiz') AS practice_attempt_count,
       (SELECT COUNT(*) FROM quizai_attempts ra
        WHERE ra.quiz_id = q.id AND ra.attempt_type = 'review') AS review_attempt_count,
       (SELECT COUNT(*) FROM quizai_exam_attempts ea
        WHERE ea.quiz_id = q.id) AS timed_attempt_count,
       averages.average_score
     FROM quizai_quizzes q
     LEFT JOIN quizai_users u ON u.id = q.user_id
     LEFT JOIN (
       SELECT scores.quiz_id, AVG(scores.score) AS average_score
       FROM (
         SELECT a.quiz_id,
           CAST(JSON_UNQUOTE(JSON_EXTRACT(a.attempt_payload, '$.score')) AS DECIMAL(8,3)) AS score
         FROM quizai_attempts a
         WHERE a.attempt_type = 'quiz'
         UNION ALL
         SELECT a.quiz_id, a.score
         FROM quizai_exam_attempts a
         WHERE a.user_id IS NULL
       ) scores
       GROUP BY scores.quiz_id
     ) averages ON averages.quiz_id = q.id
     ORDER BY q.created_at DESC`
  );
  const [guestAttemptRows] = await getPool().query<AdminAttemptRow[]>(
    `SELECT a.id, a.attempt_id, a.quiz_id, a.user_id, a.visitor_id, a.score,
       a.total_questions, a.correct_count, a.duration_seconds, a.submitted_at,
       u.display_name AS participant
     FROM quizai_exam_attempts a
     LEFT JOIN quizai_users u ON u.id = a.user_id
     WHERE a.user_id IS NULL
     ORDER BY a.submitted_at DESC`
  );
  const [userAttemptRows] = await getPool().query<AdminUserAttemptRow[]>(
    `SELECT a.id, a.quiz_id, a.user_id, a.guest_id, a.attempt_type,
       a.attempt_payload, a.quiz_payload, a.created_at,
       u.display_name AS participant
     FROM quizai_attempts a
     JOIN quizai_users u ON u.id = a.user_id
     WHERE a.attempt_type = 'quiz'
     ORDER BY a.created_at DESC`
  );
  const attemptsByQuiz = new Map<string, AdminQuizAttempt[]>();
  for (const row of guestAttemptRows) {
    const attempts = attemptsByQuiz.get(row.quiz_id) || [];
    attempts.push(formatAdminAttempt(row));
    attemptsByQuiz.set(row.quiz_id, attempts);
  }
  for (const row of userAttemptRows) {
    const attempts = attemptsByQuiz.get(row.quiz_id) || [];
    attempts.push(formatAdminUserAttempt(row));
    attemptsByQuiz.set(row.quiz_id, attempts);
  }
  return quizRows.map((row) => {
    const quiz = JSON.parse(row.payload) as QuizSet;
    const guestId = row.guest_id ? String(row.guest_id) : null;
    const isSample = Boolean(row.is_sample);
    const creatorType = isSample
      ? 'system'
      : row.creator_id
        ? 'user'
        : guestId
          ? 'guest'
          : 'system';
    return {
      id: row.id,
      title: quiz.title,
      subject: row.subject,
      grade: row.grade,
      totalQuestions: quiz.questions.length,
      recommendedMinutes: quiz.recommendedMinutes,
      attemptCount: Number(row.attempt_count),
      isPublic: Boolean(row.is_public),
      creator: row.creator,
      creatorId: row.creator_id ? String(row.creator_id) : guestId,
      creatorEmail: row.creator_email ? String(row.creator_email) : null,
      creatorType,
      guestId,
      createdAt: toIsoString(row.created_at),
      ...getQuizOrigin(quiz),
      practiceAttemptCount: Number(row.practice_attempt_count || 0),
      reviewAttemptCount: Number(row.review_attempt_count || 0),
      timedAttemptCount: Number(row.timed_attempt_count || 0),
      averageScore: row.average_score === null ? null : Number(row.average_score),
      attempts: attemptsByQuiz.get(row.id) || [],
    };
  });
}

export async function listAdminAttempts(): Promise<AdminAttemptStats[]> {
  if (isMemoryMode()) {
    const guestAttempts: AdminAttemptStats[] = memStore.examAttempts
      .filter((a) => a.userId === null)
      .map((a) => {
        const q = memStore.quizzes.get(a.quizId);
        return {
          id: String(a.id),
          participant: a.visitorId
            ? `Khách vãng lai (#${a.visitorId.slice(0, 8)})`
            : 'Tài khoản không còn tồn tại',
          userId: null,
          quizId: a.quizId,
          visitorId: a.visitorId,
          mode: 'timed',
          score: a.score,
          correctCount: a.correctCount,
          totalQuestions: a.totalQuestions,
          durationSeconds: a.durationSeconds,
          submittedAt: a.submittedAt,
          quizTitle: q?.quiz.title || a.quizSet.title || 'Đề đã xóa',
          subject: q?.subject || 'Khác',
          grade: q?.grade || 'Chưa phân loại',
        };
      });
    const userAttempts: AdminAttemptStats[] = [...memStore.attempts.values()].map((a) => {
      const q = memStore.quizzes.get(a.record.quizSet.id);
      return {
        id: a.record.attempt.id,
        participant:
          (a.userId && memStore.usersById.get(a.userId)?.user.displayName) || 'Không rõ',
        userId: a.userId,
        quizId: a.record.quizSet.id,
        visitorId: null,
        mode: a.record.attemptType === 'review' ? 'review' : 'practice',
        score: a.record.attempt.score,
        correctCount: a.record.attempt.correctCount,
        totalQuestions: a.record.attempt.totalQuestions,
        durationSeconds: a.record.attempt.timeSpentSeconds,
        submittedAt: a.record.attempt.completedAt || a.createdAt,
        quizTitle: a.record.quizSet.title || 'Đề đã xóa',
        subject: q?.subject || a.record.quizSet.subject || 'Khác',
        grade: q?.grade || a.record.quizSet.grade || 'Chưa phân loại',
      };
    });
    return [...guestAttempts, ...userAttempts].sort(
      (left, right) => Date.parse(right.submittedAt) - Date.parse(left.submittedAt)
    );
  }

  const [guestRows] = await getPool().query<AdminAttemptRow[]>(
    `SELECT a.id, a.attempt_id, a.quiz_id, a.user_id, a.visitor_id, a.score,
       a.total_questions, a.correct_count, a.duration_seconds, a.submitted_at,
       q.payload AS quiz_payload,
       q.subject, q.grade
     FROM quizai_exam_attempts a
     JOIN quizai_quizzes q ON q.id = a.quiz_id
     WHERE a.user_id IS NULL
     ORDER BY a.submitted_at DESC`
  );
  const [userRows] = await getPool().query<AdminUserAttemptRow[]>(
    `SELECT a.id, a.quiz_id, a.user_id, a.guest_id, a.attempt_type,
       a.attempt_payload, a.quiz_payload, a.created_at,
       q.subject, q.grade, u.display_name AS participant
     FROM quizai_attempts a
     LEFT JOIN quizai_quizzes q ON q.id = a.quiz_id
     JOIN quizai_users u ON u.id = a.user_id
     ORDER BY a.created_at DESC`
  );
  const guestAttempts: AdminAttemptStats[] = guestRows.map((row) => {
    const quiz = JSON.parse(row.quiz_payload || '{}') as QuizSet;
    return {
      ...formatAdminAttempt(row),
      visitorId: row.visitor_id ? String(row.visitor_id) : null,
      mode: 'timed',
      quizTitle: quiz.title || 'Đề đã xóa',
      subject: row.subject || 'Khác',
      grade: row.grade || 'Chưa phân loại',
    };
  });
  const userAttempts: AdminAttemptStats[] = userRows.map((row) => {
    const quiz = JSON.parse(row.quiz_payload) as QuizSet;
    return {
      ...formatAdminUserAttempt(row),
      visitorId: null,
      mode: row.attempt_type === 'review' ? 'review' : 'practice',
      quizTitle: quiz.title || 'Đề đã xóa',
      subject: row.subject || quiz.subject || 'Khác',
      grade: row.grade || quiz.grade || 'Chưa phân loại',
    };
  });
  return [...guestAttempts, ...userAttempts].sort(
    (left, right) => Date.parse(right.submittedAt) - Date.parse(left.submittedAt)
  );
}

export async function setQuizVisibility(id: string, isPublic: boolean): Promise<boolean> {
  if (isMemoryMode()) {
    const entry = memStore.quizzes.get(id);
    if (!entry) return false;
    entry.isPublic = isPublic;
    entry.quiz = { ...entry.quiz, isPublic };
    return true;
  }

  const [result] = await getPool().execute<ResultSetHeader>(
    'UPDATE quizai_quizzes SET is_public = ? WHERE id = ?',
    [isPublic, id]
  );
  return result.affectedRows > 0;
}

export async function deleteQuiz(id: string): Promise<boolean> {
  if (isMemoryMode()) {
    if (!memStore.quizzes.delete(id)) return false;
    memStore.examAttempts = memStore.examAttempts.filter((a) => a.quizId !== id);
    for (const [draftId, draft] of memStore.draftQuestions) {
      if (draft.quizId === id) memStore.draftQuestions.delete(draftId);
    }
    return true;
  }

  return withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      'DELETE FROM quizai_quizzes WHERE id = ?',
      [id]
    );
    if (result.affectedRows === 0) return false;
    await connection.execute('DELETE FROM quizai_draft_questions WHERE quiz_id = ?', [id]);
    return true;
  });
}

export async function getQuizAttemptRecord(
  userId: string,
  attemptId: string
): Promise<QuizAttemptRecord | null> {
  if (isMemoryMode()) {
    const entry = memStore.attempts.get(attemptId);
    if (!entry || entry.userId !== userId) return null;
    return entry.record;
  }

  const [rows] = await getPool().execute<QuizAttemptRow[]>(
    `SELECT id, attempt_type, source_attempt_id, attempt_payload, quiz_payload
     FROM quizai_attempts WHERE user_id = ? AND id = ?`,
    [userId, attemptId]
  );
  if (!rows.length) return null;
  return {
    attempt: JSON.parse(rows[0].attempt_payload) as QuizAttemptRecord['attempt'],
    quizSet: sanitizeQuizSetDiagrams(JSON.parse(rows[0].quiz_payload) as QuizSet),
    attemptType: rows[0].attempt_type,
    sourceAttemptId: rows[0].source_attempt_id || undefined,
  };
}

export async function listQuizAttemptRecords(userId: string): Promise<QuizAttemptRecord[]> {
  if (isMemoryMode()) {
    return [...memStore.attempts.values()]
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((entry) => entry.record);
  }

  const [rows] = await getPool().execute<QuizAttemptRow[]>(
    `SELECT id, attempt_type, source_attempt_id, attempt_payload, quiz_payload
     FROM quizai_attempts WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
  return rows.map((row) => ({
    attempt: JSON.parse(row.attempt_payload) as QuizAttemptRecord['attempt'],
    quizSet: sanitizeQuizSetDiagrams(JSON.parse(row.quiz_payload) as QuizSet),
    attemptType: row.attempt_type,
    sourceAttemptId: row.source_attempt_id || undefined,
  }));
}

export async function saveAiRequest(req: ParsedQuizRequest): Promise<ParsedQuizRequest> {
  if (isMemoryMode()) {
    memStore.requests.set(req.id, req);
    return req;
  }

  await getPool().execute(
    `INSERT INTO quizai_requests (id, payload, created_at)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE payload = VALUES(payload)`,
    [req.id, JSON.stringify(req), req.createdAt]
  );
  return req;
}

export async function getAiRequest(id: string): Promise<ParsedQuizRequest | null> {
  if (isMemoryMode()) {
    return memStore.requests.get(id) ?? null;
  }

  const [rows] = await getPool().execute<PayloadRow[]>(
    'SELECT payload FROM quizai_requests WHERE id = ?',
    [id]
  );
  return rows.length ? (JSON.parse(rows[0].payload) as ParsedQuizRequest) : null;
}

export async function saveKnowledgePackage(pkg: KnowledgePackage): Promise<KnowledgePackage> {
  if (isMemoryMode()) {
    memStore.requests.set(pkg.request.id, pkg.request);
    memStore.knowledgePackages.set(pkg.id, pkg);
    return pkg;
  }

  await withTransaction((connection) => storeKnowledgePackage(connection, pkg));
  return pkg;
}

export async function getKnowledgePackage(id: string): Promise<KnowledgePackage | null> {
  if (isMemoryMode()) {
    return memStore.knowledgePackages.get(id) ?? null;
  }

  const [rows] = await getPool().execute<PayloadRow[]>(
    'SELECT payload FROM quizai_knowledge_packages WHERE id = ?',
    [id]
  );
  return rows.length ? (JSON.parse(rows[0].payload) as KnowledgePackage) : null;
}

export async function saveQuizAndSources(
  quiz: QuizSet,
  knowledgePackage: KnowledgePackage | undefined,
  userId: string
): Promise<QuizSet> {
  const safeQuiz = sanitizeQuizSetDiagrams(quiz);

  if (isMemoryMode()) {
    if (knowledgePackage) {
      const confirmedPackage = withKnowledgeReviewStatus(
        { ...knowledgePackage, updatedAt: new Date().toISOString() },
        'CONFIRMED'
      );
      memStore.requests.set(confirmedPackage.request.id, confirmedPackage.request);
      memStore.knowledgePackages.set(confirmedPackage.id, confirmedPackage);
    }
    const existing = memStore.quizzes.get(safeQuiz.id);
    memStore.quizzes.set(safeQuiz.id, {
      quiz: safeQuiz,
      userId,
      knowledgePackageId: safeQuiz.knowledgePackageId || null,
      createdAt: safeQuiz.createdAt,
      subject: safeQuiz.subject?.trim() || 'Khác',
      grade: safeQuiz.grade?.trim() || 'Chưa phân loại',
      isPublic: safeQuiz.isPublic === true,
      isSample: safeQuiz.isSample === true,
      attemptCount: existing?.attemptCount ?? 0,
    });
    return safeQuiz;
  }

  await withTransaction(async (connection) => {
    if (knowledgePackage) {
      const confirmedPackage = withKnowledgeReviewStatus(
        { ...knowledgePackage, updatedAt: new Date().toISOString() },
        'CONFIRMED'
      );
      await storeKnowledgePackage(connection, confirmedPackage);
    }
    await storeQuiz(connection, safeQuiz, userId);
  });
  return safeQuiz;
}

export async function saveQuizForUser(quiz: QuizSet, userId: string): Promise<QuizSet> {
  if (isMemoryMode()) {
    const safeQuiz = sanitizeQuizSetDiagrams(quiz);
    const existing = memStore.quizzes.get(safeQuiz.id);
    if (existing && existing.userId !== userId) {
      throw new Error('Không thể ghi đè bộ đề không thuộc tài khoản này.');
    }
    memStore.quizzes.set(safeQuiz.id, {
      quiz: safeQuiz,
      userId,
      knowledgePackageId: safeQuiz.knowledgePackageId || null,
      createdAt: safeQuiz.createdAt,
      subject: safeQuiz.subject?.trim() || 'Khác',
      grade: safeQuiz.grade?.trim() || 'Chưa phân loại',
      isPublic: safeQuiz.isPublic === true,
      isSample: safeQuiz.isSample === true,
      attemptCount: existing?.attemptCount ?? 0,
    });
    await linkDraftQuestionsToQuiz(safeQuiz, 'user', userId);
    return safeQuiz;
  }

  await withTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      'SELECT user_id FROM quizai_quizzes WHERE id = ? FOR UPDATE',
      [quiz.id]
    );
    if (rows.length > 0 && rows[0].user_id !== userId) {
      throw new Error('Không thể ghi đè bộ đề không thuộc tài khoản này.');
    }
    await storeQuiz(connection, quiz, userId);
  });
  await linkDraftQuestionsToQuiz(quiz, 'user', userId);
  return sanitizeQuizSetDiagrams(quiz);
}

// Document-flow drafts are stored before the quiz exists; attach them once the creator saves it.
async function linkDraftQuestionsToQuiz(
  quiz: QuizSet,
  creatorType: 'user' | 'guest',
  creatorId: string
): Promise<void> {
  const questionIds = quiz.questions.map((q) => q.id).filter(Boolean);
  if (!questionIds.length) return;
  const subject = quiz.subject?.trim() || 'Khác';
  const grade = quiz.grade?.trim() || 'Chưa phân loại';

  if (isMemoryMode()) {
    const idSet = new Set(questionIds);
    for (const draft of memStore.draftQuestions.values()) {
      if (
        draft.quizId === null &&
        draft.creatorType === creatorType &&
        draft.creatorId === creatorId &&
        idSet.has(draft.question.id)
      ) {
        draft.quizId = quiz.id;
        draft.quizTitle = quiz.title;
        draft.subject = subject;
        draft.grade = grade;
      }
    }
    return;
  }

  try {
    await getPool().query(
      `UPDATE quizai_draft_questions
       SET quiz_id = ?, quiz_title = ?, subject = ?, grade = ?
       WHERE quiz_id IS NULL AND creator_type = ? AND creator_id = ?
         AND JSON_UNQUOTE(JSON_EXTRACT(question_payload, '$.id')) IN (?)`,
      [
        quiz.id,
        quiz.title.slice(0, 255),
        subject.slice(0, 100),
        grade.slice(0, 50),
        creatorType,
        creatorId.slice(0, 191),
        questionIds,
      ]
    );
  } catch (error) {
    console.warn('[QuizAI][draft-link] Could not link draft questions to quiz:', error);
  }
}

function quizFromRow(row: QuizRow): QuizSet {
  const quiz = JSON.parse(row.payload) as QuizSet;
  return sanitizeQuizSetDiagrams({
    ...quiz,
    subject: row.subject,
    grade: row.grade,
    isPublic: Boolean(row.is_public),
    isSample: row.is_sample !== undefined ? Boolean(row.is_sample) : quiz.isSample,
    attemptCount: Number(row.attempt_count),
  });
}

function quizFromMemoryEntry(entry: MemoryQuizRecord): QuizSet {
  return sanitizeQuizSetDiagrams({
    ...entry.quiz,
    subject: entry.subject,
    grade: entry.grade,
    isPublic: entry.isPublic,
    isSample: entry.isSample,
    attemptCount: entry.attemptCount,
  });
}

export async function getQuizById(id: string, userId?: string): Promise<QuizSet | null> {
  if (isMemoryMode()) {
    const entry = memStore.quizzes.get(id);
    if (!entry) return null;
    if (userId && entry.userId !== userId) return null;
    return quizFromMemoryEntry(entry);
  }

  const query = userId
    ? 'SELECT id, payload, subject, grade, is_public, attempt_count FROM quizai_quizzes WHERE id = ? AND user_id = ?'
    : 'SELECT id, payload, subject, grade, is_public, attempt_count FROM quizai_quizzes WHERE id = ?';
  const params = userId ? [id, userId] : [id];
  const [rows] = await getPool().execute<QuizRow[]>(
    query,
    params
  );
  return rows.length ? quizFromRow(rows[0]) : null;
}

export async function listQuizzes(userId: string): Promise<QuizSet[]> {
  if (isMemoryMode()) {
    return [...memStore.quizzes.values()]
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(quizFromMemoryEntry);
  }

  const [rows] = await getPool().execute<QuizRow[]>(
    `SELECT id, payload, subject, grade, is_public, attempt_count
     FROM quizai_quizzes WHERE user_id = ? ORDER BY created_at DESC`,
    [userId]
  );
  return rows.map(quizFromRow);
}

export async function listPublicQuizzes(filters: {
  subject?: string;
  grade?: string;
  search?: string;
}): Promise<PublicQuizSummary[]> {
  if (isMemoryMode()) {
    const subjectAliases = filters.subject
      ? new Set(getSampleSubjectAliases(filters.subject).map((s) => s.toLowerCase()))
      : null;
    const gradeAliases = filters.grade
      ? new Set(getSampleGradeAliases(filters.grade).map((g) => g.toLowerCase()))
      : null;
    const searchLower = filters.search?.toLowerCase();

    return [...memStore.quizzes.values()]
      .filter((entry) => {
        // Kho đề công khai gồm đề public + đề mẫu hệ thống.
        if (!entry.isPublic && !entry.isSample) return false;
        if (subjectAliases && !subjectAliases.has(entry.subject.toLowerCase())) return false;
        if (gradeAliases && !gradeAliases.has(entry.grade.toLowerCase())) return false;
        if (searchLower) {
          const hay = `${entry.quiz.title} ${entry.subject} ${entry.grade}`.toLowerCase();
          if (!hay.includes(searchLower)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((entry) => ({
        id: entry.quiz.id,
        title: entry.quiz.title,
        subject: entry.subject,
        grade: entry.grade,
        totalQuestions: entry.quiz.questions.length,
        recommendedMinutes: entry.quiz.recommendedMinutes,
        attemptCount: entry.attemptCount,
      }));
  }

  // Đề mẫu (is_sample) luôn nằm trong kho đề, kể cả khi is_public bị tắt nhầm.
  const conditions = ['(is_public = TRUE OR is_sample = TRUE)'];
  const params: string[] = [];
  if (filters.subject) {
    const aliases = getSampleSubjectAliases(filters.subject);
    conditions.push(`LOWER(subject) IN (${aliases.map(() => 'LOWER(?)').join(', ')})`);
    params.push(...aliases);
  }
  if (filters.grade) {
    const aliases = getSampleGradeAliases(filters.grade);
    conditions.push(`LOWER(grade) IN (${aliases.map(() => 'LOWER(?)').join(', ')})`);
    params.push(...aliases);
  }
  if (filters.search) {
    conditions.push('(JSON_UNQUOTE(JSON_EXTRACT(payload, "$.title")) LIKE ? OR subject LIKE ? OR grade LIKE ?)');
    const search = `%${filters.search}%`;
    params.push(search, search, search);
  }
  const [rows] = await getPool().execute<QuizRow[]>(
    `SELECT id, payload, subject, grade, is_public, attempt_count
     FROM quizai_quizzes WHERE ${conditions.join(' AND ')}
     ORDER BY created_at DESC LIMIT 2000`,
    params
  );
  return rows.map((row) => {
    const quiz = JSON.parse(row.payload) as QuizSet;
    return {
      id: row.id,
      title: quiz.title,
      subject: row.subject,
      grade: row.grade,
      totalQuestions: quiz.questions.length,
      recommendedMinutes: quiz.recommendedMinutes,
      attemptCount: Number(row.attempt_count),
    };
  });
}

export async function getPublicQuiz(id: string): Promise<QuizSet | null> {
  if (isMemoryMode()) {
    const entry = memStore.quizzes.get(id);
    if (!entry || (!entry.isPublic && !entry.isSample)) return null;
    return quizFromMemoryEntry(entry);
  }

  const [rows] = await getPool().execute<QuizRow[]>(
    `SELECT id, payload, subject, grade, is_public, is_sample, attempt_count
     FROM quizai_quizzes WHERE id = ? AND (is_public = TRUE OR is_sample = TRUE)`,
    [id]
  );
  return rows.length ? quizFromRow(rows[0]) : null;
}

export async function insertSampleQuizzesIfEmpty(quizzes: QuizSet[]): Promise<number> {
  if (isMemoryMode()) {
    let inserted = 0;
    for (const quiz of quizzes) {
      if (memStore.quizzes.has(quiz.id)) continue;
      const safeQuiz = sanitizeQuizSetDiagrams({
        ...quiz,
        isPublic: true,
        isSample: true,
      });
      memStore.quizzes.set(safeQuiz.id, {
        quiz: safeQuiz,
        userId: null,
        knowledgePackageId: null,
        createdAt: safeQuiz.createdAt,
        subject: safeQuiz.subject?.trim() || 'Khác',
        grade: safeQuiz.grade?.trim() || 'Chưa phân loại',
        isPublic: true,
        isSample: true,
        attemptCount: 0,
      });
      inserted += 1;
    }
    return inserted;
  }

  const quizzesByPair = new Map<string, QuizSet[]>();
  for (const quiz of quizzes) {
    const pair = `${normalizeSampleSubject(quiz.subject || '')}\u0000${normalizeSampleGrade(quiz.grade || '')}`;
    const pairQuizzes = quizzesByPair.get(pair) || [];
    pairQuizzes.push(quiz);
    quizzesByPair.set(pair, pairQuizzes);
  }

  let inserted = 0;
  await withTransaction(async (connection) => {
    const [countRows] = await connection.query<RowDataPacket[]>(
      `SELECT subject, grade, COUNT(*) AS sample_count
       FROM quizai_quizzes
       WHERE is_sample = TRUE
       GROUP BY subject, grade`
    );
    const countsByPair = new Map<string, number>();
    for (const row of countRows) {
      const pair = `${normalizeSampleSubject(String(row.subject || ''))}\u0000${normalizeSampleGrade(String(row.grade || ''))}`;
      countsByPair.set(pair, (countsByPair.get(pair) || 0) + Number(row.sample_count || 0));
    }

    for (const [pair, pairQuizzes] of quizzesByPair) {
      let needed = Math.max(0, pairQuizzes.length - (countsByPair.get(pair) || 0));
      for (const quiz of pairQuizzes) {
        if (needed === 0) break;
        const safeQuiz = sanitizeQuizSetDiagrams({
          ...quiz,
          isPublic: true,
          isSample: true,
        });
        const [result] = await connection.execute<ResultSetHeader>(
          `INSERT IGNORE INTO quizai_quizzes
             (id, user_id, knowledge_package_id, created_at, payload, subject, grade, is_public, is_sample, attempt_count)
           VALUES (?, NULL, NULL, ?, ?, ?, ?, TRUE, TRUE, 0)`,
          [
            safeQuiz.id,
            safeQuiz.createdAt,
            JSON.stringify(safeQuiz),
            safeQuiz.subject?.trim() || 'Khác',
            safeQuiz.grade?.trim() || 'Chưa phân loại',
          ]
        );
        if (result.affectedRows > 0) {
          inserted += result.affectedRows;
          needed -= result.affectedRows;
        }
      }
    }
  });
  return inserted;
}

export async function listSampleQuizzes(
  subject: string,
  grade: string
): Promise<SampleQuizSummary[]> {
  if (isMemoryMode()) {
    const subjectAliases = new Set(getSampleSubjectAliases(subject).map((s) => s.toLowerCase()));
    const gradeAliases = new Set(getSampleGradeAliases(grade).map((g) => g.toLowerCase()));
    return [...memStore.quizzes.values()]
      .filter(
        (entry) =>
          entry.isSample &&
          subjectAliases.has(entry.subject.toLowerCase()) &&
          gradeAliases.has(entry.grade.toLowerCase())
      )
      .sort((a, b) => a.quiz.id.localeCompare(b.quiz.id))
      .slice(0, 5)
      .map((entry) => {
        const quiz = entry.quiz;
        return {
          id: quiz.id,
          title: quiz.title,
          subject: entry.subject,
          grade: entry.grade,
          totalQuestions: quiz.questions.length,
          recommendedMinutes: quiz.recommendedMinutes,
          attemptCount: entry.attemptCount,
          isSample: entry.isSample,
          comprehensionCount: quiz.questions.filter((q) => q.cognitiveLevel === 'comprehension').length,
          applicationCount: quiz.questions.filter((q) => q.cognitiveLevel === 'application').length,
          advancedApplicationCount: quiz.questions.filter((q) => q.cognitiveLevel === 'advancedApplication').length,
        };
      });
  }

  const subjectAliases = getSampleSubjectAliases(subject);
  const gradeAliases = getSampleGradeAliases(grade);
  const [rows] = await getPool().execute<QuizRow[]>(
    `SELECT id, payload, subject, grade, is_public, is_sample, attempt_count
     FROM quizai_quizzes
     WHERE is_sample = TRUE
       AND LOWER(subject) IN (${subjectAliases.map(() => 'LOWER(?)').join(', ')})
       AND LOWER(grade) IN (${gradeAliases.map(() => 'LOWER(?)').join(', ')})
     ORDER BY id ASC
     LIMIT 5`,
    [...subjectAliases, ...gradeAliases]
  );
  return rows.map((row) => {
    const quiz = JSON.parse(row.payload) as QuizSet;
    const comprehensionCount = quiz.questions.filter(
      (q) => q.cognitiveLevel === 'comprehension'
    ).length;
    const applicationCount = quiz.questions.filter(
      (q) => q.cognitiveLevel === 'application'
    ).length;
    const advancedApplicationCount = quiz.questions.filter(
      (q) => q.cognitiveLevel === 'advancedApplication'
    ).length;
    return {
      id: row.id,
      title: quiz.title,
      subject: row.subject,
      grade: row.grade,
      totalQuestions: quiz.questions.length,
      recommendedMinutes: quiz.recommendedMinutes,
      attemptCount: Number(row.attempt_count),
      isSample: Boolean(row.is_sample),
      comprehensionCount,
      applicationCount,
      advancedApplicationCount,
    };
  });
}

export async function getQuizPublicHistory(quizId: string): Promise<QuizHistoryResponse | null> {
  if (isMemoryMode()) {
    const entry = memStore.quizzes.get(quizId);
    if (!entry || (!entry.isPublic && !entry.isSample)) return null;
    const matching = memStore.examAttempts
      .filter((a) => a.quizId === quizId)
      .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt));
    const averageScore =
      matching.length > 0
        ? matching.reduce((sum, a) => sum + a.score, 0) / matching.length
        : null;
    const attempts: QuizAttemptHistoryItem[] = matching.slice(0, 50).map((a) => ({
      id: a.attemptId,
      participant: a.userId
        ? memStore.usersById.get(a.userId)?.user.displayName || 'Người dùng ẩn danh'
        : 'Người dùng ẩn danh',
      score: a.score,
      correctCount: a.correctCount,
      totalQuestions: a.totalQuestions,
      durationSeconds: a.durationSeconds,
      submittedAt: a.submittedAt,
    }));
    return {
      quizId: entry.quiz.id,
      quizTitle: entry.quiz.title,
      attemptCount: entry.attemptCount,
      averageScore,
      attempts,
    };
  }

  const [quizRows] = await getPool().execute<QuizRow[]>(
    `SELECT id, payload, subject, grade, is_public, is_sample, attempt_count
     FROM quizai_quizzes
     WHERE id = ? AND (is_public = TRUE OR is_sample = TRUE)`,
    [quizId]
  );
  if (!quizRows.length) return null;

  const quizRow = quizRows[0];
  const quiz = JSON.parse(quizRow.payload) as QuizSet;

  const [statsRows] = await getPool().execute<RowDataPacket[]>(
    `SELECT AVG(score) AS average_score
     FROM quizai_exam_attempts
     WHERE quiz_id = ?`,
    [quizId]
  );

  const [attemptRows] = await getPool().execute<RowDataPacket[]>(
    `SELECT a.attempt_id, a.score, a.correct_count, a.total_questions,
            a.duration_seconds, a.submitted_at, u.display_name
     FROM quizai_exam_attempts a
     LEFT JOIN quizai_users u ON u.id = a.user_id
     WHERE a.quiz_id = ?
     ORDER BY a.submitted_at DESC
     LIMIT 50`,
    [quizId]
  );

  const attempts: QuizAttemptHistoryItem[] = attemptRows.map((row) => ({
    id: String(row.attempt_id),
    participant: row.display_name ? String(row.display_name) : 'Người dùng ẩn danh',
    score: Number(row.score),
    correctCount: Number(row.correct_count),
    totalQuestions: Number(row.total_questions),
    durationSeconds: Number(row.duration_seconds),
    submittedAt:
      row.submitted_at instanceof Date
        ? row.submitted_at.toISOString()
        : String(row.submitted_at),
  }));

  const rawAvg = statsRows[0]?.average_score;
  return {
    quizId: quizRow.id,
    quizTitle: quiz.title,
    attemptCount: Number(quizRow.attempt_count),
    averageScore: rawAvg === null || rawAvg === undefined ? null : Number(rawAvg),
    attempts,
  };
}

export function sanitizePublicQuiz(quiz: QuizSet): QuizSet {
  return {
    ...quiz,
    documentId: undefined,
    documentName: 'Đề thi công khai',
    documentExcerpt: undefined,
    chapters: undefined,
    knowledgeUnits: undefined,
    matrix: undefined,
    rawDocumentText: undefined,
    compiledKnowledgeText: undefined,
    webSources: undefined,
    aiRequest: undefined,
    knowledgePackageId: undefined,
    originNotice: undefined,
    freshnessWarning: undefined,
    questions: quiz.questions.map((question) => ({
      ...question,
      correctAnswer: 'A',
      explanation: '',
      sourceQuote: undefined,
      validation: { ...question.validation, issues: undefined },
      source: {
        ...question.source,
        documentId: '',
        documentName: 'Đề thi công khai',
        sourceChunkId: '',
        sourceText: '',
        generationReason: '',
        webSourceUrl: undefined,
        webSourceTitle: undefined,
      },
    })),
  };
}

export async function getQuizSources(quizId: string, userId: string): Promise<{
  quizId: string;
  originType: string;
  contentOrigin: string;
  originNotice?: string;
  freshnessWarning?: string;
  webSources: WebResearchSource[];
  knowledgePackage: KnowledgePackage | null;
  questionMappings: {
    questionId: string;
    questionNumber: number;
    knowledgeUnit: string;
    chapter: string;
    section: string;
    sourceText: string;
    generationReason: string;
    webSourceUrl?: string;
    webSourceTitle?: string;
  }[];
} | null> {
  const quiz = await getQuizById(quizId, userId);
  if (!quiz) return null;

  const knowledgePackage = quiz.knowledgePackageId
    ? await getKnowledgePackage(quiz.knowledgePackageId)
    : null;

  return {
    quizId: quiz.id,
    originType: quiz.originType || 'DOCUMENT',
    contentOrigin: quiz.contentOrigin || (knowledgePackage?.contentOrigin ?? 'AI_GENERATED'),
    originNotice: quiz.originNotice || knowledgePackage?.originNotice,
    freshnessWarning: quiz.freshnessWarning || knowledgePackage?.freshnessWarning,
    webSources: quiz.webSources || knowledgePackage?.webSources || [],
    knowledgePackage,
    questionMappings: quiz.questions.map((question) => ({
      questionId: question.id,
      questionNumber: question.questionNumber,
      knowledgeUnit: question.source.knowledgeUnit,
      chapter: question.source.chapter,
      section: question.source.section,
      sourceText: question.source.sourceText,
      generationReason: question.source.generationReason,
      webSourceUrl: question.source.webSourceUrl,
      webSourceTitle: question.source.webSourceTitle,
    })),
  };
}

// ==========================================
// GUEST MODE, RATE LIMIT, MERGE & ADMIN MODERATION
// ==========================================

export const GUEST_DAILY_GENERATION_LIMIT = 3;

export interface GuestSessionInfo {
  guestId: string;
  createdAt: string;
  lastActiveAt: string;
  generatedCount: number;
  dailyGeneratedCount: number;
  dailyResetDate: string;
  isBlocked: boolean;
  mergedUserId: string | null;
  userAgent: string;
}

export async function touchGuestSession(
  guestId: string,
  userAgent: string
): Promise<GuestSessionInfo> {
  const today = getTodayDateKey();
  const nowIso = new Date().toISOString();

  if (isMemoryMode()) {
    const existing = memStore.guestSessions.get(guestId);
    if (!existing) {
      const created: MemoryGuestSessionRecord = {
        guestId,
        createdAt: nowIso,
        lastActiveAt: nowIso,
        generatedCount: 0,
        dailyGeneratedCount: 0,
        dailyResetDate: today,
        isBlocked: false,
        mergedUserId: null,
        userAgent: userAgent.slice(0, 255),
      };
      memStore.guestSessions.set(guestId, created);
      return { ...created };
    }
    if (existing.dailyResetDate !== today) {
      existing.dailyGeneratedCount = 0;
      existing.dailyResetDate = today;
    }
    existing.lastActiveAt = nowIso;
    if (userAgent) existing.userAgent = userAgent.slice(0, 255);
    return { ...existing };
  }

  await getPool().execute(
    `INSERT INTO guest_sessions
       (guest_id, created_at, last_active_at, generated_count, daily_generated_count, daily_reset_date, is_blocked, user_agent)
     VALUES (?, UTC_TIMESTAMP(), UTC_TIMESTAMP(), 0, 0, ?, FALSE, ?)
     ON DUPLICATE KEY UPDATE
       daily_generated_count = IF(daily_reset_date = ?, daily_generated_count, 0),
       daily_reset_date = ?,
       last_active_at = UTC_TIMESTAMP(),
       user_agent = IF(? <> '', ?, user_agent)`,
    [
      guestId,
      today,
      userAgent.slice(0, 255),
      today,
      today,
      userAgent.slice(0, 255),
      userAgent.slice(0, 255),
    ]
  );

  const [rows] = await getPool().execute<RowDataPacket[]>(
    `SELECT guest_id, created_at, last_active_at, generated_count,
            daily_generated_count, daily_reset_date, is_blocked, merged_user_id, user_agent
     FROM guest_sessions WHERE guest_id = ?`,
    [guestId]
  );
  const row = rows[0];
  return {
    guestId: String(row.guest_id),
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    lastActiveAt:
      row.last_active_at instanceof Date
        ? row.last_active_at.toISOString()
        : String(row.last_active_at),
    generatedCount: Number(row.generated_count || 0),
    dailyGeneratedCount: Number(row.daily_generated_count || 0),
    dailyResetDate: String(row.daily_reset_date || today),
    isBlocked: Boolean(row.is_blocked),
    mergedUserId: row.merged_user_id ? String(row.merged_user_id) : null,
    userAgent: String(row.user_agent || ''),
  };
}

export async function incrementGuestGenerationCount(guestId: string): Promise<GuestSessionInfo> {
  const today = getTodayDateKey();
  const nowIso = new Date().toISOString();

  if (isMemoryMode()) {
    const existing =
      memStore.guestSessions.get(guestId) ||
      ({
        guestId,
        createdAt: nowIso,
        lastActiveAt: nowIso,
        generatedCount: 0,
        dailyGeneratedCount: 0,
        dailyResetDate: today,
        isBlocked: false,
        mergedUserId: null,
        userAgent: '',
      } as MemoryGuestSessionRecord);
    if (existing.dailyResetDate !== today) {
      existing.dailyGeneratedCount = 0;
      existing.dailyResetDate = today;
    }
    existing.generatedCount += 1;
    existing.dailyGeneratedCount += 1;
    existing.lastActiveAt = nowIso;
    memStore.guestSessions.set(guestId, existing);
    return { ...existing };
  }

  await getPool().execute(
    `INSERT INTO guest_sessions
       (guest_id, created_at, last_active_at, generated_count, daily_generated_count, daily_reset_date, is_blocked, user_agent)
     VALUES (?, UTC_TIMESTAMP(), UTC_TIMESTAMP(), 1, 1, ?, FALSE, '')
     ON DUPLICATE KEY UPDATE
       generated_count = generated_count + 1,
       daily_generated_count = IF(daily_reset_date = ?, daily_generated_count + 1, 1),
       daily_reset_date = ?,
       last_active_at = UTC_TIMESTAMP()`,
    [guestId, today, today, today]
  );

  return touchGuestSession(guestId, '');
}

export async function saveGuestQuizDraft(quiz: QuizSet, guestId: string): Promise<QuizSet> {
  const safeQuiz = sanitizeQuizSetDiagrams({ ...quiz, isPublic: false });
  if (isMemoryMode()) {
    const existing = memStore.quizzes.get(safeQuiz.id);
    if (existing && existing.userId) return safeQuiz;
    memStore.quizzes.set(safeQuiz.id, {
      quiz: safeQuiz,
      userId: null,
      guestId,
      knowledgePackageId: safeQuiz.knowledgePackageId || null,
      createdAt: safeQuiz.createdAt,
      subject: safeQuiz.subject?.trim() || 'Khác',
      grade: safeQuiz.grade?.trim() || 'Chưa phân loại',
      isPublic: false,
      isSample: false,
      attemptCount: existing?.attemptCount ?? 0,
    });
    await linkDraftQuestionsToQuiz(safeQuiz, 'guest', guestId);
    return safeQuiz;
  }

  await getPool().execute(
    `INSERT INTO quizai_quizzes
       (id, user_id, guest_id, knowledge_package_id, created_at, payload, subject, grade, is_public, is_sample, attempt_count)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, FALSE, FALSE, 0)
     ON DUPLICATE KEY UPDATE
       payload = IF(user_id IS NULL, VALUES(payload), payload),
       guest_id = IF(user_id IS NULL, VALUES(guest_id), guest_id)`,
    [
      safeQuiz.id,
      guestId,
      safeQuiz.knowledgePackageId || null,
      safeQuiz.createdAt,
      JSON.stringify(safeQuiz),
      safeQuiz.subject?.trim() || 'Khác',
      safeQuiz.grade?.trim() || 'Chưa phân loại',
    ]
  );
  await linkDraftQuestionsToQuiz(safeQuiz, 'guest', guestId);
  return safeQuiz;
}

export async function saveGuestAttemptDraft(
  guestId: string,
  record: QuizAttemptRecord
): Promise<QuizAttemptRecord> {
  const safeRecord: QuizAttemptRecord = {
    ...record,
    quizSet: sanitizeQuizSetDiagrams(record.quizSet),
  };

  if (isMemoryMode()) {
    const existing = memStore.attempts.get(safeRecord.attempt.id);
    if (existing && existing.userId) return existing.record;
    memStore.attempts.set(safeRecord.attempt.id, {
      userId: null,
      guestId,
      record: safeRecord,
      createdAt: safeRecord.attempt.completedAt,
    });
    return safeRecord;
  }

  await getPool().execute(
    `INSERT INTO quizai_attempts
       (id, user_id, guest_id, quiz_id, attempt_type, source_attempt_id, attempt_payload, quiz_payload, created_at)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       attempt_payload = IF(user_id IS NULL, VALUES(attempt_payload), attempt_payload),
       quiz_payload = IF(user_id IS NULL, VALUES(quiz_payload), quiz_payload)`,
    [
      safeRecord.attempt.id,
      guestId,
      safeRecord.quizSet.id,
      safeRecord.attemptType,
      safeRecord.sourceAttemptId || null,
      JSON.stringify(safeRecord.attempt),
      JSON.stringify(safeRecord.quizSet),
      safeRecord.attempt.completedAt,
    ]
  );
  return safeRecord;
}

export async function mergeGuestDataToUser(
  guestId: string,
  userId: string
): Promise<{ mergedQuizzes: number; mergedAttempts: number }> {
  if (!guestId || !userId) {
    return { mergedQuizzes: 0, mergedAttempts: 0 };
  }

  if (isMemoryMode()) {
    let mergedQuizzes = 0;
    let mergedAttempts = 0;

    for (const q of memStore.quizzes.values()) {
      if (q.userId === null && q.guestId === guestId) {
        q.userId = userId;
        q.guestId = null;
        mergedQuizzes += 1;
      }
    }

    for (const a of memStore.attempts.values()) {
      if (a.userId === null && a.guestId === guestId) {
        a.userId = userId;
        a.guestId = null;
        mergedAttempts += 1;
      }
    }

    for (const examAttempt of memStore.examAttempts) {
      if (
        examAttempt.userId === null &&
        (examAttempt.guestId === guestId || examAttempt.visitorId === guestId)
      ) {
        examAttempt.userId = userId;
        examAttempt.guestId = null;
        if (!memStore.attempts.has(examAttempt.attemptId)) {
          memStore.attempts.set(examAttempt.attemptId, {
            userId,
            guestId: null,
            createdAt: examAttempt.submittedAt,
            record: {
              attempt: examAttempt.attempt,
              quizSet: examAttempt.quizSet,
              attemptType: 'quiz',
            },
          });
          mergedAttempts += 1;
        }
      }
    }

    for (const draft of memStore.draftQuestions.values()) {
      if (draft.creatorType === 'guest' && draft.creatorId === guestId) {
        draft.creatorType = 'user';
        draft.creatorId = userId;
      }
    }

    const guestRecord = memStore.guestSessions.get(guestId);
    if (guestRecord) {
      guestRecord.mergedUserId = userId;
    }

    return { mergedQuizzes, mergedAttempts };
  }

  return withTransaction(async (connection) => {
    const [quizRes] = await connection.execute<ResultSetHeader>(
      `UPDATE quizai_quizzes
       SET user_id = ?, guest_id = NULL
       WHERE guest_id = ? AND user_id IS NULL`,
      [userId, guestId]
    );

    const [attemptRes] = await connection.execute<ResultSetHeader>(
      `UPDATE quizai_attempts
       SET user_id = ?, guest_id = NULL
       WHERE guest_id = ? AND user_id IS NULL`,
      [userId, guestId]
    );

    const [publicExamRows] = await connection.execute<RowDataPacket[]>(
      `SELECT attempt_id, quiz_id, submitted_at, attempt_payload, quiz_payload
       FROM quizai_exam_attempts
       WHERE user_id IS NULL AND (guest_id = ? OR visitor_id = ?)`,
      [guestId, guestId]
    );

    let extraAttempts = 0;
    for (const row of publicExamRows) {
      const [inserted] = await connection.execute<ResultSetHeader>(
        `INSERT IGNORE INTO quizai_attempts
           (id, user_id, guest_id, quiz_id, attempt_type, source_attempt_id, attempt_payload, quiz_payload, created_at)
         VALUES (?, ?, NULL, ?, 'quiz', NULL, ?, ?, ?)`,
        [
          String(row.attempt_id),
          userId,
          String(row.quiz_id),
          String(row.attempt_payload),
          String(row.quiz_payload),
          row.submitted_at instanceof Date
            ? row.submitted_at.toISOString()
            : String(row.submitted_at),
        ]
      );
      extraAttempts += inserted.affectedRows;
    }

    await connection.execute(
      `UPDATE quizai_exam_attempts
       SET user_id = ?, guest_id = NULL
       WHERE user_id IS NULL AND (guest_id = ? OR visitor_id = ?)`,
      [userId, guestId, guestId]
    );

    await connection.execute(
      `UPDATE quizai_draft_questions
       SET creator_type = 'user', creator_id = ?
       WHERE creator_type = 'guest' AND creator_id = ?`,
      [userId, guestId]
    );

    await connection.execute(
      `UPDATE guest_sessions SET merged_user_id = ? WHERE guest_id = ?`,
      [userId, guestId]
    );

    return {
      mergedQuizzes: quizRes.affectedRows,
      mergedAttempts: attemptRes.affectedRows + extraAttempts,
    };
  });
}

export async function saveDraftQuestionsFromQuiz(params: {
  quizId?: string | null;
  quizTitle: string;
  subject: string;
  grade: string;
  questions: Question[];
  creatorType: 'user' | 'guest';
  creatorId: string;
}): Promise<void> {
  if (!params.questions.length) return;
  const nowIso = new Date().toISOString();

  if (isMemoryMode()) {
    for (const q of params.questions) {
      const id = `draft-${q.id}-${Date.now().toString(36).slice(-4)}`;
      if (memStore.draftQuestions.has(id)) continue;
      memStore.draftQuestions.set(id, {
        id,
        quizId: params.quizId || null,
        quizTitle: params.quizTitle,
        subject: params.subject || 'Khác',
        grade: params.grade || 'Chưa phân loại',
        chapter: q.source?.chapter || q.topic || '',
        difficulty: q.difficulty || 'medium',
        status: 'draft',
        creatorType: params.creatorType,
        creatorId: params.creatorId,
        question: q,
        createdAt: nowIso,
        approvedAt: null,
        reviewReason: null,
        reviewedAt: null,
      });
    }
    return;
  }

  await withTransaction(async (connection) => {
    for (const q of params.questions) {
      const id = `draft-${q.id}-${Date.now().toString(36).slice(-4)}`;
      await connection.execute(
        `INSERT IGNORE INTO quizai_draft_questions
           (id, quiz_id, quiz_title, subject, grade, chapter, difficulty, status, creator_type, creator_id, question_payload, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?)`,
        [
          id,
          params.quizId || null,
          params.quizTitle.slice(0, 255),
          (params.subject || 'Khác').slice(0, 100),
          (params.grade || 'Chưa phân loại').slice(0, 50),
          (q.source?.chapter || q.topic || '').slice(0, 255),
          q.difficulty || 'medium',
          params.creatorType,
          params.creatorId.slice(0, 191),
          JSON.stringify(q),
          nowIso,
        ]
      );
    }
  });
}

export async function listAdminGuests(options?: {
  limit?: number;
  offset?: number;
}): Promise<AdminGuestPageResponse> {
  const today = getTodayDateKey();
  const limit = Math.min(100, Math.max(1, Math.floor(Number(options?.limit) || 20)));
  const offset = Math.max(0, Math.floor(Number(options?.offset) || 0));

  if (isMemoryMode()) {
    const allSorted = [...memStore.guestSessions.values()].sort(
      (a, b) => Date.parse(b.lastActiveAt) - Date.parse(a.lastActiveAt)
    );
    const total = allSorted.length;
    const guests: AdminGuestStats[] = allSorted.slice(offset, offset + limit).map((g) => {
      const mergedUser = g.mergedUserId ? memStore.usersById.get(g.mergedUserId) : undefined;
      return {
        guestId: g.guestId,
        createdAt: g.createdAt,
        lastActiveAt: g.lastActiveAt,
        generatedCount: g.generatedCount,
        dailyGeneratedCount: g.dailyResetDate === today ? g.dailyGeneratedCount : 0,
        visitCount: memStore.visitors.get(g.guestId)?.visitCount ?? 0,
        isBlocked: g.isBlocked,
        mergedUserId: g.mergedUserId,
        mergedUserName: mergedUser?.user.displayName ?? null,
        mergedUserEmail: mergedUser?.user.email ?? null,
        userAgent: g.userAgent,
        guest_id: g.guestId,
        created_at: g.createdAt,
        last_active: g.lastActiveAt,
        quizzes_created: g.generatedCount,
        is_blocked: g.isBlocked,
      };
    });
    return { guests, total, limit, offset };
  }

  const [countRows] = await getPool().query<RowDataPacket[]>(
    'SELECT COUNT(*) AS total FROM guest_sessions'
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT g.guest_id, g.created_at, g.last_active_at, g.generated_count,
            CASE WHEN g.daily_reset_date = ? THEN g.daily_generated_count ELSE 0 END AS today_count,
            g.is_blocked, g.merged_user_id, g.user_agent,
            COALESCE(v.visit_count, 0) AS visit_count,
            u.display_name AS merged_user_name, u.email AS merged_user_email
     FROM guest_sessions g
     LEFT JOIN quizai_visitors v ON v.visitor_id = g.guest_id
     LEFT JOIN quizai_users u ON u.id = g.merged_user_id
     ORDER BY g.last_active_at DESC
     LIMIT ? OFFSET ?`,
    [today, limit, offset]
  );

  const guests: AdminGuestStats[] = rows.map((row) => {
    const guestId = String(row.guest_id);
    const createdAt =
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at);
    const lastActiveAt =
      row.last_active_at instanceof Date
        ? row.last_active_at.toISOString()
        : String(row.last_active_at);
    const generatedCount = Number(row.generated_count || 0);
    const isBlocked = Boolean(row.is_blocked);
    return {
      guestId,
      createdAt,
      lastActiveAt,
      generatedCount,
      dailyGeneratedCount: Number(row.today_count || 0),
      visitCount: Number(row.visit_count || 0),
      isBlocked,
      mergedUserId: row.merged_user_id ? String(row.merged_user_id) : null,
      mergedUserName: row.merged_user_name ? String(row.merged_user_name) : null,
      mergedUserEmail: row.merged_user_email ? String(row.merged_user_email) : null,
      userAgent: String(row.user_agent || ''),
      guest_id: guestId,
      created_at: createdAt,
      last_active: lastActiveAt,
      quizzes_created: generatedCount,
      is_blocked: isBlocked,
    };
  });

  return { guests, total, limit, offset };
}

export async function setGuestBlocked(guestId: string, isBlocked: boolean): Promise<boolean> {
  if (isMemoryMode()) {
    const existing = memStore.guestSessions.get(guestId);
    if (!existing) return false;
    existing.isBlocked = isBlocked;
    return true;
  }

  const [result] = await getPool().execute<ResultSetHeader>(
    'UPDATE guest_sessions SET is_blocked = ? WHERE guest_id = ?',
    [isBlocked, guestId]
  );
  return result.affectedRows > 0;
}

export async function listAdminDraftQuestions(
  statusFilter: 'draft' | 'approved' | 'all' = 'all'
): Promise<AdminDraftQuestion[]> {
  if (isMemoryMode()) {
    return [...memStore.draftQuestions.values()]
      .filter((item) => statusFilter === 'all' || item.status === statusFilter)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 300)
      .map((item) => {
        const creator =
          item.creatorType === 'user' ? memStore.usersById.get(item.creatorId) : undefined;
        const quizEntry = item.quizId ? memStore.quizzes.get(item.quizId) : undefined;
        const { reviewedAt: _reviewedAt, ...rest } = item;
        return {
          ...rest,
          creatorName: creator?.user.displayName ?? null,
          creatorEmail: creator?.user.email ?? null,
          ...(quizEntry
            ? getQuizOrigin(quizEntry.quiz)
            : { origin: 'Tài liệu', sourceFileName: item.quizTitle || null }),
        };
      });
  }

  const where = statusFilter === 'all' ? '' : 'WHERE d.status = ?';
  const params = statusFilter === 'all' ? [] : [statusFilter];
  const [rows] = await getPool().execute<RowDataPacket[]>(
    `SELECT d.id, d.quiz_id, d.quiz_title, d.subject, d.grade, d.chapter, d.difficulty, d.status,
            d.creator_type, d.creator_id, d.question_payload, d.created_at, d.approved_at,
            u.display_name AS creator_name, u.email AS creator_email,
            q.payload AS quiz_payload
     FROM quizai_draft_questions d
     LEFT JOIN quizai_users u ON d.creator_type = 'user' AND u.id = d.creator_id
     LEFT JOIN quizai_quizzes q ON q.id = d.quiz_id
     ${where}
     ORDER BY d.created_at DESC
     LIMIT 300`,
    params
  );

  return rows.map((row) => {
    const quiz = row.quiz_payload ? (JSON.parse(String(row.quiz_payload)) as QuizSet) : null;
    return {
      id: String(row.id),
      quizId: row.quiz_id ? String(row.quiz_id) : null,
      quizTitle: String(row.quiz_title),
      subject: String(row.subject),
      grade: String(row.grade),
      chapter: String(row.chapter || ''),
      difficulty:
        row.difficulty === 'easy' || row.difficulty === 'hard' ? row.difficulty : 'medium',
      status: row.status === 'approved' ? 'approved' : 'draft',
      creatorType: row.creator_type === 'user' ? 'user' : 'guest',
      creatorId: String(row.creator_id),
      creatorName: row.creator_name ? String(row.creator_name) : null,
      creatorEmail: row.creator_email ? String(row.creator_email) : null,
      ...(quiz
        ? getQuizOrigin(quiz)
        : { origin: 'Tài liệu', sourceFileName: String(row.quiz_title) || null }),
      reviewReason: null,
      question: JSON.parse(String(row.question_payload)) as Question,
      createdAt: String(row.created_at),
      approvedAt: row.approved_at ? String(row.approved_at) : null,
    };
  });
}

export interface ApproveDraftResult {
  publishedQuizId: string | null;
}

export async function approveDraftQuestion(id: string): Promise<ApproveDraftResult | null> {
  const nowIso = new Date().toISOString();

  if (isMemoryMode()) {
    const item = memStore.draftQuestions.get(id);
    if (!item) return null;
    item.status = 'approved';
    item.approvedAt = nowIso;
    item.reviewedAt = nowIso;

    const quizEntry = item.quizId ? memStore.quizzes.get(item.quizId) : undefined;
    // Guest quizzes are session-scoped; publish only quizzes owned by an account or the system.
    if (quizEntry && (quizEntry.userId || quizEntry.isSample)) {
      quizEntry.isPublic = true;
      quizEntry.quiz = { ...quizEntry.quiz, isPublic: true };
      return { publishedQuizId: quizEntry.quiz.id };
    }
    return { publishedQuizId: null };
  }

  return withTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT d.quiz_id, q.id AS existing_quiz_id, q.user_id, q.is_sample
       FROM quizai_draft_questions d
       LEFT JOIN quizai_quizzes q ON q.id = d.quiz_id
       WHERE d.id = ? FOR UPDATE`,
      [id]
    );
    if (!rows.length) return null;

    await connection.execute(
      `UPDATE quizai_draft_questions SET status = 'approved', approved_at = ? WHERE id = ?`,
      [nowIso, id]
    );

    const row = rows[0];
    const quizId = row.existing_quiz_id ? String(row.existing_quiz_id) : null;
    if (quizId && (row.user_id || row.is_sample)) {
      await connection.execute('UPDATE quizai_quizzes SET is_public = TRUE WHERE id = ?', [
        quizId,
      ]);
      return { publishedQuizId: quizId };
    }
    return { publishedQuizId: null };
  });
}

export async function deleteDraftQuestion(id: string): Promise<boolean> {
  if (isMemoryMode()) {
    return memStore.draftQuestions.delete(id);
  }

  const [result] = await getPool().execute<ResultSetHeader>(
    'DELETE FROM quizai_draft_questions WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

