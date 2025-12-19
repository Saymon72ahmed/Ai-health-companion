-- ------------------------------------------------------------------
-- AI Health Companion • MySQL schema
-- ------------------------------------------------------------------
-- Notes
-- - All tables use InnoDB so foreign keys work.
-- - All FK columns are INT UNSIGNED and match the parent PK.
-- - Timestamps default to CURRENT_TIMESTAMP.
-- - JSON columns store flexible payloads from the frontend.
-- ------------------------------------------------------------------

/*!40101 SET NAMES utf8mb4 */;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;

-- Drop existing (optional during local dev)
-- DROP DATABASE IF EXISTS ai_health;
-- CREATE DATABASE ai_health CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE ai_health;

-- If you already selected the DB in phpMyAdmin, leave the above commented.

-- ------------------------------------------------
-- USERS
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email           VARCHAR(190) NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  profile         JSON NULL,               -- { height_cm, name, etc. }
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- SESSIONS / TOKENS (optional, used by some flows)
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS tokens (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      INT  UNSIGNED   NOT NULL,
  token        CHAR(64)        NOT NULL,
  purpose      VARCHAR(40)     NOT NULL,   -- 'auth', 'reset', etc.
  expires_at   DATETIME        NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY ux_tokens_token (token),
  KEY fk_tokens_user (user_id),
  CONSTRAINT fk_tokens_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- HEALTH: MEALS
--   Stores meal logs and diet-pyramid servings in JSON.
--   Example payload: { "kcal": 520, "pyramid_servings": { "grains":2, "veg":1 } }
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS health_meals (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT    UNSIGNED NOT NULL,
  payload     JSON   NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_meals_user (user_id),
  KEY ix_meals_created (created_at),
  CONSTRAINT fk_meals_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- HEALTH: VITALS
--   Flexible vitals: weight, bp, glucose, etc.
--   Example payloads:
--     { "type":"weight", "value": 72.3, "unit":"kg" }
--     { "type":"bp", "systolic": 122, "diastolic": 78 }
--     { "type":"glucose", "value": 108, "context":"fasting" }
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS health_vitals (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT    UNSIGNED  NOT NULL,
  payload     JSON   NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_vitals_user (user_id),
  KEY ix_vitals_created (created_at),
  CONSTRAINT fk_vitals_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- HEALTH: SLEEP
--   Example payload: { "hours": 7.5 } or { "duration_minutes": 450 }
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS health_sleep (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT    UNSIGNED  NOT NULL,
  payload     JSON   NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_sleep_user (user_id),
  KEY ix_sleep_created (created_at),
  CONSTRAINT fk_sleep_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- MEDICATIONS
--   A user’s medication definitions (name, dosage/instructions).
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS medications (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(120)  NOT NULL,  -- e.g., "Metformin"
  dosage      VARCHAR(120)  NULL,      -- e.g., "500 mg, 1 tablet"
  notes       VARCHAR(255)  NULL,      -- optional free text
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_meds_user (user_id),
  CONSTRAINT fk_meds_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------
-- MEDICATION REMINDERS
--   App-side reminders (no email/SMS required).
--   The frontend polls /api/meds/reminders; due items trigger browser alerts.
--   You can use either specific times (time_of_day) or ad-hoc remind_at.
-- ------------------------------------------------
CREATE TABLE IF NOT EXISTS medication_reminders (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id        INT    UNSIGNED  NOT NULL,
  medication_id  INT    UNSIGNED  NOT NULL,
  -- Either store a single next reminder or a daily time of day:
  remind_at      DATETIME        NULL,   -- next concrete reminder time (UTC)
  time_of_day    TIME            NULL,   -- daily time (e.g., '08:00:00')
  days_mask      VARCHAR(14)     NULL,   -- e.g., 'Mon,Tue,Wed' or 'Daily'
  status         ENUM('active','paused') NOT NULL DEFAULT 'active',
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_medrem_user (user_id),
  KEY fk_medrem_med  (medication_id),
  KEY ix_medrem_due  (remind_at),
  CONSTRAINT fk_medrem_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_medrem_med
    FOREIGN KEY (medication_id) REFERENCES medications(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET foreign_key_checks = 1;

-- ------------------------------------------------------------------
-- Seed admin/user (optional, for local testing)
-- INSERT INTO users (email, password_hash) VALUES
-- ('demo@example.com', '$2b$10$replace_with_bcrypt_hash');
-- ------------------------------------------------------------------
