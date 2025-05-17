<?php

// Configuración
require_once "../config/config.php";
require_once "../config/conectar.php";
require_once "funciones.php";

configurarCORS();

$headers = getallheaders();
$token = isset($headers['Authorization']) ? str_replace('Bearer ', '', $headers['Authorization']) : null;

if (!$token) {
    http_response_code(401);
    echo json_encode(["error" => "No autorizado"]);
    die();
}

$datosToken = verificarToken($token);
if (!$datosToken) {
    http_response_code(401);
    echo json_encode(["error" => "Token inválido o expirado"]);
    die();
}

try {
    $conexion = conectar($nombre_host, $nombre_usuario, $password_db, $nombre_db);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error al conectar con la base de datos"]);
    die();
}

// Determinar el método HTTP
$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo == "POST" || $metodo == "PUT") {
    $entrada = json_decode(file_get_contents("php://input"), true);
}

switch ($metodo) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Obtener un alumno por ID
            $resultado = obtenerAlumnoPorId($conexion, $_GET["id"]);
            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        } else {
            // Filtrar y paginar alumnos
            $filtros = [];
            if (isset($_GET['nombre']))
                $filtros['nombre'] = $_GET['nombre'];
            if (isset($_GET['apellidos']))
                $filtros['apellidos'] = $_GET['apellidos'];
            if (isset($_GET['curso']))
                $filtros['curso'] = $_GET['curso'];
            if (isset($_GET['tipo']))
                $filtros['tipo'] = $_GET['tipo'];
            if (isset($_GET['clase']))
                $filtros['clase'] = $_GET['clase'];

            $pagina = isset($_GET['page']) && is_numeric($_GET['page']) ? (int) $_GET['page'] : 1;
            $limite = isset($_GET['limit']) && is_numeric($_GET['limit']) ? (int) $_GET['limit'] : 6;

            $resultado = obtenerAlumnosFiltrados($conexion, $filtros, $pagina, $limite);
            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        }
        break;

        case 'POST':
            if (isset(
                $entrada["nombre"],
                $entrada["apellidos"],
                $entrada["telefono"],
                $entrada["dni"],
                $entrada["curso"],
                $entrada["tipo"],
                $entrada["clase"],
                $entrada["foto"],
                $entrada["usuario"],
                $entrada["password"]
            )) {
                $resultado = crearAlumno(
                    $conexion,
                    $entrada["nombre"],
                    $entrada["apellidos"],
                    $entrada["telefono"],
                    $entrada["dni"],
                    $entrada["curso"],
                    $entrada["tipo"],
                    $entrada["clase"],
                    $entrada["foto"],
                    $entrada["usuario"],
                    $entrada["password"]
                );
                http_response_code($resultado["http"]);
                echo json_encode($resultado["respuesta"]);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "Faltan datos"]);
            }
            break;

    case 'PUT':
        if (isset($entrada["id"], $entrada["nombre"], $entrada["apellidos"], $entrada["telefono"], $entrada["dni"], $entrada["curso"], $entrada["tipo"], $entrada["clase"], $entrada["foto"])) {
            $resultado = modificarAlumno(
                $conexion,
                $entrada["id"],
                $entrada["nombre"],
                $entrada["apellidos"],
                $entrada["telefono"],
                $entrada["dni"],
                $entrada["curso"],
                $entrada["tipo"],
                $entrada["clase"],
                $entrada["foto"]
            );
            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Faltan datos"]);
        }
        break;

    case 'DELETE':
        if (isset($_GET["id"])) {
            $resultado = borrarAlumno($conexion, $_GET["id"]);
            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        } else {
            http_response_code(400);
            echo json_encode(["error" => "Faltan datos"]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido"]);
}

// Cerrar la conexión
$conexion->close();
