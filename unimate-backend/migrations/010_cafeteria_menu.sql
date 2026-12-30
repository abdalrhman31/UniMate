USE `unimate_db`;

CREATE TABLE IF NOT EXISTS cafeteria_categories (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY cafeteria_categories_name (name),
  KEY cafeteria_categories_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cafeteria_menu_items (
  id INT NOT NULL AUTO_INCREMENT,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  image_path VARCHAR(255) NULL,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY cafeteria_items_category (category_id),
  KEY cafeteria_items_available (is_available),
  CONSTRAINT fk_cafeteria_items_category FOREIGN KEY (category_id) REFERENCES cafeteria_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO cafeteria_categories (name, display_order) VALUES
  ('Breakfast', 1),
  ('Sandwiches', 2),
  ('Meals', 3),
  ('Snacks', 4),
  ('Hot Drinks', 5),
  ('Cold Drinks', 6),
  ('Desserts', 7),
  ('Other', 8);
