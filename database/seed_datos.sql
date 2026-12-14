-- ============================================================
-- Poblar datos adicionales en la base de datos factura_sexto
-- Ejecutar solo si las tablas ya existen y desea mas registros
-- ============================================================

USE factura_sexto;

INSERT IGNORE INTO clientes (identificacion, razon_social, direccion, telefono, correo) VALUES
  ('0991122334001', 'Distribuidora Pacifico Cia. Ltda.', 'Av. 9 de Octubre 805, Guayaquil', '042310450', 'facturacion@pacifico.ec'),
  ('1802299887', 'Carlos Andres Morales', 'Av. Atahualpa y Los Chasquis, Ambato', '0984455667', 'cmorales@example.com');

INSERT IGNORE INTO formas_pago (codigo, descripcion) VALUES
  ('01', 'Sin utilizacion del sistema financiero (Efectivo)'),
  ('16', 'Tarjeta de debito'),
  ('19', 'Tarjeta de credito'),
  ('20', 'Otros con utilizacion del sistema financiero');
