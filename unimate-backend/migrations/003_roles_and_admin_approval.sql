-- UniMate roles and administrator approval migration
-- Apply through phpMyAdmin: select unimate_db, open SQL, paste/run this file.
-- This migration does not delete or reset records or passwords.

USE `unimate_db`;

SET @db = DATABASE();

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='role'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN role ENUM(''student'', ''admin'', ''super_admin'') NOT NULL DEFAULT ''student'' AFTER password'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='approval_status'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN approval_status ENUM(''pending'', ''approved'', ''rejected'', ''revoked'') NOT NULL DEFAULT ''approved'' AFTER role'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='email_verified'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER approval_status'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='approved_at'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN approved_at TIMESTAMP NULL DEFAULT NULL AFTER created_at'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='approved_by'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN approved_by INT NULL DEFAULT NULL AFTER approved_at'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- created_at is reused when present. This statement is safe for the existing dump.
UPDATE users
SET role = 'student',
    approval_status = 'approved',
    email_verified = 1
WHERE LOWER(email) <> 'admin31@gju.edu.jo'
  AND (role IS NULL OR role = '' OR role = 'student');

UPDATE users
SET email_verified = 1
WHERE LOWER(email) <> 'admin31@gju.edu.jo';

UPDATE users
SET role = 'super_admin',
    approval_status = 'approved',
    email_verified = 1
WHERE LOWER(email) = 'admin31@gju.edu.jo';

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND INDEX_NAME='idx_users_role'),
    'SELECT 1',
    'CREATE INDEX idx_users_role ON users(role)'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(
    EXISTS(SELECT 1 FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND INDEX_NAME='idx_users_approval_status'),
    'SELECT 1',
    'CREATE INDEX idx_users_approval_status ON users(approval_status)'
  )
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
