<?php
////////////////////// AUTENTICACIÓN //////////////////////
const CLAVE_SECRETA = 'tu_clave_secreta_ultra_segura'; // Cambiar por una clave segura

function generarJWT($datosUsuario)
{
    $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64_encode(json_encode([
        'sub' => $datosUsuario['id'],
        'usuario' => $datosUsuario['usuario'],
        'rol' => $datosUsuario['rol'],
        'iat' => time(),
        'exp' => time() + (60 * 60) // Expira en 1 hora
    ]));
    $firma = hash_hmac('sha256', "$header.$payload", CLAVE_SECRETA, true);
    $firmaCodificada = base64_encode($firma);

    return "$header.$payload.$firmaCodificada";
}

function verificarToken($token)
{
    try {
        $partes = explode('.', $token);
        if (count($partes) !== 3)
            return false;

        $firma = base64_decode($partes[2]);
        $firmaVerificada = hash_hmac('sha256', "{$partes[0]}.{$partes[1]}", CLAVE_SECRETA, true);

        if (!hash_equals($firma, $firmaVerificada))
            return false;

        $payload = json_decode(base64_decode($partes[1]), true);
        if ($payload['exp'] < time())
            return false;

        return $payload;
    } catch (Exception $e) {
        return false;
    }
}

function validarCredenciales($conexion, $usuario, $password)
{
    $stmt = $conexion->prepare("SELECT * FROM usuarios WHERE usuario = ?");
    $stmt->bind_param("s", $usuario);
    $stmt->execute();
    $resultado = $stmt->get_result();

    if ($resultado->num_rows === 0)
        return false;

    $usuario = $resultado->fetch_assoc();
    if (!password_verify($password, $usuario['password_hash']))
        return false;

    return [
        'id' => $usuario['id'],
        'usuario' => $usuario['usuario'],
        'rol' => $usuario['rol']
    ];
}


function configurarCORS()
{
    header("Access-Control-Allow-Origin: http://localhost:5173");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
    header("Access-Control-Allow-Credentials: true");

    if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
        http_response_code(200);
        exit();
    }
}

// Llamar esta función al inicio de cada endpoint
configurarCORS();


function generarLinkConFiltros($paginaActual, $total, $limite, $direccion, $filtros, $api)
{
    $nuevaPagina = $paginaActual + $direccion;

    if ($nuevaPagina <= 0) {
        return "No hay página anterior";
    } elseif ($nuevaPagina > ceil($total / $limite)) {
        return "No hay más páginas";
    }

    $queryParams = "";
    foreach ($filtros as $clave => $valor) {
        $queryParams .= "&{$clave}=" . urlencode($valor);
    }

    return "http://localhost/Schoolmatic/backend/api/{$api}.php?page={$nuevaPagina}&limit={$limite}{$queryParams}";
}

////////////////////// USUARIOS //////////////////////
function crearUsuario($conexionBD, $usuario, $password, $rol)
{
    $password_hash = password_hash($password, PASSWORD_DEFAULT);
    $consulta = "INSERT INTO usuarios (usuario, password_hash, rol) VALUES (?, ?, ?)";
    $sentencia = $conexionBD->prepare($consulta);
    $sentencia->bind_param("sss", $usuario, $password_hash, $rol);
    $sentencia->execute();
    return $conexionBD->insert_id;
}

//////////////////////ALUMNOS

function obtenerAlumnoPorId($conexionBD, $id)
{
    $consulta = "SELECT * FROM alumnos WHERE id = ?";
    $sentencia = $conexionBD->prepare($consulta);
    $sentencia->bind_param("i", $id);
    $sentencia->execute();
    $resultado = $sentencia->get_result();

    if ($resultado->num_rows === 1) {

        $producto = $resultado->fetch_assoc();

        $salida["http"] = 200;
        $salida["respuesta"] = ["datos" => $producto];

    } else {
        $salida["http"] = 404;
        $salida["respuesta"] = ["error" => "Alumno no encontrado"];
    }

    $sentencia->close();

    return $salida;
}

