-- Run this once in MySQL Workbench while connected as a MySQL administrator (usually root).
-- It prepares the schema and local application account. Spring Boot Flyway creates
-- the site_enquiries table automatically when the backend starts.

CREATE DATABASE IF NOT EXISTS quantai_institute
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'quantai'@'localhost'
  IDENTIFIED BY 'local_quantai_password';

GRANT ALL PRIVILEGES ON quantai_institute.* TO 'quantai'@'localhost';

FLUSH PRIVILEGES;
