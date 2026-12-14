<?php
// ==========================================
// CONEXION A LA BASE DE DATOS MYSQL (PDO)
// ==========================================
function conectar(): PDO {
    $host = "localhost";
    $bd = "factura_sexto";
    $usuario = "root";
    $password = "";

    return new PDO(
        "mysql:host=$host;dbname=$bd;charset=utf8mb4",
        $usuario,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
}
