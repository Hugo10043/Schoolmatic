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

switch ($metodo) {
    case 'GET':
        if ($datosToken['rol'] === 'profesor') {
            // Obtener clases asignadas al profesor
            if (isset($_GET['clases'])) {
                $stmt = $conexion->prepare("
                    SELECT pc.tipo_curso, pc.curso, pc.clase 
                    FROM profesor_clases pc
                    INNER JOIN profesores p ON pc.id_profesor = p.id
                    WHERE p.usuario_id = ?
                ");
                $stmt->bind_param("i", $datosToken['sub']);
                $stmt->execute();
                $result = $stmt->get_result();
                $clases = $result->fetch_all(MYSQLI_ASSOC);
                
                echo json_encode(["clases" => $clases]);
                exit;
            }
            
            // Obtener alumnos por filtro
            if (isset($_GET['tipo'], $_GET['curso'], $_GET['clase'])) {
                $stmt = $conexion->prepare("
                    SELECT a.id, a.nombre, a.apellidos 
                    FROM alumnos a
                    WHERE a.tipo = ? 
                    AND a.curso = ? 
                    AND a.clase = ?
                ");
                $stmt->bind_param("sss", $_GET['tipo'], $_GET['curso'], $_GET['clase']);
                $stmt->execute();
                $result = $stmt->get_result();
                
                echo json_encode([
                    "alumnos" => $result->fetch_all(MYSQLI_ASSOC),
                    "fecha" => date('Y-m-d') // Fecha actual para el registro
                ]);
            }
        } elseif ($datosToken['rol'] === 'alumno') {
            // Obtener asistencias del alumno
            $stmt = $conexion->prepare("
                SELECT a.fecha, a.estado, a.comentario 
                FROM asistencias a
                INNER JOIN alumnos al ON a.id_alumno = al.id
                WHERE al.usuario_id = ?
                ORDER BY a.fecha DESC
            ");
            $stmt->bind_param("i", $datosToken['sub']);
            $stmt->execute();
            $result = $stmt->get_result();
            
            echo json_encode(["asistencias" => $result->fetch_all(MYSQLI_ASSOC)]);
        }
        break;

    case 'POST':
        if ($datosToken['rol'] === 'profesor') {
            $input = json_decode(file_get_contents('php://input'), true);

            // 1. Obtener el ID real del profesor desde la tabla profesores
            $stmt = $conexion->prepare("
                    SELECT id 
                    FROM profesores 
                    WHERE usuario_id = ?
                ");
            $stmt->bind_param("i", $datosToken['sub']);
            $stmt->execute();
            $result = $stmt->get_result();
            $profesor = $result->fetch_assoc();

            if (!$profesor) {
                http_response_code(404);
                echo json_encode(["error" => "Profesor no encontrado"]);
                exit;
            }

            // 2. Usar el ID real del profesor
            $stmt = $conexion->prepare("
                    INSERT INTO asistencias 
                    (id_alumno, id_profesor, fecha, estado, comentario) 
                    VALUES (?, ?, ?, ?, ?)
                ");
            $stmt->bind_param(
                "iisss",
                $input['alumno_id'],
                $profesor['id'], // <--- ID CORRECTO
                $input['fecha'],
                $input['estado'],
                $input['comentario']
            );

            try {
                $stmt->execute();
                echo json_encode(["mensaje" => "Asistencia registrada"]);
            } catch (mysqli_sql_exception $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error al registrar: " . $e->getMessage()]);
            }
        }
        break;

    case 'PUT':
        if ($datosToken['rol'] === 'alumno') {
            $input = json_decode(file_get_contents('php://input'), true);
            $stmt = $conexion->prepare("
                UPDATE asistencias 
                SET estado = 'justificado', comentario = ?
                WHERE id = ? AND id_alumno = ?
            ");
            $stmt->bind_param("sii", $input['comentario'], $input['id'], $datosToken['sub']);
            $stmt->execute();
            echo json_encode(["mensaje" => "Falta justificada"]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido"]);
}

$conexion->close();