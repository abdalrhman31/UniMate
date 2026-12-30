USE `unimate_db`;

SET @db = DATABASE();

SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='campus_buildings' AND COLUMN_NAME='category'),
 'SELECT 1', 'ALTER TABLE campus_buildings ADD COLUMN category VARCHAR(50) NULL'));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='campus_buildings' AND COLUMN_NAME='image_url'),
 'SELECT 1', 'ALTER TABLE campus_buildings ADD COLUMN image_url VARCHAR(500) NULL'));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='campus_buildings' AND COLUMN_NAME='latitude'),
 'SELECT 1', 'ALTER TABLE campus_buildings ADD COLUMN latitude DECIMAL(10,7) NULL'));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='campus_buildings' AND COLUMN_NAME='longitude'),
 'SELECT 1', 'ALTER TABLE campus_buildings ADD COLUMN longitude DECIMAL(10,7) NULL'));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @sql = (SELECT IF(EXISTS(SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='campus_buildings' AND COLUMN_NAME='source_url'),
 'SELECT 1', 'ALTER TABLE campus_buildings ADD COLUMN source_url VARCHAR(500) NULL'));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

CREATE TABLE IF NOT EXISTS campus_building_departments (
  id INT NOT NULL AUTO_INCREMENT,
  building_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY building_id (building_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS campus_building_facilities (
  id INT NOT NULL AUTO_INCREMENT,
  building_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY building_id (building_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


START TRANSACTION;
UPDATE campus_buildings SET name='Building A',code='A',college='',location='Main GJU Campus',details='Provides campus internet and network services.',floors='',category='Administrative',image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/8_3.jpg?itok=_xVggLMz',source_url='https://www.gju.edu.jo/content/building-3158' WHERE name='Main Academic Building' AND code LIKE 'A %';
UPDATE campus_buildings SET name='Building C',code='C',college='',location='Main GJU Campus',details='Three wings with laboratories, classrooms, workshops and a theater.',floors='5 stories',category='Academic',image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/15_2.jpg?itok=IJ3K3jXH',source_url='https://www.gju.edu.jo/content/building-c-3157' WHERE name='Business and Languages Building' AND code LIKE 'C %';
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building A', 'A', '', 'Main GJU Campus', 'Provides campus internet and network services.', '', 'Administrative', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/8_3.jpg?itok=_xVggLMz', 'https://www.gju.edu.jo/content/building-3158'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)= 'A');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/8_3.jpg?itok=_xVggLMz' WHERE code='A' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building B', 'B', '', 'Main GJU Campus', 'Campus academic building; official page describes two main buildings and a multipurpose hall.', '', 'Academic', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/19_1.jpg?itok=1slchrfA', 'https://www.gju.edu.jo/content/building-b-3164'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)= 'B');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/19_1.jpg?itok=1slchrfA' WHERE code='B' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building C', 'C', '', 'Main GJU Campus', 'Official description: three wings, five stories, laboratories, classrooms, workshops and theater.', '5 stories', 'Academic', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/15_2.jpg?itok=IJ3K3jXH', 'https://www.gju.edu.jo/content/building-c-3157'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)= 'C');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/15_2.jpg?itok=IJ3K3jXH' WHERE code='C' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building D', 'D', '', 'Main GJU Campus', '', '', 'Administrative', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/6_4.jpg?itok=A3qc-obk', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='D');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/6_4.jpg?itok=A3qc-obk' WHERE code='D' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building E', 'E', '', 'Main GJU Campus', '', '', 'Administrative', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/5_3.jpg?itok=S8gwUABh', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='E');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/5_3.jpg?itok=S8gwUABh' WHERE code='E' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building F', 'F', '', 'Main GJU Campus', '', '', 'Administrative', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/9_3.jpg?itok=6tENeaRz', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='F');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/9_3.jpg?itok=6tENeaRz' WHERE code='F' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building G', 'G', '', 'Main GJU Campus', '', '', 'Administrative', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/7_2.jpg?itok=Q-tz6rTN', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='G');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/7_2.jpg?itok=Q-tz6rTN' WHERE code='G' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building H', 'H', '', 'Main GJU Campus', '', '', 'Academic', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/20_1.jpg?itok=rUnRGWmT', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='H');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/20_1.jpg?itok=rUnRGWmT' WHERE code='H' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building L', 'L', '', 'Main GJU Campus', 'University Library.', '', 'Library', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/3_7.jpg?itok=GsHLYm3Z', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='L');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/3_7.jpg?itok=GsHLYm3Z' WHERE code='L' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building M', 'M', '', 'Main GJU Campus', '', '', 'Academic', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/1_6.jpg?itok=bFKyvffK', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='M');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/1_6.jpg?itok=bFKyvffK' WHERE code='M' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Building S', 'S', '', 'Main GJU Campus', 'Listed in the official GJU Campus Directory; department and facility details are not specified.', '', 'Other', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/13_1.jpg?itok=jHMAGm-c', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='S');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/13_1.jpg?itok=jHMAGm-c' WHERE code='S' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Health Care Center', 'HEALTH', '', 'Main GJU Campus', '', '', 'Medical', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/10_2.jpg?itok=DuVnE8Jb', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='HEALTH');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/10_2.jpg?itok=DuVnE8Jb' WHERE code='HEALTH' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Sports Hall', 'SPORTS', '', 'Main GJU Campus', '', '', 'Sports', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/4_4.jpg?itok=RrIyqfcg', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='SPORTS');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/4_4.jpg?itok=RrIyqfcg' WHERE code='SPORTS' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Civil Engineering Labs', 'CIVIL-LABS', '', 'Main GJU Campus', '', '', 'Laboratories', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/12_3.jpg?itok=MjglmOPG', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='CIVIL-LABS');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/12_3.jpg?itok=MjglmOPG' WHERE code='CIVIL-LABS' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Cairo Amman Bank Building', 'CAB', '', 'Main GJU Campus', '', '', 'Student Services', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/21_2.jpg?itok=571Fbr-F', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='CAB');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/21_2.jpg?itok=571Fbr-F' WHERE code='CAB' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Nursery', 'NURSERY', '', 'Main GJU Campus', '', '', 'Student Services', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/11_2.jpg?itok=ZqYh0_-x', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='NURSERY');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/11_2.jpg?itok=ZqYh0_-x' WHERE code='NURSERY' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Parking Areas', 'PARKING', '', 'Main GJU Campus', '', '', 'Student Services', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/18_1.jpg?itok=qPHCgTAg', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='PARKING');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/18_1.jpg?itok=qPHCgTAg' WHERE code='PARKING' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Campus Gates', 'GATES', '', 'Main GJU Campus', '', '', 'Student Services', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/16_2.jpg?itok=rIzY8aYq', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='GATES');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/16_2.jpg?itok=rIzY8aYq' WHERE code='GATES' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Caravans Areas', 'CARAVANS', '', 'Main GJU Campus', '', '', 'Student Services', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/17_1.jpg?itok=bwBPuJfD', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)='CARAVANS');
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/17_1.jpg?itok=bwBPuJfD' WHERE code='CARAVANS' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name, code, college, location, details, floors, category, image_url, source_url)
SELECT 'Daret Othman Bdeir', 'Daret Othman Bdeir', '', 'Jabal Amman Campus', '', '', 'Academic', 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/screen_shot_2015-09-13_at_12.38.34_pm_1.png?itok=ZGOAAgsL', 'https://www.gju.edu.jo/content/campus-directory-1216'
WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE UPPER(code)=UPPER('Daret Othman Bdeir'));
UPDATE campus_buildings SET image_url='https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/screen_shot_2015-09-13_at_12.38.34_pm_1.png?itok=ZGOAAgsL' WHERE code='Daret Othman Bdeir' AND (image_url IS NULL OR image_url='' OR image_url LIKE 'https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/%');
INSERT INTO campus_buildings (name,code,college,location,details,floors,category,image_url,source_url) SELECT 'Water Tank','WATER','','Main GJU Campus','','','Other','https://www.gju.edu.jo/sites/default/files/styles/campus_img/public/2_6.jpg?itok=eupDuTmP','https://www.gju.edu.jo/content/campus-directory-1216' WHERE NOT EXISTS (SELECT 1 FROM campus_buildings WHERE code='WATER');
-- Preliminary mappings supplied for this directory implementation. verified=0 means
-- they are not represented as official facts until confirmed.
INSERT INTO campus_building_departments (building_id, name, verified)
SELECT id, 'School of Applied Technical Sciences', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_departments d WHERE d.building_id=campus_buildings.id AND d.name='School of Applied Technical Sciences');
INSERT INTO campus_building_departments (building_id, name, verified)
SELECT id, 'School of Sustainable Systems Engineering', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_departments d WHERE d.building_id=campus_buildings.id AND d.name='School of Sustainable Systems Engineering');

