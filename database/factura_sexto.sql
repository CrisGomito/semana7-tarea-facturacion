-- ============================================================
-- Base de datos: factura_sexto
-- Script completo de creacion de tablas y datos de prueba
-- ============================================================

CREATE DATABASE IF NOT EXISTS factura_sexto
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE factura_sexto;

CREATE TABLE IF NOT EXISTS empresas (
  id_empresa INT AUTO_INCREMENT PRIMARY KEY,
  ruc VARCHAR(13) NOT NULL UNIQUE,
  razon_social VARCHAR(150) NOT NULL,
  nombre_comercial VARCHAR(150) NOT NULL,
  direccion_matriz VARCHAR(255) NOT NULL,
  telefono VARCHAR(30) DEFAULT NULL,
  correo VARCHAR(120) DEFAULT NULL,
  obligado_contabilidad VARCHAR(2) NOT NULL DEFAULT 'SI',
  ambiente CHAR(1) NOT NULL DEFAULT '1',
  tipo_emision CHAR(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS clientes (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  identificacion VARCHAR(20) NOT NULL UNIQUE,
  razon_social VARCHAR(150) NOT NULL,
  direccion VARCHAR(255) DEFAULT NULL,
  telefono VARCHAR(30) DEFAULT NULL,
  correo VARCHAR(120) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS impuestos (
  id_impuesto INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(10) NOT NULL,
  descripcion VARCHAR(80) NOT NULL,
  porcentaje DECIMAL(5,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  id_impuesto INT NOT NULL,
  CONSTRAINT fk_productos_impuesto
    FOREIGN KEY (id_impuesto) REFERENCES impuestos(id_impuesto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS formas_pago (
  codigo VARCHAR(5) PRIMARY KEY,
  descripcion VARCHAR(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS facturas (
  id_factura INT AUTO_INCREMENT PRIMARY KEY,
  id_empresa INT NOT NULL,
  id_cliente INT NOT NULL,
  establecimiento CHAR(3) NOT NULL DEFAULT '001',
  punto_emision CHAR(3) NOT NULL DEFAULT '001',
  secuencial CHAR(9) NOT NULL,
  fecha_emision DATE NOT NULL,
  codigo_documento CHAR(2) NOT NULL DEFAULT '01',
  clave_acceso VARCHAR(49) DEFAULT NULL,
  numero_autorizacion VARCHAR(49) DEFAULT NULL,
  fecha_autorizacion DATETIME DEFAULT NULL,
  subtotal_0 DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  subtotal_gravado DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  iva DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  propina DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  moneda VARCHAR(20) NOT NULL DEFAULT 'DOLAR',
  estado VARCHAR(20) NOT NULL DEFAULT 'BORRADOR',
  CONSTRAINT fk_facturas_empresa
    FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa),
  CONSTRAINT fk_facturas_cliente
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS detalle_factura (
  id_detalle INT AUTO_INCREMENT PRIMARY KEY,
  id_factura INT NOT NULL,
  id_producto INT NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  cantidad DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  precio_unitario DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  porcentaje_iva DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  valor_iva DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_detalle_factura
    FOREIGN KEY (id_factura) REFERENCES facturas(id_factura) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS pagos (
  id_pago INT AUTO_INCREMENT PRIMARY KEY,
  id_factura INT NOT NULL,
  codigo_forma_pago VARCHAR(5) NOT NULL,
  valor DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  plazo INT NOT NULL DEFAULT 0,
  unidad_tiempo VARCHAR(20) NOT NULL DEFAULT 'dias',
  CONSTRAINT fk_pagos_factura
    FOREIGN KEY (id_factura) REFERENCES facturas(id_factura) ON DELETE CASCADE,
  CONSTRAINT fk_pagos_forma_pago
    FOREIGN KEY (codigo_forma_pago) REFERENCES formas_pago(codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Datos iniciales de demostracion
-- ============================================================

INSERT IGNORE INTO empresas
  (id_empresa, ruc, razon_social, nombre_comercial, direccion_matriz, telefono, correo, obligado_contabilidad, ambiente, tipo_emision)
VALUES
  (1, '1890001234001', 'COMERCIAL DEMOSTRACION S.A.', 'TECNO STORE', 'Av. Cevallos y Mera, Ambato', '032800000', 'ventas@tecnostore.ec', 'SI', '1', '1');

INSERT IGNORE INTO impuestos (id_impuesto, codigo, descripcion, porcentaje) VALUES
  (1, '4', 'IVA 15%', 15.00),
  (2, '0', 'IVA 0%', 0.00);

INSERT IGNORE INTO formas_pago (codigo, descripcion) VALUES
  ('01', 'Sin utilizacion del sistema financiero (Efectivo)'),
  ('16', 'Tarjeta de debito'),
  ('19', 'Tarjeta de credito'),
  ('20', 'Otros con utilizacion del sistema financiero');

INSERT IGNORE INTO clientes (id_cliente, identificacion, razon_social, direccion, telefono, correo) VALUES
  (1, '1804567891', 'Juan Perez', 'Av. Cevallos 412, Ambato', '0991234561', 'juan.perez@example.com'),
  (2, '1792456789001', 'Soluciones Integrales Andinas S.A.', 'Av. Amazonas N34-120, Quito', '022456789', 'compras@andinas.ec'),
  (3, '1803344556', 'Maria Fernanda Paredes', 'Calle Bolivar y Montalvo, Ambato', '0987654321', 'mparedes@example.com');

INSERT IGNORE INTO productos (id_producto, codigo, nombre, descripcion, precio_unitario, id_impuesto) VALUES
  (1, 'P001', 'Laptop Lenovo ThinkPad E14', 'Laptop Lenovo 14 pulgadas Core i5 16GB RAM', 650.00, 1),
  (2, 'P002', 'Mouse inalambrico ergonomico', 'Mouse inalambrico recargable USB-C', 18.50, 1),
  (3, 'P003', 'Teclado mecanico USB', 'Teclado mecanico espanol retroiluminado', 45.00, 1),
  (4, 'P004', 'Monitor Dell 24 Full HD', 'Monitor IPS 24 pulgadas 75Hz HDMI', 185.00, 1),
  (5, 'P005', 'Libro Arquitectura Web Moderna', 'Edicion universitaria impresa tarifa 0%', 32.00, 2),
  (10, 'P010', 'Soporte tecnico y configuracion', 'Soporte tecnico especializado e instalacion', 25.00, 1);

INSERT IGNORE INTO facturas
  (id_factura, id_empresa, id_cliente, establecimiento, punto_emision, secuencial, fecha_emision, codigo_documento, clave_acceso, numero_autorizacion, fecha_autorizacion, subtotal_0, subtotal_gravado, subtotal, descuento, iva, propina, total, moneda, estado)
VALUES
  (1, 1, 1, '001', '001', '000000001', '2026-11-28', '01', '2811202601189000123400110010010000000011234567819', NULL, NULL, 0.00, 650.00, 650.00, 25.00, 97.50, 0.00, 747.50, 'DOLAR', 'BORRADOR'),
  (2, 1, 2, '001', '001', '000000002', '2026-11-26', '01', '2611202601189000123400110010010000000028765432114', '2611202601189000123400110010010000000028765432114', '2026-11-26 14:22:10', 64.00, 415.00, 479.00, 15.00, 62.25, 0.00, 541.25, 'DOLAR', 'AUTORIZADA');

INSERT IGNORE INTO detalle_factura
  (id_detalle, id_factura, id_producto, descripcion, cantidad, precio_unitario, descuento, porcentaje_iva, subtotal, valor_iva, total)
VALUES
  (1, 1, 1, 'Laptop Lenovo ThinkPad E14', 1.00, 650.00, 25.00, 15.00, 625.00, 93.75, 718.75),
  (2, 1, 10, 'Soporte tecnico y configuracion', 1.00, 25.00, 0.00, 15.00, 25.00, 3.75, 28.75),
  (3, 2, 4, 'Monitor Dell 24 Full HD', 2.00, 185.00, 10.00, 15.00, 360.00, 54.00, 414.00),
  (4, 2, 3, 'Teclado mecanico USB', 1.00, 60.00, 5.00, 15.00, 55.00, 8.25, 63.25),
  (5, 2, 5, 'Libro Arquitectura Web Moderna', 2.00, 32.00, 0.00, 0.00, 64.00, 0.00, 64.00);

INSERT IGNORE INTO pagos (id_pago, id_factura, codigo_forma_pago, valor, plazo, unidad_tiempo) VALUES
  (1, 1, '16', 747.50, 0, 'dias'),
  (2, 2, '20', 541.25, 15, 'dias');
