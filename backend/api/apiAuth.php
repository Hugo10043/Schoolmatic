<?php
require_once "../config/config.php";
require_once "../config/conectar.php";
require_once "funciones.php";

configurarCORS();

try {
    $conexion = conectar($nombre_host, $nombre_usuario, $password_db, $nombre_db);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión con la base de datos"]);
    die();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $datos = json_decode(file_get_contents("php://input"), true);
    $resultado = autenticarUsuario($conexion, $datos);

    http_response_code($resultado['http']);
    echo json_encode($resultado['respuesta']);
} else {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido"]);
}