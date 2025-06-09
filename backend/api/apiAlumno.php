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
        // Extraer datos del token
        $rolUsuario = $datosToken['rol'];
        $idUsuario = $datosToken['sub'];

        // Si es ADMIN, puede crear o modificar
        if ($rolUsuario === 'admin') {

            // ---- ESTRUCTURA CORRECTA ----

            // 1. PRIMERO, verificamos si es una MODIFICACIÓN (si llega un ID)
            if (isset($_POST['id']) && !empty($_POST['id'])) {

                // --- Lógica para MODIFICAR un alumno existente ---
                $id = $_POST['id'];
                $datos = $_POST;
                $archivo = $_FILES['foto'] ?? null;

                $nombreArchivo = obtenerFotoActualAlumno($conexion, $id);

                // Procesar la nueva imagen si se ha enviado una
                if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
                    // (Aquí va toda tu lógica de validación y subida de la nueva imagen)
                    $extension = pathinfo($archivo['name'], PATHINFO_EXTENSION);
                    $extensionesPermitidas = ['jpg', 'jpeg', 'png'];

                    if (!in_array(strtolower($extension), $extensionesPermitidas)) {
                        http_response_code(400);
                        echo json_encode(["error" => "Formato de imagen no válido"]);
                        die();
                    }

                    if ($archivo['size'] > 2 * 1024 * 1024) {
                        http_response_code(400);
                        echo json_encode(["error" => "La imagen es demasiado grande (máx 2MB)"]);
                        die();
                    }

                    $nombreArchivo = uniqid('alumno_') . '.' . $extension;
                    $rutaDestino = "../uploads/" . $nombreArchivo;

                    if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
                        http_response_code(500);
                        echo json_encode(["error" => "Error al subir la imagen"]);
                        die();
                    }
                }

                $resultado = modificarAlumno(
                    $conexion,
                    $id,
                    $datos["nombre"],
                    $datos["apellidos"],
                    $datos["telefono"],
                    $datos["dni"],
                    $datos["curso"],
                    $datos["tipo"],
                    $datos["clase"],
                    $nombreArchivo
                );

                http_response_code($resultado["http"]);
                echo json_encode($resultado["respuesta"]);

            } else {

                // 2. SI NO es una modificación, ENTONCES es una CREACIÓN
                // --- Lógica para CREAR un nuevo alumno ---
                $datos = $_POST;
                $archivo = $_FILES['foto'] ?? null;

                try {
                    $camposRequeridos = [
                        'nombre', 'apellidos', 'telefono', 'dni', 
                        'curso', 'tipo', 'clase', 'usuario', 'password'
                    ];

                    foreach ($camposRequeridos as $campo) {
                        if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
                            throw new Exception("Falta el campo: $campo");
                        }
                    }

                    $nombreArchivo = 'default.png';
                    if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
                        $extension = pathinfo($archivo['name'], PATHINFO_EXTENSION);
                        $extensionesPermitidas = ['jpg', 'jpeg', 'png'];

                        if (!in_array(strtolower($extension), $extensionesPermitidas)) {
                            throw new Exception("Formato de imagen no válido");
                        }
                        if ($archivo['size'] > 2 * 1024 * 1024) {
                            throw new Exception("La imagen es demasiado grande (máx 2MB)");
                        }
                        $nombreArchivo = uniqid('alumno_') . '.' . $extension;
                        $rutaDestino = "../uploads/" . $nombreArchivo;
                        if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
                            throw new Exception("Error al subir la imagen");
                        }
                    }

                    $resultado = crearAlumno(
                        $conexion,
                        $datos['nombre'],
                        $datos['apellidos'],
                        $datos['telefono'],
                        $datos['dni'],
                        $datos['curso'],
                        $datos['tipo'],
                        $datos['clase'],
                        $nombreArchivo,
                        $datos['usuario'],
                        $datos['password']
                    );

                    http_response_code($resultado["http"]);
                    echo json_encode($resultado["respuesta"]);

                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(["error" => $e->getMessage()]);
                }
            }
        }

        // Si es ALUMNO, actualizar sus propios datos
        elseif ($rolUsuario === 'alumno') {
            $datos = $_POST;
            $archivo = $_FILES['foto'] ?? null;

            try {
                $camposRequeridos = ['nombre', 'apellidos', 'telefono'];
                foreach ($camposRequeridos as $campo) {
                    if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
                        throw new Exception("Falta el campo: $campo");
                    }
                }

                // Procesar nueva imagen si se envía
                $nombreArchivo = obtenerFotoActualAlumno($conexion, $idUsuario);
                if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
                    $extension = pathinfo($archivo['name'], PATHINFO_EXTENSION);
                    $extensionesPermitidas = ['jpg', 'jpeg', 'png'];

                    if (!in_array(strtolower($extension), $extensionesPermitidas)) {
                        throw new Exception("Formato de imagen no válido");
                    }

                    if ($archivo['size'] > 2 * 1024 * 1024) {
                        throw new Exception("La imagen es demasiado grande (máx 2MB)");
                    }

                    $nombreArchivo = uniqid('foto_') . '.' . $extension;
                    $rutaDestino = "../uploads/" . $nombreArchivo;

                    if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
                        throw new Exception("Error al subir la imagen");
                    }
                }

                // Llamar a función para actualizar datos del alumno
                $stmt = $conexion->prepare("UPDATE alumnos SET nombre = ?, apellidos = ?, telefono = ?, foto = ? WHERE id = ?");
                $stmt->bind_param("ssssi", $datos['nombre'], $datos['apellidos'], $datos['telefono'], $nombreArchivo, $idUsuario);
                $stmt->execute();

                echo json_encode(["mensaje" => "Datos actualizados correctamente"]);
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

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido"]);
}

// Cerrar la conexión
$conexion->close();
