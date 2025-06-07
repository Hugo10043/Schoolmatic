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
        if ($datosToken['rol'] === 'admin' && isset($_GET['profesores'])) {
            $stmt = $conexion->prepare("SELECT id, nombre, apellidos FROM profesores");
            $stmt->execute();
            $result = $stmt->get_result();
            $profesores = $result->fetch_all(MYSQLI_ASSOC);

            echo json_encode(["profesores" => $profesores]);
            exit;
        }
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
                $fecha = isset($_GET['fecha']) ? $_GET['fecha'] : date('Y-m-d');
                $stmt = $conexion->prepare("
                SELECT 
                    a.id, 
                    a.nombre, 
                    a.apellidos, 
                    a.dni, 
                    a.foto,
                    asis.estado AS estado_existente
                FROM alumnos a
                LEFT JOIN asistencias asis 
                    ON a.id = asis.id_alumno 
                    AND asis.fecha = ?
                WHERE a.tipo = ? 
                AND a.curso = ? 
                AND a.clase = ?
            ");

                $stmt->bind_param("ssss", $fecha, $_GET['tipo'], $_GET['curso'], $_GET['clase']);
                $stmt->execute();
                $result = $stmt->get_result();

                echo json_encode([
                    "alumnos" => $result->fetch_all(MYSQLI_ASSOC),
                    "fecha" => $fecha
                ]);
            }
        } elseif ($datosToken['rol'] === 'alumno') {
            // Obtener asistencias del alumno
            $stmt = $conexion->prepare("
                    SELECT a.id, a.fecha, a.estado, a.comentario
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

    // Dentro del case 'POST' (backend)
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if ($datosToken['rol'] === 'profesor') { 

            // Obtener el ID del profesor (¡MOVER ESTO FUERA DEL ELSE!)
            $stmtProf = $conexion->prepare("SELECT id FROM profesores WHERE usuario_id = ?");
            $stmtProf->bind_param("i", $datosToken['sub']);
            $stmtProf->execute();
            $profesor = $stmtProf->get_result()->fetch_assoc();

            if (!$profesor) {
                http_response_code(404);
                echo json_encode(["error" => "Profesor no encontrado"]);
                exit;
            }

            // Verificar si ya existe una asistencia para este alumno en la fecha
            $stmtCheck = $conexion->prepare("
                SELECT id 
                FROM asistencias 
                WHERE id_alumno = ? AND fecha = ?
            ");
            $stmtCheck->bind_param("is", $input['alumno_id'], $input['fecha']);
            $stmtCheck->execute();
            $existing = $stmtCheck->get_result()->fetch_assoc();

            // Si existe, actualizar el estado
            if ($existing) {
                $stmt = $conexion->prepare("
                    UPDATE asistencias 
                    SET estado = ?, id_profesor = ?
                    WHERE id = ?
                ");
                $stmt->bind_param(
                    "sii",
                    $input['estado'],
                    $profesor['id'], // <--- Usar el ID obtenido
                    $existing['id']
                );
            } else { // Si no existe, insertar nuevo
                $stmt = $conexion->prepare("
                    INSERT INTO asistencias 
                    (id_alumno, id_profesor, fecha, estado) 
                    VALUES (?, ?, ?, ?)
                ");
                $stmt->bind_param(
                    "iiss",
                    $input['alumno_id'],
                    $profesor['id'], // <--- Usar el ID obtenido
                    $input['fecha'],
                    $input['estado']
                );
            }

            try {
                $stmt->execute();
                echo json_encode(["mensaje" => "Asistencia guardada"]);
            } catch (mysqli_sql_exception $e) {
                http_response_code(400);
                echo json_encode(["error" => "Error: " . $e->getMessage()]);
            }
        }else if ($datosToken['rol'] === 'admin'){
            if (
                !isset($input['id_profesor'], $input['tipo_curso'], $input['curso'], $input['clase']) ||
                empty($input['id_profesor']) ||
                empty($input['tipo_curso']) ||
                empty($input['curso']) ||
                empty($input['clase'])
            ) {
                http_response_code(400);
                echo json_encode(['error' => 'Datos incompletos']);
                exit;
            }

            $idProfesor = $input['id_profesor'];
            $tipoCurso = $input['tipo_curso'];
            $curso = $input['curso'];
            $clase = $input['clase'];

            // Corregir la variable de conexión ($db -> $conexion)
            $stmt = $conexion->prepare("INSERT INTO profesor_clases (id_profesor, tipo_curso, curso, clase) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("isss", $idProfesor, $tipoCurso, $curso, $clase); // Usar bind_param para seguridad

            try {
                $stmt->execute();
                echo json_encode(['success' => true]);
            } catch (mysqli_sql_exception $e) {
                http_response_code(500);
                echo json_encode(["error" => "Error en la base de datos: " . $e->getMessage()]);
            }
            exit;
        }
        break;

    case 'PUT':
        if ($datosToken['rol'] === 'alumno') {
            $input = json_decode(file_get_contents('php://input'), true);

            // Validar entrada
            if (!isset($input['id'], $input['comentario'])) {
                http_response_code(400);
                echo json_encode(["error" => "Datos incompletos"]);
                exit;
            }

            // Obtener id_alumno a partir de usuario_id
            $stmtAlumno = $conexion->prepare("SELECT id FROM alumnos WHERE usuario_id = ?");
            $stmtAlumno->bind_param("i", $datosToken['sub']);
            $stmtAlumno->execute();
            $resAlumno = $stmtAlumno->get_result()->fetch_assoc();

            if (!$resAlumno) {
                http_response_code(404);
                echo json_encode(["error" => "Alumno no encontrado"]);
                exit;
            }

            $id_alumno = $resAlumno['id'];

            // Usar transacciones para integridad
            $conexion->begin_transaction();

            try {
                $stmt = $conexion->prepare("
                        UPDATE asistencias 
                        SET estado = 'justificada', comentario = ?
                        WHERE id = ? AND id_alumno = ?
                    ");

                if (!$stmt)
                    throw new Exception("Error en preparación: " . $conexion->error);

                $stmt->bind_param(
                    "sii",
                    $input['comentario'],
                    $input['id'],
                    $id_alumno
                );

                if (!$stmt->execute())
                    throw new Exception("Error en ejecución: " . $stmt->error);

                if ($stmt->affected_rows === 0) {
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