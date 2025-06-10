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

switch ($metodo) {
    case 'GET':
        if (isset($_GET['id'])) {
            $resultado = obtenerProfesorPorId($conexion, $_GET["id"]);
            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        } else {
            $usuario_id = $datosToken['sub'];
            $rol = $datosToken['rol'];

            if ($rol === 'profesor') {
                $resultado = obtenerProfesorPorUsuarioId($conexion, $usuario_id);
            } else {
                $filtros = [];
                if (isset($_GET['nombre']))
                    $filtros['nombre'] = $_GET['nombre'];
                if (isset($_GET['apellidos']))
                    $filtros['apellidos'] = $_GET['apellidos'];
                if (isset($_GET['materia']))
                    $filtros['materia'] = $_GET['materia'];

                $pagina = isset($_GET['page']) && is_numeric($_GET['page']) ? (int) $_GET['page'] : 1;
                $limite = isset($_GET['limit']) && is_numeric($_GET['limit']) ? (int) $_GET['limit'] : 6;

                $resultado = obtenerProfesoresFiltrados($conexion, $filtros, $pagina, $limite);
            }

            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        }
        break;

    case 'POST':
        $rolUsuario = $datosToken['rol'];
        $idUsuario = $datosToken['sub'];

        if ($rolUsuario === 'admin') {
            $datos = $_POST;
            $archivo = $_FILES['foto'] ?? null;

            if (isset($datos['id']) && !empty($datos['id'])) {
                $id = $datos['id'];
                $resultado = actualizarProfesorAdmin($conexion, $id, $datos, $archivo);
                echo json_encode($resultado["respuesta"]);
                http_response_code($resultado["http"]);
            } else {
                try {
                    $resultado = crearNuevoProfesor($conexion, $datos, $archivo);
                    echo json_encode($resultado["respuesta"]);
                    http_response_code($resultado["http"]);
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(["error" => $e->getMessage()]);
                }
            }
        } elseif ($rolUsuario === 'profesor') {
            try {
                $resultado = actualizarProfesorPropio(
                    $conexion,
                    $idUsuario,
                    $_POST,
                    $_FILES['foto'] ?? null
                );
                echo json_encode($resultado);
                http_response_code(200);
            } catch (Exception $e) {
                http_response_code(400);
                echo json_encode(["error" => $e->getMessage()]);
            }
        } else {
            http_response_code(403);
            echo json_encode(["error" => "Acceso denegado"]);
        }
        break;

    case 'PUT':
        $entrada = json_decode(file_get_contents("php://input"), true);
        if (isset($entrada["id"], $entrada["nombre"], $entrada["apellidos"], $entrada["dni"], $entrada["materia"], $entrada["foto"])) {
            $resultado = modificarProfesor(
                $conexion,
                $entrada["id"],
                $entrada["nombre"],
                $entrada["apellidos"],
                $entrada["dni"],
                $entrada["materia"],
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
            $resultado = borrarProfesor($conexion, $_GET["id"]);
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