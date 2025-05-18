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

            $usuario_id = $datosToken['sub'];
            $rol = $datosToken['rol'];

            if ($rol === 'alumno') {
                $resultado = obtenerAlumnoPorUsuarioId($conexion, $usuario_id);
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
            }

            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        }
        break;

    case 'POST':
        if ($datosToken['rol'] !== 'admin') {
            http_response_code(403);
            echo json_encode(["error" => "Acceso denegado"]);
            die();
        }

        // Manejar datos multipart/form-data
        $datos = $_POST;
        $archivo = $_FILES['foto'] ?? null;

        try {
            // Validar campos obligatorios
            $camposRequeridos = ['nombre', 'apellidos', 'telefono', 'dni', 'curso', 'tipo', 'clase'];
            foreach ($camposRequeridos as $campo) {
                if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
                    throw new Exception("Falta el campo: $campo");
                }
            }

            // Procesar imagen
            $nombreArchivo = 'default.png'; // Valor por defecto
            if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
                $extension = pathinfo($archivo['name'], PATHINFO_EXTENSION);
                $extensionesPermitidas = ['jpg', 'jpeg', 'png'];

                if (!in_array(strtolower($extension), $extensionesPermitidas)) {
                    throw new Exception("Formato de imagen no válido");
                }

                if ($archivo['size'] > 2 * 1024 * 1024) { // 2MB máximo
                    throw new Exception("La imagen es demasiado grande (máx 2MB)");
                }

                // Generar nombre único
                $nombreArchivo = uniqid('alumno_') . '.' . $extension;
                $rutaDestino = "../uploads/" . $nombreArchivo;

                if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
                    throw new Exception("Error al subir la imagen");
                }
            }

            // Llamar a crearAlumno con la ruta de la imagen
            $resultado = crearAlumno(
                $conexion,
                $datos['nombre'],
                $datos['apellidos'],
                $datos['telefono'],
                $datos['dni'],
                $datos['curso'],
                $datos['tipo'],
                $datos['clase'],
                $nombreArchivo
            );

            echo json_encode($resultado["respuesta"]);
            http_response_code($resultado["http"]);

        } catch (Exception $e) {
            http_response_code(400);
            echo json_encode(["error" => $e->getMessage()]);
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