function obtenerAlumnoPorUsuarioId($conexionBD, $usuario_id)
{
    $consulta = "SELECT * FROM alumnos WHERE usuario_id = ?";
    $sentencia = $conexionBD->prepare($consulta);
    $sentencia->bind_param("i", $usuario_id);
    $sentencia->execute();
    $resultado = $sentencia->get_result();

    if ($resultado->num_rows === 1) {
        $alumno = $resultado->fetch_assoc();
        return [
            "http" => 200,
            "respuesta" => [
                "datos" => [$alumno],
                "paginacion" => [
                    "total_resultados" => 1,
                    "paginas" => 1
                ]
            ]
        ];
    } else {
        return [
            "http" => 404,
            "respuesta" => ["error" => "Alumno no encontrado"]
        ];
    }
}

function obtenerAlumnosFiltrados($conexionBD, $filtros, $pagina, $limite)
{
    $condiciones = [];
    $parametros = [];
    $tipos = "";
    $offset = ($pagina - 1) * $limite;

    foreach ($filtros as $clave => $valor) {
        $condiciones[] = "$clave LIKE ?";
        $parametros[] = "%" . $valor . "%";
        $tipos .= "s";
    }

    $whereClause = count($condiciones) > 0 ? "WHERE " . implode(" AND ", $condiciones) : "";

    $sql = "SELECT * FROM alumnos $whereClause LIMIT ? OFFSET ?";
    $stmt = $conexionBD->prepare($sql);

    if (count($parametros) > 0) {
        $tipos .= "ii";
        $parametros[] = $limite;
        $parametros[] = $offset;
        $stmt->bind_param($tipos, ...$parametros);
    } else {
        $stmt->bind_param("ii", $limite, $offset);
    }

    $stmt->execute();
    $resultado = $stmt->get_result();

    if ($resultado->num_rows > 0) {
        $datos = [];
        while ($fila = $resultado->fetch_assoc()) {
            $datos[] = $fila;
        }

        // Obtener total para paginación
        $sqlTotal = "SELECT COUNT(*) as total FROM alumnos $whereClause";
        $stmtTotal = $conexionBD->prepare($sqlTotal);

        if (count($parametros) > 0) {
            $tiposTotal = str_repeat("s", count($filtros));
            $valoresTotal = array_slice($parametros, 0, count($filtros));
            $stmtTotal->bind_param($tiposTotal, ...$valoresTotal);
        }

        $stmtTotal->execute();
        $resultadoTotal = $stmtTotal->get_result();
        $total = $resultadoTotal->fetch_assoc()["total"];

        $salida["http"] = 200;
        $salida["respuesta"] = [
            "datos" => $datos,
            "paginacion" => [
                "actual" => $pagina,
                "limite" => $limite,
                "total_resultados" => $total,
                "paginas" => ceil($total / $limite),
                "anterior" => generarLinkConFiltros($pagina, $total, $limite, -1, $filtros, "apiAlumno"),
                "siguiente" => generarLinkConFiltros($pagina, $total, $limite, 1, $filtros, "apiAlumno")
            ]
        ];
    } else {
        $salida["http"] = 404;
        $salida["respuesta"] = ["error" => "No hay alumnos"];
    }

    $stmt->close();
    return $salida;
}

function crearAlumno($conexionBD, $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto)
{
    // Validar campos obligatorios
    if (
        empty(trim($nombre)) ||
        empty(trim($apellidos)) ||
        !ctype_digit($telefono) ||
        empty(trim($dni)) ||
        empty(trim($curso)) ||
        empty(trim($tipo)) ||
        empty(trim($clase))
    ) {
        return [
            "http" => 400,
            "respuesta" => ["error" => "Campos obligatorios incompletos"]
        ];
    }

    try {
        // Generar usuario y password
        $usuario = $dni;
        $password = $telefono;

        // Crear usuario
        $usuario_id = crearUsuario($conexionBD, $usuario, $password, 'alumno');

        // Insertar alumno
        $consulta = "INSERT INTO alumnos (nombre, apellidos, telefono, dni, curso, tipo, clase, foto, usuario_id) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("ssisssssi", $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto, $usuario_id);
        $sentencia->execute();

        return [
            "http" => 200,
            "respuesta" => ["mensaje" => "Alumno creado", "foto" => $foto]
        ];

    } catch (mysqli_sql_exception $e) {
        return [
            "http" => 500,
            "respuesta" => ["error" => "Error en la base de datos: " . $e->getMessage()]
        ];
    }
}

