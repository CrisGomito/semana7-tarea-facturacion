# Sistema de Facturación — Aplicaciones Web (Semana 7)

Aplicación web para la consulta de facturas y generación del reporte de factura en PDF mediante JavaScript (`jsPDF`), estructurada en dos módulos independientes: una API manual en PHP conectada a MySQL y un cliente web desarrollado con Angular 22 y Tailwind CSS.

## Estructura del proyecto

```text
.
├── backend/
│   ├── api.php          # API REST manual (GET) con consultas PDO preparadas
│   └── conexion.php     # Configuración de conexión PDO a MySQL (factura_sexto)
├── frontend/
│   ├── angular.json
│   ├── package.json     # Angular 22, Tailwind CSS v4 y jsPDF
│   └── src/
│       └── app/
│           ├── interfaces/   # Modelos TypeScript de empresa, clientes, productos y facturas
│           ├── pages/        # Vistas: inicio, clientes, productos y facturas
│           ├── services/     # Servicio HTTP hacia http://localhost:8000/api.php
│           └── utils/        # Generador de reporte PDF de factura con jsPDF
├── database/
│   ├── factura_sexto.sql     # Esquema de tablas y datos de ejemplo
│   └── seed_datos.sql        # Datos complementarios opcionales
└── .gitignore
```

## Requisitos previos

- **PHP** 8.2 o superior con extensión `pdo_mysql` habilitada
- **MySQL / MariaDB** (por ejemplo XAMPP) con la base de datos `factura_sexto`
- **Node.js** 24 o superior y **npm** 12+
- **Angular CLI** 22+

## Configuración de base de datos

La conexión en `backend/conexion.php` utiliza por defecto:

- **Host:** `localhost`
- **Base de datos:** `factura_sexto`
- **Usuario:** `root`
- **Contraseña:** *(vacía)*

Si necesita crear las tablas o cargar datos de ejemplo, importe `database/factura_sexto.sql` desde phpMyAdmin.

## Ejecución local

### 1. Levantar el servidor backend (PHP)

```bash
cd backend
php -S localhost:8000
```

Verifique la API en: `http://localhost:8000/api.php?accion=listarFacturas`

### 2. Instalar dependencias y ejecutar el frontend (Angular)

```bash
cd frontend
npm install
ng serve
```

Abra el navegador en `http://localhost:4200`.

## Funcionalidades principales

- Listado dinámico de facturas con búsqueda por número, cliente o identificación y filtro por estado.
- Vista previa formateada de cada factura con encabezado de empresa, datos del cliente, detalle de productos, cálculo de totales e IVA y formas de pago.
- Generación y descarga del reporte de factura en formato PDF (A4) mediante JavaScript (`jsPDF`), con ajuste automático de texto y paginación.
- Impresión directa del comprobante mediante estilos `@media print`.
- Directorios de consulta para clientes y productos conectados a la API.
