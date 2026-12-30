USE `unimate_db`;

SET @db = DATABASE();

SET @sql = (SELECT IF(EXISTS(
  SELECT 1 FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA=@db AND TABLE_NAME='campus_events' AND COLUMN_NAME='featured'
), 'SELECT 1', 'ALTER TABLE campus_events ADD COLUMN featured TINYINT(1) NOT NULL DEFAULT 0'));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

ALTER TABLE campus_events MODIFY status ENUM('draft','published','cancelled') NOT NULL DEFAULT 'draft';
ALTER TABLE campus_events MODIFY source_type ENUM('manual') NOT NULL DEFAULT 'manual';
