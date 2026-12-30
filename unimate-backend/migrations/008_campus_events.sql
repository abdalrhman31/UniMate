USE `unimate_db`;

CREATE TABLE IF NOT EXISTS campus_events (
  id INT NOT NULL AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  category ENUM('Academic','Workshops','Career','Sports','Social','Cultural','Other') NOT NULL DEFAULT 'Other',
  event_date DATE NOT NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  location VARCHAR(255) NULL,
  organizer VARCHAR(150) NULL,
  registration_url VARCHAR(1000) NULL,
  cover_path VARCHAR(255) NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('draft','published','cancelled') NOT NULL DEFAULT 'draft',
  source_type ENUM('manual') NOT NULL DEFAULT 'manual',
  creator_user_id INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY campus_events_date_status (event_date, status),
  KEY campus_events_featured (featured, event_date),
  KEY campus_events_creator (creator_user_id),
  CONSTRAINT fk_campus_events_creator FOREIGN KEY (creator_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS student_saved_events (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  reminder_at DATETIME NULL,
  reminder_sent TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, event_id),
  KEY saved_event_id (event_id),
  CONSTRAINT fk_saved_events_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_events_event FOREIGN KEY (event_id) REFERENCES campus_events(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
