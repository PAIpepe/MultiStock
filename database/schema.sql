SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS multistock
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE multistock;

DROP TABLE IF EXISTS stocuri;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE stocuri (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  locatia ENUM('bucuresti', 'cluj', 'timisoara', 'pitesti', 'iasi') NOT NULL DEFAULT 'bucuresti',
  cantitate INT UNSIGNED NOT NULL DEFAULT 0,
  in_stoc BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stocuri_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_stocuri_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_stocuri_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES
  ('Electronice'),
  ('Birotică'),
  ('Echipamente');

-- Etapa 10: utilizator demo; autentificarea vine în Etapa 11
INSERT INTO users (id, nume, email, parola_hash)
VALUES (1, 'Utilizator Demo', 'demo@multistock.local', 'not-set-until-s11');

INSERT INTO stocuri (user_id, categorie_id, titlu, locatia, cantitate, in_stoc) VALUES
  (1, 1, 'Monitor 27 inch', 'bucuresti', 15, TRUE),
  (1, 1, 'Tastatură Mecanică', 'cluj', 0, FALSE),
  (1, 1, 'Mouse Wireless', 'timisoara', 42, TRUE),
  (1, 3, 'Cablu HDMI 2m', 'pitesti', 100, TRUE),
  (1, 2, 'Hârtie A4 500 coli', 'iasi', 30, TRUE),
  (1, 3, 'Scaun Ergonomic', 'bucuresti', 8, TRUE),
  (1, NULL, 'Produs fără categorie', 'cluj', 3, TRUE);