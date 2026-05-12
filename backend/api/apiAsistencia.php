<?php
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
    echo json_encode(["error" => "Token inválido"]);
    die();
}

try {
    $conexion = conectar($nombre_host, $nombre_usuario, $password_db, $nombre_db);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión"]);
    die();
}

$metodo = $_SERVER['REQUEST_METHOD'];

function obtenerInputRequest()
{
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true);

    if (is_array($input)) {
        return $input;
    }

    if (!empty($_POST)) {
        return $_POST;
    }

    $formInput = [];
    parse_str($rawInput, $formInput);
    return is_array($formInput) ? $formInput : [];
}

switch ($metodo) {
    case 'GET':
        if ($datosToken['rol'] === 'admin' && isset($_GET['profesores'])) {
            $profesores = obtenerProfesores($conexion);
            echo json_encode(["profesores" => $profesores]);
            exit;
        }

        if ($datosToken['rol'] === 'profesor') {
            if (isset($_GET['clases'])) {
                $clases = obtenerClasesDeProfesor($conexion, $datosToken['sub']);
                echo json_encode(["clases" => $clases]);
                exit;
            }

            if (isset($_GET['tipo'], $_GET['curso'], $_GET['clase'])) {
                $fecha = isset($_GET['fecha']) ? $_GET['fecha'] : date('Y-m-d');
                $alumnos = obtenerAlumnosPorClaseYFecha(
                    $conexion,
                    $_GET['tipo'],
                    $_GET['curso'],
                    $_GET['clase'],
                    $fecha
                );

                echo json_encode([
                    "alumnos" => $alumnos,
                    "fecha" => $fecha
                ]);
            }
        } elseif ($datosToken['rol'] === 'alumno') {
            $asistencias = obtenerAsistenciasDeAlumno($conexion, $datosToken['sub']);
            echo json_encode(["asistencias" => $asistencias]);
        }
        break;

    case 'POST':
        $input = obtenerInputRequest();

        if ($datosToken['rol'] === 'profesor') {
            $profesorId = obtenerIdProfesorPorUsuarioId($conexion, $datosToken['sub']);
            if (is_array($profesorId)) {
                $profesorId = $profesorId['id'] ?? null;
            }
            if (!$profesorId && function_exists('obtenerIdProfesor')) {
                $profesorId = obtenerIdProfesor($conexion, $datosToken['sub']);
            }

            if (!$profesorId) {
                http_response_code(404);
                echo json_encode(["error" => "Profesor no encontrado"]);
                exit;
            }

            $alumnoId = $input['id_alumno'] ?? $input['alumno_id'] ?? $input['id'] ?? null;
            $fecha = $input['fecha'] ?? null;
            $estadoRaw = trim((string)($input['estado'] ?? ''));
            $estado = strtolower($estadoRaw);
            $estadoMap = [
                'presente' => 'Presente',
                'ausente' => 'Ausente',
                'justificada' => 'Justificada',
            ];
            $estado = $estadoMap[$estado] ?? null;

            if (empty($alumnoId) || empty($fecha) || empty($estado)) {
                http_response_code(400);
                echo json_encode(["error" => "Datos incompletos o estado invalido"]);
                exit;
            }

            try {
                $exito = guardarAsistencia(
                    $conexion,
                    (int)$alumnoId,
                    $fecha,
                    $estado,
                    (int)$profesorId
                );

                if ($exito) {
                    echo json_encode(["mensaje" => "Asistencia guardada"]);
                } else {
                    http_response_code(400);
                    echo json_encode(["error" => "Error al guardar la asistencia"]);
                }
            } catch (Throwable $e) {
                http_response_code(500);
                echo json_encode(["error" => "Error interno al guardar asistencia", "detalle" => $e->getMessage()]);
            }
        } else if ($datosToken['rol'] === 'admin') {
            if (
                empty($input['id_profesor']) || empty($input['tipo_curso']) ||
                empty($input['curso']) || empty($input['clase'])
            ) {
                http_response_code(400);
                echo json_encode(['error' => 'Datos incompletos']);
                exit;
            }

            $exito = asignarClaseAProfesor(
                $conexion,
                $input['id_profesor'],
                $input['tipo_curso'],
                $input['curso'],
                $input['clase']
            );

            if ($exito) {
                echo json_encode(['success' => true]);
            } else {
                http_response_code(500);
                echo json_encode(["error" => "Error al asignar la clase"]);
            }
        }
        break;

    case 'PUT':
        if ($datosToken['rol'] === 'alumno') {
            $input = json_decode(file_get_contents('php://input'), true);

            if (empty($input['id']) || empty($input['comentario'])) {
                http_response_code(400);
                echo json_encode(["error" => "Datos incompletos"]);
                exit;
            }

            $alumno = obtenerIdAlumnoPorUsuarioId($conexion, $datosToken['sub']);

            if (!$alumno) {
                http_response_code(404);
                echo json_encode(["error" => "Alumno no encontrado"]);
                exit;
            }

            $conexion->begin_transaction();

            try {
                $exito = justificarFalta(
                    $conexion,
                    $input['id'],
                    $alumno['id'],
                    $input['comentario']
                );

                if (!$exito) {
                    throw new Exception("No se actualizó ningún registro");
                }

                $conexion->commit();
                echo json_encode(["mensaje" => "Falta justificada"]);
            } catch (Exception $e) {
                $conexion->rollback();
                http_response_code(400);
                echo json_encode(["error" => $e->getMessage()]);
            }
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido"]);
}

$conexion->close();
