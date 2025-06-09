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
            // Obtener un profesor por ID
            $resultado = obtenerProfesorPorId($conexion, $_GET["id"]);
            http_response_code($resultado["http"]);
            echo json_encode($resultado["respuesta"]);
        } else {

            $usuario_id = $datosToken['sub'];
            $rol = $datosToken['rol'];

            if ($rol === 'profesor') {
                $resultado = obtenerProfesorPorUsuarioId($conexion, $usuario_id);
            } else {
                // Filtrar y paginar alumnos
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
        // Extraer datos del token
        $rolUsuario = $datosToken['rol'];
        $idUsuario = $datosToken['sub'];

        // Si es ADMIN, crear nuevo profesor
        if ($rolUsuario === 'admin') {
            $datos = $_POST;
            $archivo = $_FILES['foto'] ?? null;
            
            if (isset($datos['id']) && !empty($datos['id'])) {
                $id = $datos['id'];
                $nombreArchivo = obtenerFotoActualProfesor($conexion, $id);
    
                try {
                    // Procesar la nueva imagen si se ha enviado
                    if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
                        $extension = pathinfo($archivo['name'], PATHINFO_EXTENSION);
                        $extensionesPermitidas = ['jpg', 'jpeg', 'png'];
    
                        if (!in_array(strtolower($extension), $extensionesPermitidas)) {
                            throw new Exception("Formato de imagen no válido");
                        }
    
                        if ($archivo['size'] > 2 * 1024 * 1024) {
                            throw new Exception("La imagen es demasiado grande (máx 2MB)");
                        }
    
                        $nombreArchivo = uniqid('profesor_') . '.' . $extension;
                        $rutaDestino = "../uploads/" . $nombreArchivo;
    
                        if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
                            throw new Exception("Error al subir la imagen");
                        }
                    }
    
                    // Llamar a la función de modificar
                    $resultado = modificarProfesor(
                        $conexion,
                        $id,
                        $datos['nombre'],
                        $datos['apellidos'],
                        $datos['dni'],
                        $datos['materia'],
                        $nombreArchivo
                    );
    
                        echo json_encode($resultado["respuesta"]);
                        http_response_code($resultado["http"]);
    
                    } catch (Exception $e) {
                        http_response_code(400);
                        echo json_encode(["error" => $e->getMessage()]);
                    }
                }
            else {
                try {

                    $camposRequeridos = [
                        'nombre',
                        'apellidos',
                        'dni',
                        'materia',
                        'usuario',
                        'password'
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
    
                        $nombreArchivo = uniqid('profesor_') . '.' . $extension;
                        $rutaDestino = "../uploads/" . $nombreArchivo;
    
                        if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
                            throw new Exception("Error al subir la imagen");
                        }
                    }
    
                    $resultado = crearProfesor(
                        $conexion,
                        $datos['nombre'],
                        $datos['apellidos'],
                        $datos['dni'],
                        $datos['materia'],
                        $nombreArchivo,
                        $datos['usuario'],
                        $datos['password']
                    );
    
                    echo json_encode($resultado["respuesta"]);
                    http_response_code($resultado["http"]);
    
                } catch (Exception $e) {
                    http_response_code(400);
                    echo json_encode(["error" => $e->getMessage()]);
                }
            }
            
        }

        // Si es Profesor, actualizar sus propios datos
        else if ($rolUsuario === 'profesor') {
            $datos = $_POST;
            $archivo = $_FILES['foto'] ?? null;

            try {
                $stmt = $conexion->prepare("SELECT id FROM profesores WHERE usuario_id = ?");
                $stmt->bind_param("i", $idUsuario);
                $stmt->execute();
                $result = $stmt->get_result();
                
                if ($result->num_rows === 0) {
                    throw new Exception("Profesor no encontrado");
                }

                $profesor = $result->fetch_assoc();
                $idProfesor = $profesor['id'];

                $camposRequeridos = ['nombre', 'apellidos', 'materia'];
                foreach ($camposRequeridos as $campo) {
                    if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
                        throw new Exception("Falta el campo: $campo");
                    }
                }

                // Procesar nueva imagen si se envía
                $nombreArchivo = obtenerFotoActualProfesor($conexion, $idProfesor);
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

                // Llamar a función para actualizar datos del profesor
                $stmt = $conexion->prepare("UPDATE profesores SET nombre = ?, apellidos = ?, materia = ?, foto = ? WHERE id = ?");
                $stmt->bind_param("ssssi", $datos['nombre'], $datos['apellidos'], $datos['materia'], $nombreArchivo, $idProfesor);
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

    case 'PUT':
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
