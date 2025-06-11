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
            $id_profesor = obtenerIdProfesor($conexion, $datosToken['sub']);

            if (isset($_GET['clases'])) {
                $clases = obtenerClasesDeProfesor($conexion, $datosToken['sub']);
                echo json_encode(["clases" => $clases]);
                exit;
            }

            if (isset($_GET['materia'])) {
                $materia = obtenerMateriaProfesor($conexion, $datosToken['sub']);
                echo json_encode(["materia" => $materia]);
                exit;
            }

            if (isset($_GET['tipo'], $_GET['curso'], $_GET['clase'], $_GET['trimestre'])) {
                $materia = obtenerMateriaProfesor($conexion, $datosToken['sub']);
                $alumnos = obtenerAlumnosConNotas(
                    $conexion,
                    $_GET['tipo'],
                    $_GET['curso'],
                    $_GET['clase'],
                    $_GET['trimestre'],
                    $id_profesor,
                    $materia
                );
                echo json_encode(["alumnos" => $alumnos]);
            }
        } elseif ($datosToken['rol'] === 'alumno') {
            $alumno = obtenerIdAlumnoPorUsuarioId($conexion, $datosToken['sub']);

            if (!$alumno) {
                http_response_code(404);
                echo json_encode(["error" => "Alumno no encontrado"]);
                exit;
            }

            $id_alumno = $alumno['id'];
            $notas = obtenerNotasDeAlumno($conexion, $id_alumno);
            $info = obtenerInfoAlumno($conexion, $id_alumno);

            echo json_encode([
                "alumno" => $info,
                "notas" => $notas
            ]);
        } elseif ($datosToken['rol'] === 'admin' && isset($_GET['resumen']) && $_GET['resumen'] === 'medias') {
            $trimestre = $_GET['trimestre'] ?? null;
            $resumen = obtenerResumenMedias($conexion, $trimestre);
            echo json_encode($resumen);
            exit;
        }
        break;

    case 'POST':
        if ($datosToken['rol'] === 'profesor') {
            $materia = obtenerMateriaProfesor($conexion, $datosToken['sub']);
            $id_profesor = obtenerIdProfesor($conexion, $datosToken['sub']);

            try {
                $exito = guardarNotas(
                    $conexion,
                    $id_profesor,
                    $materia,
                    $input['trimestre'],
                    $input['notas']
                );

                if ($exito) {
                    echo json_encode(["mensaje" => "Notas actualizadas correctamente"]);
                }
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["error" => $e->getMessage()]);
            }
        }
        break;

    case 'PUT':
        if ($datosToken['rol'] === 'profesor') {
            $materia = obtenerMateriaProfesor($conexion, $datosToken['sub']);
            $id_profesor = obtenerIdProfesor($conexion, $datosToken['sub']);

            try {
                $exito = guardarNotas(
                    $conexion,
                    $id_profesor,
                    $materia,
                    $input['trimestre'],
                    $input['notas']
                );

                if ($exito) {
                    echo json_encode(["mensaje" => "Notas actualizadas correctamente"]);
                }
            } catch (Exception $e) {
                http_response_code(500);
                echo json_encode(["error" => $e->getMessage()]);
            }
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Método no permitido"]);
        break;
}

$conexion->close();