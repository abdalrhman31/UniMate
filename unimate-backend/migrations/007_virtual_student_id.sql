USE `unimate_db`;

SET @db = DATABASE();

SET @sql = (SELECT IF(EXISTS(
  SELECT 1
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db
    AND TABLE_NAME = 'student_ids'
    AND COLUMN_NAME = 'student_number'
), 'SELECT 1', 'ALTER TABLE student_ids ADD COLUMN student_number VARCHAR(50) NULL'));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(EXISTS(
  SELECT 1
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db
    AND TABLE_NAME = 'student_ids'
    AND COLUMN_NAME = 'full_name'
), 'SELECT 1', 'ALTER TABLE student_ids ADD COLUMN full_name VARCHAR(150) NULL'));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(EXISTS(
  SELECT 1
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db
    AND TABLE_NAME = 'student_ids'
    AND COLUMN_NAME = 'school'
), 'SELECT 1', 'ALTER TABLE student_ids ADD COLUMN school VARCHAR(150) NULL'));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(EXISTS(
  SELECT 1
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db
    AND TABLE_NAME = 'student_ids'
    AND COLUMN_NAME = 'major'
), 'SELECT 1', 'ALTER TABLE student_ids ADD COLUMN major VARCHAR(150) NULL'));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(EXISTS(
  SELECT 1
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db
    AND TABLE_NAME = 'student_ids'
    AND COLUMN_NAME = 'portrait_path'
), 'SELECT 1', 'ALTER TABLE student_ids ADD COLUMN portrait_path VARCHAR(255) NULL'));
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
