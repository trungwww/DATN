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
  AdminOverview,
  AdminQuizAttempt,
  AdminQuizStats,
  AdminUserStats,
  AccountUser,
  KnowledgePackage,
  ParsedQuizRequest,
  PublicQuizSummary,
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
  attempt_payload: string;
  quiz_payload: string;
  created_at: string;
  participant: string;
  subject?: string;
  grade?: string;
}

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    throw new Error('QuizAI MySQL storage has not been initialized.');
  }
  return pool;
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
    { table: 'quizai_users', name: 'last_login_at', definition: 'DATETIME NULL' },
    { table: 'quizai_quizzes', name: 'subject', definition: "VARCHAR(100) NOT NULL DEFAULT 'Khác'" },
    { table: 'quizai_quizzes', name: 'grade', definition: "VARCHAR(50) NOT NULL DEFAULT 'Chưa phân loại'" },
    { table: 'quizai_quizzes', name: 'is_public', definition: 'BOOLEAN NOT NULL DEFAULT FALSE' },
    { table: 'quizai_quizzes', name: 'is_sample', definition: 'BOOLEAN NOT NULL DEFAULT FALSE' },
    { table: 'quizai_quizzes', name: 'attempt_count', definition: 'INT NOT NULL DEFAULT 0' },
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

  const [indexes] = await connection.execute<RowDataPacket[]>(
    `SELECT INDEX_NAME FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'quizai_quizzes'
       AND INDEX_NAME IN ('idx_quizai_quiz_public_subject_grade', 'idx_quizai_quiz_sample_subject_grade')`,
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
}

export async function initializeStorage(): Promise<void> {
  if (pool) return;

  const database = process.env.MYSQL_DATABASE || 'quizz_ai';
  const quotedDatabase = quoteDatabaseName(database);
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';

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
  });

  try {
    await pool.query('SELECT 1');
    await migrateLegacyJsonStore();
  } catch (error) {
    await pool.end();
    pool = null;
    throw error;
  }
}

export async function closeStorage(): Promise<void> {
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
  await withTransaction(async (connection) => {
    await connection.execute(
      `INSERT INTO quizai_users (id, email, display_name, password_hash, created_at, last_login_at)
       VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP())`,
      [user.id, user.email, user.displayName, passwordHash, new Date().toISOString()]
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
  const [rows] = await getPool().execute<AccountRow[]>(
    'SELECT id, email, display_name, password_hash, role FROM quizai_users WHERE email = ?',
    [email]
  );
  if (!rows.length) return null;

  return {
    user: {
      id: rows[0].id,
      email: rows[0].email,
      displayName: rows[0].display_name,
      role: rows[0].role,
    },
    passwordHash: rows[0].password_hash,
  };
}

export async function createAuthSession(
  userId: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  await getPool().execute('DELETE FROM quizai_sessions WHERE expires_at <= UTC_TIMESTAMP()');
  await getPool().execute(
    'INSERT INTO quizai_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    [tokenHash, userId, expiresAt]
  );
}

export async function updateLastLogin(userId: string): Promise<void> {
  await getPool().execute(
    'UPDATE quizai_users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?',
    [userId]
  );
}

export async function getAccountForSession(tokenHash: string): Promise<AccountUser | null> {
  const [rows] = await getPool().execute<AccountRow[]>(
    `SELECT u.id, u.email, u.display_name, u.password_hash, u.role
     FROM quizai_sessions s
     JOIN quizai_users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`,
    [tokenHash]
  );
  if (!rows.length) return null;
  return {
    id: rows[0].id,
    email: rows[0].email,
    displayName: rows[0].display_name,
    role: rows[0].role,
  };
}

export async function deleteAuthSession(tokenHash: string): Promise<void> {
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

export async function getAdminOverview(): Promise<AdminOverview> {
  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT
       (SELECT COUNT(*) FROM quizai_visitors) AS unique_visitors,
       (SELECT COALESCE(SUM(visit_count), 0) FROM quizai_visitors) AS total_visits,
       (SELECT COUNT(*) FROM quizai_users) AS registered_users,
       (SELECT COUNT(*) FROM quizai_quizzes) AS total_quizzes,
       (SELECT COUNT(*) FROM quizai_attempts) +
       (SELECT COUNT(*) FROM quizai_exam_attempts WHERE user_id IS NULL) AS total_attempts`
  );
  const row = rows[0];
  return {
    uniqueVisitors: Number(row.unique_visitors),
    totalVisits: Number(row.total_visits),
    registeredUsers: Number(row.registered_users),
    totalQuizzes: Number(row.total_quizzes),
    totalAttempts: Number(row.total_attempts),
  };
}

export async function listAdminUsers(): Promise<AdminUserStats[]> {
  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT u.id, u.email, u.display_name, u.role, u.created_at, u.last_login_at,
       (SELECT COUNT(*) FROM quizai_quizzes q WHERE q.user_id = u.id) AS created_quiz_count,
       (SELECT COUNT(*) FROM quizai_attempts a WHERE a.user_id = u.id) AS attempt_count,
       (SELECT AVG(CAST(JSON_UNQUOTE(JSON_EXTRACT(a.attempt_payload, '$.score')) AS DECIMAL(8,3)))
        FROM quizai_attempts a WHERE a.user_id = u.id) AS average_score
     FROM quizai_users u
     ORDER BY u.created_at DESC`
  );
  return rows.map((row) => ({
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name),
    role: row.role === 'admin' ? 'admin' : 'user',
    createdAt: String(row.created_at),
    lastLoginAt: row.last_login_at
      ? row.last_login_at instanceof Date
        ? row.last_login_at.toISOString()
        : String(row.last_login_at)
      : null,
    createdQuizCount: Number(row.created_quiz_count),
    attemptCount: Number(row.attempt_count),
    averageScore: row.average_score === null ? null : Number(row.average_score),
  }));
}

function formatAdminAttempt(row: AdminAttemptRow): AdminQuizAttempt {
  const participant = row.participant
    || (row.visitor_id
      ? `Khách vãng lai (#${row.visitor_id.slice(0, 8)})`
      : 'Tài khoản không còn tồn tại');
  return {
    id: String(row.id),
    participant,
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
    score: Number(attempt.score),
    correctCount: Number(attempt.correctCount),
    totalQuestions: Number(attempt.totalQuestions),
    durationSeconds: Number(attempt.timeSpentSeconds),
    submittedAt: attempt.completedAt || row.created_at,
  };
}

export async function listAdminQuizStats(): Promise<AdminQuizStats[]> {
  const [quizRows] = await getPool().query<AdminQuizRow[]>(
    `SELECT q.id, q.payload, q.subject, q.grade, q.is_public, q.attempt_count,
       COALESCE(u.display_name, 'Không rõ') AS creator,
       (SELECT AVG(scores.score) FROM (
         SELECT CAST(JSON_UNQUOTE(JSON_EXTRACT(a.attempt_payload, '$.score')) AS DECIMAL(8,3)) AS score
         FROM quizai_attempts a WHERE a.quiz_id = q.id AND a.attempt_type = 'quiz'
         UNION ALL
         SELECT a.score FROM quizai_exam_attempts a
         WHERE a.quiz_id = q.id AND a.user_id IS NULL
       ) scores) AS average_score
     FROM quizai_quizzes q
     LEFT JOIN quizai_users u ON u.id = q.user_id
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
    `SELECT a.id, a.quiz_id, a.attempt_payload, a.quiz_payload, a.created_at,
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
      averageScore: row.average_score === null ? null : Number(row.average_score),
      attempts: attemptsByQuiz.get(row.id) || [],
    };
  });
}

