USE `unimate_db`;

SET @db = DATABASE();

SET @sql = (
  SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='account_status'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN account_status ENUM(''active'', ''suspended'') NOT NULL DEFAULT ''active''')
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='suspended_at'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN suspended_at TIMESTAMP NULL DEFAULT NULL')
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (
  SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='users' AND COLUMN_NAME='suspension_reason'),
    'SELECT 1',
    'ALTER TABLE users ADD COLUMN suspension_reason VARCHAR(500) NULL DEFAULT NULL')
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

UPDATE users SET account_status = 'active' WHERE account_status IS NULL;

CREATE TABLE IF NOT EXISTS super_admin_audit_log (
  id INT NOT NULL AUTO_INCREMENT,
  super_admin_identifier VARCHAR(100) NOT NULL,
  affected_account_identifier VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL,
  reason VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY affected_account_identifier (affected_account_identifier),
  KEY created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
