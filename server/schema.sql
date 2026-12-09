CREATE TABLE IF NOT EXISTS quizai_requests (
  id VARCHAR(191) NOT NULL,
  payload LONGTEXT NOT NULL,
  created_at VARCHAR(40) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_knowledge_packages (
  id VARCHAR(191) NOT NULL,
  request_id VARCHAR(191) NOT NULL,
  payload LONGTEXT NOT NULL,
  updated_at VARCHAR(40) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_quizai_knowledge_request (request_id),
  CONSTRAINT fk_quizai_knowledge_request
    FOREIGN KEY (request_id) REFERENCES quizai_requests (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_web_sources (
  package_id VARCHAR(191) NOT NULL,
  source_id VARCHAR(191) NOT NULL,
  payload LONGTEXT NOT NULL,
  PRIMARY KEY (package_id, source_id),
  CONSTRAINT fk_quizai_source_package
    FOREIGN KEY (package_id) REFERENCES quizai_knowledge_packages (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS guest_sessions (
  guest_id VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_active_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  generated_count INT NOT NULL DEFAULT 0,
  daily_generated_count INT NOT NULL DEFAULT 0,
  daily_reset_date VARCHAR(10) NULL,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  merged_user_id VARCHAR(191) NULL,
  user_agent VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (guest_id),
  KEY idx_guest_created (created_at),
  KEY idx_guest_last_active (last_active_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Question data is stored in the serialized quiz payload, including optional per-question diagramSvg.
CREATE TABLE IF NOT EXISTS quizai_quizzes (
  id VARCHAR(191) NOT NULL,
  user_id VARCHAR(191) NULL,
  guest_id VARCHAR(64) NULL,
  knowledge_package_id VARCHAR(191) NULL,
  created_at VARCHAR(40) NOT NULL,
  payload LONGTEXT NOT NULL,
  subject VARCHAR(100) NOT NULL DEFAULT 'Khác',
  grade VARCHAR(50) NOT NULL DEFAULT 'Chưa phân loại',
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  attempt_count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_quizai_quiz_created (created_at),
  KEY idx_quizai_quiz_user_created (user_id, created_at),
  KEY idx_quizai_quiz_guest_created (guest_id, created_at),
  KEY idx_quizai_quiz_public_subject_grade (is_public, subject, grade),
  KEY idx_quizai_quiz_sample_subject_grade (is_sample, subject, grade),
  CONSTRAINT fk_quizai_quiz_knowledge
    FOREIGN KEY (knowledge_package_id) REFERENCES quizai_knowledge_packages (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_storage_metadata (
  metadata_key VARCHAR(191) NOT NULL,
  metadata_value TEXT NOT NULL,
  PRIMARY KEY (metadata_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_users (
  id VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL,
  display_name VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at VARCHAR(40) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  status ENUM('active', 'banned') NOT NULL DEFAULT 'active',
  last_login_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_quizai_user_email (email),
  KEY idx_quizai_user_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_visitors (
  visitor_id VARCHAR(64) NOT NULL,
  first_visit_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_visit_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_counted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  visit_count INT NOT NULL DEFAULT 1,
  user_agent VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (visitor_id),
  KEY idx_quizai_visitor_last_visit (last_visit_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_sessions (
  token_hash CHAR(64) NOT NULL,
  user_id VARCHAR(191) NOT NULL,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (token_hash),
  KEY idx_quizai_session_user (user_id),
  KEY idx_quizai_session_expiry (expires_at),
  CONSTRAINT fk_quizai_session_user
    FOREIGN KEY (user_id) REFERENCES quizai_users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_password_resets (
  email VARCHAR(191) NOT NULL,
  code_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (email),
  KEY idx_quizai_password_reset_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Attempts keep a serialized quiz snapshot so existing rows remain compatible with optional diagramSvg.
CREATE TABLE IF NOT EXISTS quizai_attempts (
  id VARCHAR(191) NOT NULL,
  user_id VARCHAR(191) NULL,
  guest_id VARCHAR(64) NULL,
  quiz_id VARCHAR(191) NOT NULL,
  attempt_type VARCHAR(16) NOT NULL,
  source_attempt_id VARCHAR(191) NULL,
  attempt_payload LONGTEXT NOT NULL,
  quiz_payload LONGTEXT NOT NULL,
  created_at VARCHAR(40) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_quizai_attempt_user_created (user_id, created_at),
  KEY idx_quizai_attempt_guest_created (guest_id, created_at),
  KEY idx_quizai_attempt_source (user_id, source_attempt_id),
  CONSTRAINT fk_quizai_attempt_user
    FOREIGN KEY (user_id) REFERENCES quizai_users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_exam_attempts (
  id BIGINT NOT NULL AUTO_INCREMENT,
  attempt_id VARCHAR(191) NOT NULL,
  quiz_id VARCHAR(191) NOT NULL,
  user_id VARCHAR(191) NULL,
  guest_id VARCHAR(64) NULL,
  visitor_id VARCHAR(64) NULL,
  score FLOAT NOT NULL,
  total_questions INT NOT NULL,
  correct_count INT NOT NULL,
  duration_seconds INT NOT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  attempt_payload LONGTEXT NOT NULL,
  quiz_payload LONGTEXT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_quizai_exam_attempt_id (attempt_id),
  KEY idx_quizai_exam_attempt_quiz (quiz_id, submitted_at),
  KEY idx_quizai_exam_attempt_user (user_id, submitted_at),
  KEY idx_quizai_exam_attempt_guest (guest_id, submitted_at),
  KEY idx_quizai_exam_attempt_visitor (visitor_id, submitted_at),
  CONSTRAINT fk_quizai_exam_attempt_quiz
    FOREIGN KEY (quiz_id) REFERENCES quizai_quizzes (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_quizai_exam_attempt_user
    FOREIGN KEY (user_id) REFERENCES quizai_users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quizai_draft_questions (
  id VARCHAR(191) NOT NULL,
  quiz_id VARCHAR(191) NULL,
  quiz_title VARCHAR(255) NOT NULL,
  subject VARCHAR(100) NOT NULL DEFAULT 'Khác',
  grade VARCHAR(50) NOT NULL DEFAULT 'Chưa phân loại',
  chapter VARCHAR(255) NOT NULL DEFAULT '',
  difficulty VARCHAR(24) NOT NULL DEFAULT 'medium',
  status ENUM('draft', 'approved') NOT NULL DEFAULT 'draft',
  creator_type ENUM('user', 'guest') NOT NULL DEFAULT 'guest',
  creator_id VARCHAR(191) NOT NULL,
  question_payload LONGTEXT NOT NULL,
  created_at VARCHAR(40) NOT NULL,
  approved_at VARCHAR(40) NULL,
  PRIMARY KEY (id),
  KEY idx_draft_q_status_created (status, created_at),
  KEY idx_draft_q_quiz (quiz_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Promote your account after registering, replacing the email with your own:
-- UPDATE quizai_users SET role = 'admin' WHERE email = 'you@example.com';