export async function listAdminAttempts(): Promise<AdminAttemptStats[]> {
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
    `SELECT a.id, a.quiz_id, a.attempt_payload, a.quiz_payload, a.created_at,
       q.subject, q.grade, u.display_name AS participant
     FROM quizai_attempts a
     LEFT JOIN quizai_quizzes q ON q.id = a.quiz_id
     JOIN quizai_users u ON u.id = a.user_id
     ORDER BY a.created_at DESC`
  );
  const guestAttempts = guestRows.map((row) => {
    const quiz = JSON.parse(row.quiz_payload || '{}') as QuizSet;
    return {
      ...formatAdminAttempt(row),
      quizTitle: quiz.title || 'Đề đã xóa',
      subject: row.subject || 'Khác',
      grade: row.grade || 'Chưa phân loại',
    };
  });
  const userAttempts = userRows.map((row) => {
    const quiz = JSON.parse(row.quiz_payload) as QuizSet;
    return {
      ...formatAdminUserAttempt(row),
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
  const [result] = await getPool().execute<ResultSetHeader>(
    'UPDATE quizai_quizzes SET is_public = ? WHERE id = ?',
    [isPublic, id]
  );
  return result.affectedRows > 0;
}

export async function deleteQuiz(id: string): Promise<boolean> {
  const [result] = await getPool().execute<ResultSetHeader>(
    'DELETE FROM quizai_quizzes WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

export async function getQuizAttemptRecord(
  userId: string,
  attemptId: string
): Promise<QuizAttemptRecord | null> {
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
  await getPool().execute(
    `INSERT INTO quizai_requests (id, payload, created_at)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE payload = VALUES(payload)`,
    [req.id, JSON.stringify(req), req.createdAt]
  );
  return req;
}

export async function getAiRequest(id: string): Promise<ParsedQuizRequest | null> {
  const [rows] = await getPool().execute<PayloadRow[]>(
    'SELECT payload FROM quizai_requests WHERE id = ?',
    [id]
  );
  return rows.length ? (JSON.parse(rows[0].payload) as ParsedQuizRequest) : null;
}

export async function saveKnowledgePackage(pkg: KnowledgePackage): Promise<KnowledgePackage> {
  await withTransaction((connection) => storeKnowledgePackage(connection, pkg));
  return pkg;
}

export async function getKnowledgePackage(id: string): Promise<KnowledgePackage | null> {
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
  return sanitizeQuizSetDiagrams(quiz);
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

export async function getQuizById(id: string, userId?: string): Promise<QuizSet | null> {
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
  const conditions = ['is_public = TRUE'];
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
     ORDER BY created_at DESC LIMIT 200`,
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
  const [rows] = await getPool().execute<QuizRow[]>(
    `SELECT id, payload, subject, grade, is_public, is_sample, attempt_count
     FROM quizai_quizzes WHERE id = ? AND (is_public = TRUE OR is_sample = TRUE)`,
    [id]
  );
  return rows.length ? quizFromRow(rows[0]) : null;
}

export async function insertSampleQuizzesIfEmpty(quizzes: QuizSet[]): Promise<number> {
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
