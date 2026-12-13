CREATE DATABASE IF NOT EXISTS multistock
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE multistock;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categorii (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS stocuri (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  categorie_id INT NULL,
  titlu VARCHAR(150) NOT NULL,
  locatia ENUM('bucuresti', 'cluj', 'timisoara', 'pitesti', 'iasi') NOT NULL,
  cantitate INT NOT NULL DEFAULT 1,
  in_stoc BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stocuri_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_stocuri_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii(id) ON DELETE SET NULL
);

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@multistock.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Bogdan Demo', 'bogdan@multistock.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

INSERT INTO categorii (id, nume) VALUES
  (1, 'Electronice'),
  (2, 'Periferice'),
  (3, 'Mobilier');

-- Elemente diferite pentru fiecare utilizator
INSERT INTO stocuri (user_id, categorie_id, titlu, locatia, cantitate, in_stoc) VALUES
  (1, 1, 'Laptop Dell Latitude 5540', 'bucuresti', 14, TRUE),
  (1, 2, 'Monitor LG UltraGear 27"', 'cluj', 8, TRUE),
  (1, 3, 'Scaun ergonomic Mesh Pro', 'timisoara', 0, FALSE),
  (1, NULL, 'Set cabluri HDMI 2.1', 'bucuresti', 25, TRUE),
  (2, 1, 'Switch Gigabit 24 porturi', 'iasi', 5, TRUE),
  (2, 2, 'Tastatură mecanică Keychron K2', 'pitesti', 12, TRUE),
  (2, 3, 'Birou reglabil electric', 'cluj', 3, TRUE);