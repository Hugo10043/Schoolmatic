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
$input = json_decode(file_get_contents('php://input'), true);

switch ($metodo) {
    case 'GET':
        if ($datosToken['rol'] === 'profesor') {
            // Obtener ID del profesor
            $stmtMateria = $conexion->prepare("SELECT materia FROM profesores WHERE usuario_id = ?");
            $stmtMateria->bind_param("i", $datosToken['sub']);
            $stmtMateria->execute();
            $materiaProfesor = $stmtMateria->get_result()->fetch_assoc()['materia'];
            $stmtProf = $conexion->prepare("SELECT id FROM profesores WHERE usuario_id = ?");
            $stmtProf->bind_param("i", $datosToken['sub']);
            $stmtProf->execute();
            $profesor = $stmtProf->get_result()->fetch_assoc();
            $id_profesor = $profesor['id'];

            if (isset($_GET['clases'])) {
                $stmt = $conexion->prepare("
                    SELECT pc.tipo_curso, pc.curso, pc.clase 
                    FROM profesor_clases pc
                    WHERE pc.id_profesor = ?
                ");
                $stmt->bind_param("i", $id_profesor);
                $stmt->execute();
                echo json_encode(["clases" => $stmt->get_result()->fetch_all(MYSQLI_ASSOC)]);
                exit;
            }

            if (isset($_GET['materia'])) {
                $stmt = $conexion->prepare("SELECT materia FROM profesores WHERE usuario_id = ?");
                $stmt->bind_param("i", $datosToken['sub']);
                $stmt->execute();
                $result = $stmt->get_result()->fetch_assoc();
                echo json_encode(["materia" => $result['materia']]);
                exit;
            }
            if (isset($_GET['tipo'], $_GET['curso'], $_GET['clase'], $_GET['trimestre'])) {
                // Obtener materia del profesor desde la base de datos
                $stmtMateria = $conexion->prepare("SELECT materia FROM profesores WHERE usuario_id = ?");
                $stmtMateria->bind_param("i", $datosToken['sub']);
                $stmtMateria->execute();
                $materiaProfesor = $stmtMateria->get_result()->fetch_assoc()['materia'];
            
                
                $stmt = $conexion->prepare("
                    SELECT a.id, a.nombre, a.apellidos, n.nota 
                    FROM alumnos a
                    LEFT JOIN notas n ON a.id = n.id_alumno 
                        AND n.trimestre = ?
                        AND n.id_profesor = ?
                        AND n.materia = ?
                    WHERE a.tipo = ? 
                    AND a.curso = ? 
                    AND a.clase = ?
                ");
                
                $stmt->bind_param(
                    "sissss",
                    $_GET['trimestre'],
                    $id_profesor,
                    $materiaProfesor,
                    $_GET['tipo'],
                    $_GET['curso'],
                    $_GET['clase']
                );
                $stmt->execute();
                echo json_encode(["alumnos" => $stmt->get_result()->fetch_all(MYSQLI_ASSOC)]);
            }
        } elseif ($datosToken['rol'] === 'alumno') {
            // Obtener el id del alumno
            $stmtAlumno = $conexion->prepare("SELECT id FROM alumnos WHERE usuario_id = ?");
            $stmtAlumno->bind_param("i", $datosToken['sub']);
            $stmtAlumno->execute();
            $alumno = $stmtAlumno->get_result()->fetch_assoc();
            
            if (!$alumno) {
                http_response_code(404);
                echo json_encode(["error" => "Alumno no encontrado"]);
                exit;
            }
            
            $id_alumno = $alumno['id'];
            
            // Obtener todas las notas del alumno
            $stmtNotas = $conexion->prepare("
                SELECT n.trimestre, n.materia, n.nota, p.nombre AS profesor_nombre, p.apellidos AS profesor_apellidos 
                FROM notas n
                INNER JOIN profesores p ON n.id_profesor = p.id
                WHERE n.id_alumno = ?
                ORDER BY n.materia, n.trimestre
            ");
            $stmtNotas->bind_param("i", $id_alumno);
            $stmtNotas->execute();
            $result = $stmtNotas->get_result();
            $notas = $result->fetch_all(MYSQLI_ASSOC);
            
            // Obtener información del alumno
            $stmtInfo = $conexion->prepare("
                SELECT nombre, apellidos, curso, tipo, clase 
                FROM alumnos 
                WHERE id = ?
            ");
            $stmtInfo->bind_param("i", $id_alumno);
            $stmtInfo->execute();
            $info = $stmtInfo->get_result()->fetch_assoc();
            
            // Devolvemos las notas y la información del alumno
            echo json_encode([
                "alumno" => $info,
                "notas" => $notas
            ]);
        }
        elseif (($datosToken['rol'] === 'admin' || $datosToken['rol'] === 'profesor') && isset($_GET['resumen']) && $_GET['resumen'] === 'medias') {
            $trimestre = isset($_GET['trimestre']) ? $_GET['trimestre'] : null;
            
            // Para profesores, solo pueden ver sus propias materias
            $filtroMateria = "";
            $params = [];
            $tipos = "";
            
            if ($datosToken['rol'] === 'profesor') {
                $stmtMateria = $conexion->prepare("SELECT materia FROM profesores WHERE usuario_id = ?");
                $stmtMateria->bind_param("i", $datosToken['sub']);
                $stmtMateria->execute();
                $materiaProfesor = $stmtMateria->get_result()->fetch_assoc()['materia'];
                $filtroMateria = " AND n.materia = ?";
                $params[] = $materiaProfesor;
                $tipos .= "s";
            }
            
            // Construir consulta
            $query = "
                SELECT 
                    a.tipo, 
                    a.curso, 
                    a.clase,
                    n.materia,
                    AVG(n.nota) as media
                FROM notas n
                INNER JOIN alumnos a ON n.id_alumno = a.id
                WHERE 1=1
                $filtroMateria
            ";
            
            if ($trimestre) {
                $query .= " AND n.trimestre = ?";
                $params[] = $trimestre;
                $tipos .= "s";
            }
            
            $query .= " GROUP BY a.tipo, a.curso, a.clase, n.materia";
            
            $stmt = $conexion->prepare($query);
            
            if (!empty($params)) {
                $stmt->bind_param($tipos, ...$params);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            $medias = $result->fetch_all(MYSQLI_ASSOC);
            
            // Agrupar los resultados
            $resumen = [];
            foreach ($medias as $media) {
                $clave = $media['tipo'] . '_' . $media['curso'] . '_' . $media['clase'];
                
                if (!isset($resumen[$clave])) {
                    $resumen[$clave] = [
                        'tipo' => $media['tipo'],
                        'curso' => $media['curso'],
                        'clase' => $media['clase'],
                        'materias' => []
                    ];
                }
                
                $resumen[$clave]['materias'][$media['materia']] = $media['media'];
            }
            
            echo json_encode(array_values($resumen));
            exit;
        }
        break;

    case 'POST':
        if ($datosToken['rol'] === 'profesor') {
            // Obtener materia del profesor
            $stmtMateria = $conexion->prepare("SELECT materia FROM profesores WHERE usuario_id = ?");
            $stmtMateria->bind_param("i", $datosToken['sub']);
            $stmtMateria->execute();
            $materiaProfesor = $stmtMateria->get_result()->fetch_assoc()['materia'];

            // Obtener ID del profesor
            $stmtProf = $conexion->prepare("SELECT id FROM profesores WHERE usuario_id = ?");
            $stmtProf->bind_param("i", $datosToken['sub']);
            $stmtProf->execute();
            $id_profesor = $stmtProf->get_result()->fetch_assoc()['id'];

            foreach ($input['notas'] as $nota) {
                if ($nota['nota'] === null || $nota['nota'] === "")
                    continue;

                $stmt = $conexion->prepare("
                        INSERT INTO notas 
                        (id_alumno, id_profesor, trimestre, materia, nota, fecha_registro)
                        VALUES (?, ?, ?, ?, ?, CURDATE())
                        ON DUPLICATE KEY UPDATE
                        nota = VALUES(nota)
                    ");
                $stmt->bind_param(
                    "iissd",  // Cambiado el orden de los parámetros
                    $nota['id_alumno'],
                    $id_profesor,
                    $input['trimestre'],
                    $materiaProfesor,  // Usar la materia obtenida de la base de datos
                    $nota['nota']
                );
                $stmt->execute();
            }
            echo json_encode(["mensaje" => "Notas actualizadas correctamente"]);
        }
        break;

    case 'PUT':
        if ($datosToken['rol'] === 'profesor') {
            // Obtener materia y ID del profesor
            $stmtMateria = $conexion->prepare("SELECT id, materia FROM profesores WHERE usuario_id = ?");
            $stmtMateria->bind_param("i", $datosToken['sub']);
            $stmtMateria->execute();
            $profesorData = $stmtMateria->get_result()->fetch_assoc();
            $id_profesor = $profesorData['id'];
            $materiaProfesor = $profesorData['materia'];

            $input = json_decode(file_get_contents('php://input'), true);

            $stmt = $conexion->prepare("
                    INSERT INTO notas 
                    (id_alumno, id_profesor, trimestre, materia, nota, fecha_registro)
                    VALUES (?, ?, ?, ?, ?, CURDATE())
                    ON DUPLICATE KEY UPDATE
                    nota = VALUES(nota),
                    fecha_registro = CURDATE()
                ");

            foreach ($input['notas'] as $nota) {
                if (empty($nota['nota']))
                    continue;

                $stmt->bind_param(
                    "iissd",
                    $nota['id_alumno'],
                    $id_profesor,
                    $input['trimestre'],
                    $materiaProfesor,
                    $nota['nota']
                );

                try {
                    $stmt->execute();
                } catch (mysqli_sql_exception $e) {
                    if ($e->getCode() === 1062) {
                        continue;
                    }
                    throw $e;
                }
            }

            echo json_encode(["mensaje" => "Notas actualizadas correctamente"]);
        }
        break;
            

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido"]);
}

$conexion->close();