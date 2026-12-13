CREATE TABLE IF NOT EXISTS exhibits (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(80) NOT NULL,
  summary VARCHAR(240) NOT NULL,
  body TEXT NOT NULL,
  observation VARCHAR(300) NOT NULL,
  image_key VARCHAR(32),
  status VARCHAR(16) NOT NULL DEFAULT 'draft',
  INDEX idx_exhibits_status_id (status, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