function obtenerFotoActualAlumno($conexion, $id)
{
    $stmt = $conexion->prepare("SELECT foto FROM alumnos WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $resultado = $stmt->get_result();
    if ($fila = $resultado->fetch_assoc()) {
        return $fila['foto'];
    }
    return 'default.png';
}



function modificarAlumno($conexionBD, $id, $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto)
{
    // Validar campos básicos
    if (empty(trim($nombre)) || empty(trim($apellidos))) {
        return [
            "http" => 400,
            "respuesta" => ["error" => "Nombre y apellidos son obligatorios"]
        ];
    }

    try {
        $consulta = "UPDATE alumnos SET 
            nombre = ?, 
            apellidos = ?, 
            telefono = ?, 
            dni = ?,
            curso = ?, 
            tipo = ?, 
            clase = ?, 
            foto = ? 
        WHERE id = ?";

        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param(
            "ssisssssi", 
            $nombre, 
            $apellidos, 
            $telefono, 
            $dni, 
            $curso, 
            $tipo, 
            $clase, 
            $foto, 
            $id
        );
        
        $sentencia->execute();

        if ($sentencia->affected_rows === 0) {
            return [
                "http" => 400,
                "respuesta" => ["error" => "No se realizaron cambios"]
            ];
        }

        // Obtener datos actualizados
        $alumnoActualizado = obtenerAlumnoPorId($conexionBD, $id)["respuesta"]["datos"];
        
        return [
            "http" => 200,
            "respuesta" => [
                "mensaje" => "Alumno actualizado",
                "alumno" => $alumnoActualizado
            ]
        ];

    } catch (mysqli_sql_exception $e) {
        return [
            "http" => 500,
            "respuesta" => ["error" => "Error en la base de datos: " . $e->getMessage()]
        ];
    }
}

function borrarAlumno($conexionBD, $id)
{
    if (is_numeric($id)) {
        // Obtener usuario_id primero
        $consultaUsuario = "SELECT usuario_id FROM alumnos WHERE id = ?";
        $stmtUsuario = $conexionBD->prepare($consultaUsuario);
        $stmtUsuario->bind_param("i", $id);
        $stmtUsuario->execute();
        $resultadoUsuario = $stmtUsuario->get_result();

        if ($resultadoUsuario->num_rows === 1) {
            $fila = $resultadoUsuario->fetch_assoc();
            $usuario_id = $fila['usuario_id'];

            // Borrar alumno
            $consultaAlumno = "DELETE FROM alumnos WHERE id=?";
            $stmtAlumno = $conexionBD->prepare($consultaAlumno);
            $stmtAlumno->bind_param("i", $id);
            $stmtAlumno->execute();

            // Borrar usuario
            $consultaUsuarioDelete = "DELETE FROM usuarios WHERE id=?";
            $stmtUsuarioDelete = $conexionBD->prepare($consultaUsuarioDelete);
            $stmtUsuarioDelete->bind_param("i", $usuario_id);
            $stmtUsuarioDelete->execute();
        }

        // Manejar respuesta
        if ($stmtAlumno->affected_rows === 0) {
            $salida["http"] = 404;
            $salida["respuesta"] = ["error" => "Alumno no encontrado"];
        } else {
            $salida["http"] = 200;
            $salida["respuesta"] = ["mensaje" => "Alumno y usuario eliminados"];
        }

        $stmtUsuario->close();
        $stmtAlumno->close();
        if (isset($stmtUsuarioDelete))
            $stmtUsuarioDelete->close();

    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }
    return $salida;
}

//////////////////////PROFESORES

function obtenerProfesorPorId($conexionBD, $id)
{
    $consulta = "SELECT * FROM profesores WHERE id = ?";
    $sentencia = $conexionBD->prepare($consulta);
    $sentencia->bind_param("i", $id);
    $sentencia->execute();
    $resultado = $sentencia->get_result();

    if ($resultado->num_rows === 1) {
        $profesor = $resultado->fetch_assoc();
        $salida["http"] = 200;
        $salida["respuesta"] = ["datos" => $profesor];
    } else {
        $salida["http"] = 404;
        $salida["respuesta"] = ["error" => "Profesor no encontrado"];
    }

    $sentencia->close();
    return $salida;
}

function obtenerFotoActualProfesor($conexion, $id)
{
    $stmt = $conexion->prepare("SELECT foto FROM profesores WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $resultado = $stmt->get_result();
    if ($fila = $resultado->fetch_assoc()) {
        return $fila['foto'];
    }
    return 'default.png';
}

function obtenerProfesorPorUsuarioId($conexionBD, $usuario_id)
{
    $consulta = "SELECT * FROM profesores WHERE usuario_id = ?";
    $sentencia = $conexionBD->prepare($consulta);
    $sentencia->bind_param("i", $usuario_id);
    $sentencia->execute();
    $resultado = $sentencia->get_result();

    if ($resultado->num_rows === 1) {
        $profesor = $resultado->fetch_assoc();
        return [
            "http" => 200,
            "respuesta" => [
                "datos" => [$profesor],
                "paginacion" => [
                    "total_resultados" => 1,
                    "paginas" => 1
                ]
            ]
        ];
    } else {
        return [
            "http" => 404,
            "respuesta" => ["error" => "Profesor no encontrado"]
        ];
    }
}

function obtenerProfesoresFiltrados($conexionBD, $filtros, $pagina, $limite)
{
    $condiciones = [];
    $parametros = [];
    $tipos = "";
    $offset = ($pagina - 1) * $limite;

    foreach ($filtros as $clave => $valor) {
        $condiciones[] = "$clave LIKE ?";
        $parametros[] = "%" . $valor . "%";
        $tipos .= "s";
    }

    $whereClause = count($condiciones) > 0 ? "WHERE " . implode(" AND ", $condiciones) : "";

    $sql = "SELECT * FROM profesores $whereClause LIMIT ? OFFSET ?";
    $stmt = $conexionBD->prepare($sql);

    if (count($parametros) > 0) {
        $tipos .= "ii";
        $parametros[] = $limite;
        $parametros[] = $offset;
        $stmt->bind_param($tipos, ...$parametros);
    } else {
        $stmt->bind_param("ii", $limite, $offset);
    }

    $stmt->execute();
    $resultado = $stmt->get_result();

    if ($resultado->num_rows > 0) {
        $datos = [];
        while ($fila = $resultado->fetch_assoc()) {
            $datos[] = $fila;
        }

        // Total
        $sqlTotal = "SELECT COUNT(*) as total FROM profesores $whereClause";
        $stmtTotal = $conexionBD->prepare($sqlTotal);

        if (count($filtros) > 0) {
            $tiposTotal = str_repeat("s", count($filtros));
            $valoresTotal = array_slice($parametros, 0, count($filtros));
            $stmtTotal->bind_param($tiposTotal, ...$valoresTotal);
        }

        $stmtTotal->execute();
        $resultadoTotal = $stmtTotal->get_result();
        $total = $resultadoTotal->fetch_assoc()["total"];

        $salida["http"] = 200;
        $salida["respuesta"] = [
            "datos" => $datos,
            "paginacion" => [
                "actual" => $pagina,
                "limite" => $limite,
                "total_resultados" => $total,
                "paginas" => ceil($total / $limite),
                "anterior" => generarLinkConFiltros($pagina, $total, $limite, -1, $filtros, "apiProfesor"),
                "siguiente" => generarLinkConFiltros($pagina, $total, $limite, 1, $filtros, "apiProfesor")
            ]
        ];
    } else {
        $salida["http"] = 404;
        $salida["respuesta"] = ["error" => "No hay profesores"];
    }

    $stmt->close();
    return $salida;
}

function crearProfesor($conexionBD, $nombre, $apellidos, $dni, $materia, $foto)
{
    // Validar campos obligatorios
    if (
        empty(trim($nombre)) ||
        empty(trim($apellidos)) ||
        empty(trim($dni)) ||
        empty(trim($materia))
    ) {
        return [
            "http" => 400,
            "respuesta" => ["error" => "Campos obligatorios incompletos"]
        ];
    }

    try {
        // Generar usuario y password
        $usuario = $dni;
        $password = $materia;

        // Crear usuario
        $usuario_id = crearUsuario($conexionBD, $usuario, $password, 'profesor');

        // Insertar alumno
        $consulta = "INSERT INTO profesores (nombre, apellidos, dni, materia, foto, usuario_id) 
                    VALUES (?, ?, ?, ?, ?, ?)";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("sssssi", $nombre, $apellidos, $dni, $materia, $foto, $usuario_id);
        $sentencia->execute();

        return [
            "http" => 200,
            "respuesta" => ["mensaje" => "Profesor creado", "foto" => $foto]
        ];

    } catch (mysqli_sql_exception $e) {
        return [
            "http" => 500,
            "respuesta" => ["error" => "Error en la base de datos: " . $e->getMessage()]
        ];
    }
}

function modificarProfesor($conexionBD, $id, $nombre, $apellidos, $dni, $materia, $foto)
{
    if (is_numeric($id) && trim($nombre) !== "" && trim($apellidos) !== "" && trim($dni) !== "" && trim($materia) !== "" && trim($foto) !== "") {

        $consulta = "UPDATE profesores SET 
            nombre = ?, 
            apellidos = ?, 
            dni = ?, 
            materia = ?, 
            foto = ? 
        WHERE id = ?";

        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("sssssi", $nombre, $apellidos, $dni, $materia, $foto, $id);
        $sentencia->execute();

        if ($sentencia->affected_rows === 0) {
            $salida["http"] = 400;
            $salida["respuesta"] = ["error" => "Profesor no modificado. Los datos son los mismos."];
        } else {
            $salida["http"] = 200;
            $salida["respuesta"] = ["mensaje" => "Modificación realizada"];
        }
        $sentencia->close();

    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }
    return $salida;
}

function borrarProfesor($conexionBD, $id)
{
    if (is_numeric($id)) {
        // Obtener usuario_id primero
        $consultaUsuario = "SELECT usuario_id FROM profesores WHERE id = ?";
        $stmtUsuario = $conexionBD->prepare($consultaUsuario);
        $stmtUsuario->bind_param("i", $id);
        $stmtUsuario->execute();
        $resultadoUsuario = $stmtUsuario->get_result();

        if ($resultadoUsuario->num_rows === 1) {
            $fila = $resultadoUsuario->fetch_assoc();
            $usuario_id = $fila['usuario_id'];

            // Borrar profesor
            $consultaProfesor = "DELETE FROM profesores WHERE id=?";
            $stmtProfesor = $conexionBD->prepare($consultaProfesor);
            $stmtProfesor->bind_param("i", $id);
            $stmtProfesor->execute();

            // Borrar usuario
            $consultaUsuarioDelete = "DELETE FROM usuarios WHERE id=?";
            $stmtUsuarioDelete = $conexionBD->prepare($consultaUsuarioDelete);
            $stmtUsuarioDelete->bind_param("i", $usuario_id);
            $stmtUsuarioDelete->execute();
        }

        // Manejar respuesta
        if ($stmtProfesor->affected_rows === 0) {
            $salida["http"] = 404;
            $salida["respuesta"] = ["error" => "Profesor no encontrado"];
        } else {
            $salida["http"] = 200;
            $salida["respuesta"] = ["mensaje" => "Profesor y usuario eliminados"];
        }

        $stmtUsuario->close();
        $stmtProfesor->close();
        if (isset($stmtUsuarioDelete))
            $stmtUsuarioDelete->close();

    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }
    return $salida;
}