CREATE DATABASE IF NOT EXISTS tienda_productos_db;
USE tienda_productos_db;

-- Tabla de usuarios para registro y login
CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  rol        ENUM('usuario', 'admin') NOT NULL DEFAULT 'usuario',
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET = utf8mb4;

-- Tabla de productos (actividad independiente)
CREATE TABLE IF NOT EXISTS productos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  codigo      VARCHAR(30) NOT NULL UNIQUE,
  nombre      VARCHAR(120) NOT NULL,
  descripcion TEXT,
  categoria   VARCHAR(60) NOT NULL,
  precio      DECIMAL(10, 2) NOT NULL,
  stock       INT NOT NULL DEFAULT 0,
  usuario_id  INT NOT NULL,
  creado_en   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;