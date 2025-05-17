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

    if (empty($datos['usuario']) || empty($datos['password'])) {
        http_response_code(400);
        echo json_encode(["error" => "Credenciales incompletas"]);
        die();
    }

    $usuarioValido = validarCredenciales($conexion, $datos['usuario'], $datos['password']);

    if (!$usuarioValido) {
        http_response_code(401);
        echo json_encode(["error" => "Credenciales inválidas"]);
        die();
    }

    $token = generarJWT($usuarioValido);

    echo json_encode([
        'token' => $token,
        'usuario' => $usuarioValido['usuario'],
        'rol' => $usuarioValido['rol']
    ]);
} else {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido"]);
}