INSERT INTO campus_building_facilities (building_id, name, verified)
SELECT id, 'Engineering laboratories', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_facilities f WHERE f.building_id=campus_buildings.id AND f.name='Engineering laboratories');
INSERT INTO campus_building_facilities (building_id, name, verified)
SELECT id, 'Computer laboratories', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_facilities f WHERE f.building_id=campus_buildings.id AND f.name='Computer laboratories');
INSERT INTO campus_building_facilities (building_id, name, verified)
SELECT id, 'Workshops', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_facilities f WHERE f.building_id=campus_buildings.id AND f.name='Workshops');
INSERT INTO campus_building_facilities (building_id, name, verified)
SELECT id, 'Classrooms', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_facilities f WHERE f.building_id=campus_buildings.id AND f.name='Classrooms');
INSERT INTO campus_building_facilities (building_id, name, verified)
SELECT id, 'Auditorium', 0 FROM campus_buildings WHERE code='C'
AND NOT EXISTS (SELECT 1 FROM campus_building_facilities f WHERE f.building_id=campus_buildings.id AND f.name='Auditorium');

-- Office directory matches are inferred, not a verified school location.
INSERT INTO campus_building_departments (building_id,name,verified)
SELECT b.id, TRIM(d.department), 0 FROM campus_buildings b JOIN doctors d ON CHAR_LENGTH(b.code)=1 AND UPPER(TRIM(d.office_room)) REGEXP CONCAT('^',b.code,'[ -]?[0-9]')
WHERE TRIM(d.department)<>'' AND NOT EXISTS (SELECT 1 FROM campus_building_departments x WHERE x.building_id=b.id AND x.name=TRIM(d.department))
GROUP BY b.id,TRIM(d.department);
COMMIT;
