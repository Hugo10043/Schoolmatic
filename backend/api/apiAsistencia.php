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

function registrarDebugAsistencia($mensaje, $contexto = [])
{
    error_log('[apiAsistencia] ' . $mensaje . ' | ' . json_encode($contexto, JSON_UNESCAPED_UNICODE));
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
            registrarDebugAsistencia('Solicitud de asignacion recibida', [
                'rol' => $datosToken['rol'] ?? null,
                'usuario_token' => $datosToken['sub'] ?? null,
                'input' => $input,
            ]);

            if (
                empty($input['id_profesor']) || empty($input['tipo_curso']) ||
                empty($input['curso']) || empty($input['clase'])
            ) {
                registrarDebugAsistencia('Asignacion rechazada por datos incompletos', [
                    'input' => $input,
                ]);
                http_response_code(400);
                echo json_encode(['error' => 'Datos incompletos']);
                exit;
            }

            $resultado = asignarClaseAProfesor(
                $conexion,
                (int)$input['id_profesor'],
                trim((string)$input['tipo_curso']),
                trim((string)$input['curso']),
                trim((string)$input['clase'])
            );

            if (!empty($resultado['ok'])) {
                registrarDebugAsistencia('Clase asignada correctamente', [
                    'input' => $input,
                    'resultado' => $resultado,
                ]);
                echo json_encode([
                    'success' => true,
                    'debug' => [
                        'affected_rows' => $resultado['affected_rows'] ?? null,
                        'verification_count' => $resultado['verification_count'] ?? null,
                        'db_actual' => $resultado['db_actual'] ?? null,
                    ],
                ]);
            } else {
                registrarDebugAsistencia('Fallo al asignar clase', [
                    'input' => $input,
                    'resultado' => $resultado,
                ]);
                $detalleError = $resultado['error'] ?? null;
                if (!empty($resultado['db_errno']) || !empty($resultado['db_error'])) {
                    $detalleError .= ' | MySQL';
                    if (!empty($resultado['db_errno'])) {
                        $detalleError .= ' #' . $resultado['db_errno'];
                    }
                    if (!empty($resultado['db_error'])) {
                        $detalleError .= ': ' . $resultado['db_error'];
                    }
                }
                http_response_code(400);
                echo json_encode([
                    "error" => "Error al asignar la clase",
                    "detalle" => $detalleError,
                    "db_error" => $resultado['db_error'] ?? null,
                    "db_errno" => $resultado['db_errno'] ?? null,
                    "log_context" => [
                        "id_profesor" => (int)$input['id_profesor'],
                        "tipo_curso" => trim((string)$input['tipo_curso']),
                        "curso" => trim((string)$input['curso']),
                        "clase" => trim((string)$input['clase']),
                    ],
                ]);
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
