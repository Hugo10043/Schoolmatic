<?php
////////////////////// AUTENTICACIÓN //////////////////////
const CLAVE_SECRETA = 'clave_escuela.001';

function generarJWT($datosUsuario)
{
    $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64_encode(json_encode([
        'sub' => $datosUsuario['id'],
        'usuario' => $datosUsuario['usuario'],
        'rol' => $datosUsuario['rol'],
        'iat' => time(),
        'exp' => time() + (60 * 60) // Termina en 1 hora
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

function autenticarUsuario($conexion, $datos)
{
    if (empty($datos['usuario']) || empty($datos['password'])) {
        return [
            'http' => 400,
            'respuesta' => ["error" => "Credenciales incompletas"]
        ];
    }

    $usuarioValido = validarCredenciales($conexion, $datos['usuario'], $datos['password']);

    if (!$usuarioValido) {
        return [
            'http' => 401,
            'respuesta' => ["error" => "Credenciales inválidas"]
        ];
    }

    $token = generarJWT($usuarioValido);

    return [
        'http' => 200,
        'respuesta' => [
            'token' => $token,
            'usuario' => $usuarioValido['usuario'],
            'rol' => $usuarioValido['rol']
        ]
    ];
}


////////////////////// CORS //////////////////////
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

configurarCORS();


////////////////////// PAGINACIÓN //////////////////////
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

function actualizarPasswordUsuario($conexion, $usuario_id, $nuevaPassword)
{
    $nuevaPasswordHash = password_hash($nuevaPassword, PASSWORD_DEFAULT);
    $stmt = $conexion->prepare("UPDATE usuarios SET password_hash = ? WHERE id = ?");
    $stmt->bind_param("si", $nuevaPasswordHash, $usuario_id);
    return $stmt->execute();
}


////////////////////// ALUMNOS //////////////////////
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

function crearAlumno($conexionBD, $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto, $usuario, $password)
{
    if (
        empty(trim($nombre)) ||
        empty(trim($apellidos)) ||
        empty(trim($telefono)) ||
        empty(trim($dni)) ||
        empty(trim($curso)) ||
        empty(trim($tipo)) ||
        empty(trim($clase)) ||
        empty(trim($usuario)) ||
        empty(trim($password))
    ) {
        return [
            "http" => 400,
            "respuesta" => ["error" => "Campos obligatorios incompletos"]
        ];
    }

    try {

        $usuario_id = crearUsuario($conexionBD, $usuario, $password, 'alumno');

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

        $consultaUsuario = "SELECT usuario_id FROM alumnos WHERE id = ?";
        $stmtUsuario = $conexionBD->prepare($consultaUsuario);
        $stmtUsuario->bind_param("i", $id);
        $stmtUsuario->execute();
        $resultadoUsuario = $stmtUsuario->get_result();

        if ($resultadoUsuario->num_rows === 1) {
            $fila = $resultadoUsuario->fetch_assoc();
            $usuario_id = $fila['usuario_id'];

            $consultaAlumno = "DELETE FROM alumnos WHERE id=?";
            $stmtAlumno = $conexionBD->prepare($consultaAlumno);
            $stmtAlumno->bind_param("i", $id);
            $stmtAlumno->execute();

            $consultaUsuarioDelete = "DELETE FROM usuarios WHERE id=?";
            $stmtUsuarioDelete = $conexionBD->prepare($consultaUsuarioDelete);
            $stmtUsuarioDelete->bind_param("i", $usuario_id);
            $stmtUsuarioDelete->execute();
        }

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

function obtenerUsuarioIdDeAlumno($conexion, $alumno_id)
{
    $stmt = $conexion->prepare("SELECT usuario_id FROM alumnos WHERE id = ?");
    $stmt->bind_param("i", $alumno_id);
    $stmt->execute();
    $resultado = $stmt->get_result();
    if ($fila = $resultado->fetch_assoc()) {
        return $fila['usuario_id'];
    }
    return null;
}

function actualizarDatosAlumnoBasico($conexion, $usuario_id, $nombre, $apellidos, $telefono, $foto)
{
    $stmt = $conexion->prepare("UPDATE alumnos SET nombre = ?, apellidos = ?, telefono = ?, foto = ? WHERE usuario_id = ?");
    $stmt->bind_param("ssssi", $nombre, $apellidos, $telefono, $foto, $usuario_id);
    return $stmt->execute();
}

function obtenerFotoActualAlumnoPorUsuarioId($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("SELECT foto FROM alumnos WHERE usuario_id = ?");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    $resultado = $stmt->get_result();
    if ($fila = $resultado->fetch_assoc()) {
        return $fila['foto'];
    }
    return 'default.png';
}

function procesarImagenAlumno($archivo)
{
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

        return $nombreArchivo;
    }
    return null;
}

function actualizarAlumnoAdmin($conexion, $id, $datos, $archivo)
{

    $nombreArchivo = obtenerFotoActualAlumno($conexion, $id);
    if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
        $extension = pathinfo($archivo['name'], PATHINFO_EXTENSION);
        $extensionesPermitidas = ['jpg', 'jpeg', 'png'];

        if (!in_array(strtolower($extension), $extensionesPermitidas)) {
            return ["http" => 400, "respuesta" => ["error" => "Formato de imagen no válido"]];
        }

        if ($archivo['size'] > 2 * 1024 * 1024) {
            return ["http" => 400, "respuesta" => ["error" => "La imagen es demasiado grande (máx 2MB)"]];
        }

        $nombreArchivo = uniqid('alumno_') . '.' . $extension;
        $rutaDestino = "../uploads/" . $nombreArchivo;

        if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
            return ["http" => 500, "respuesta" => ["error" => "Error al subir la imagen"]];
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

    if (isset($datos["password"]) && !empty(trim($datos["password"]))) {
        $usuario_id = obtenerUsuarioIdDeAlumno($conexion, $id);
        if ($usuario_id) {
            actualizarPasswordUsuario($conexion, $usuario_id, $datos["password"]);
        }
    }

    return $resultado;
}

function crearNuevoAlumno($conexion, $datos, $archivo)
{
    $camposRequeridos = [
        'nombre',
        'apellidos',
        'telefono',
        'dni',
        'curso',
        'tipo',
        'clase',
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
        $nombreArchivo = uniqid('alumno_') . '.' . $extension;
        $rutaDestino = "../uploads/" . $nombreArchivo;
        if (!move_uploaded_file($archivo['tmp_name'], $rutaDestino)) {
            throw new Exception("Error al subir la imagen");
        }
    }

    return crearAlumno(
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
}

function actualizarAlumnoPropio($conexion, $usuario_id, $datos, $archivo)
{
    $camposRequeridos = ['nombre', 'apellidos', 'telefono'];
    foreach ($camposRequeridos as $campo) {
        if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
            throw new Exception("Falta el campo: $campo");
        }
    }

    $nombreArchivo = obtenerFotoActualAlumnoPorUsuarioId($conexion, $usuario_id);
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

    if (
        !actualizarDatosAlumnoBasico(
            $conexion,
            $usuario_id,
            $datos['nombre'],
            $datos['apellidos'],
            $datos['telefono'],
            $nombreArchivo
        )
    ) {
        throw new Exception("Error al actualizar los datos");
    }

    if (isset($datos["password"]) && !empty(trim($datos["password"]))) {
        actualizarPasswordUsuario($conexion, $usuario_id, $datos["password"]);
    }

    return ["mensaje" => "Datos actualizados correctamente"];
}

function obtenerIdAlumnoPorUsuarioId($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("SELECT id FROM alumnos WHERE usuario_id = ?");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->num_rows > 0 ? $result->fetch_assoc() : null;
}


////////////////////// PROFESORES //////////////////////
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

function crearProfesor($conexionBD, $nombre, $apellidos, $dni, $materia, $foto, $usuario, $password)
{
    if (
        empty(trim($nombre)) ||
        empty(trim($apellidos)) ||
        empty(trim($dni)) ||
        empty(trim($materia)) ||
        empty(trim($usuario)) ||
        empty(trim($password))
    ) {
        return [
            "http" => 400,
            "respuesta" => ["error" => "Campos obligatorios incompletos"]
        ];
    }

    try {

        $usuario_id = crearUsuario($conexionBD, $usuario, $password, 'profesor');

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

        $salida["http"] = 200;
        $salida["respuesta"] = ["mensaje" => "Modificación realizada"];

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

        $consultaUsuario = "SELECT usuario_id FROM profesores WHERE id = ?";
        $stmtUsuario = $conexionBD->prepare($consultaUsuario);
        $stmtUsuario->bind_param("i", $id);
        $stmtUsuario->execute();
        $resultadoUsuario = $stmtUsuario->get_result();

        if ($resultadoUsuario->num_rows === 1) {
            $fila = $resultadoUsuario->fetch_assoc();
            $usuario_id = $fila['usuario_id'];

            $consultaProfesor = "DELETE FROM profesores WHERE id=?";
            $stmtProfesor = $conexionBD->prepare($consultaProfesor);
            $stmtProfesor->bind_param("i", $id);
            $stmtProfesor->execute();

            $consultaUsuarioDelete = "DELETE FROM usuarios WHERE id=?";
            $stmtUsuarioDelete = $conexionBD->prepare($consultaUsuarioDelete);
            $stmtUsuarioDelete->bind_param("i", $usuario_id);
            $stmtUsuarioDelete->execute();
        }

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

function obtenerIdProfesorPorUsuarioId($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("SELECT id FROM profesores WHERE usuario_id = ?");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    $resultado = $stmt->get_result();
    if ($fila = $resultado->fetch_assoc()) {
        return $fila['id'];
    }
    return null;
}

function obtenerUsuarioIdDeProfesor($conexion, $id_profesor)
{
    $stmt = $conexion->prepare("SELECT usuario_id FROM profesores WHERE id = ?");
    $stmt->bind_param("i", $id_profesor);
    $stmt->execute();
    $resultado = $stmt->get_result();
    if ($fila = $resultado->fetch_assoc()) {
        return $fila['usuario_id'];
    }
    return null;
}

function procesarImagenProfesor($archivo)
{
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

        return $nombreArchivo;
    }
    return null;
}

function actualizarProfesorAdmin($conexion, $id, $datos, $archivo)
{
    $nombreArchivo = obtenerFotoActualProfesor($conexion, $id);

    try {
        if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
            $nuevaImagen = procesarImagenProfesor($archivo);
            if ($nuevaImagen) {
                $nombreArchivo = $nuevaImagen;
            }
        }

        $resultado = modificarProfesor(
            $conexion,
            $id,
            $datos['nombre'],
            $datos['apellidos'],
            $datos['dni'],
            $datos['materia'],
            $nombreArchivo
        );

        if (isset($datos["password"]) && !empty(trim($datos["password"]))) {
            $usuario_id = obtenerUsuarioIdDeProfesor($conexion, $id);
            if ($usuario_id) {
                actualizarPasswordUsuario($conexion, $usuario_id, $datos["password"]);
            }
        }

        return $resultado;

    } catch (Exception $e) {
        return [
            "http" => 400,
            "respuesta" => ["error" => $e->getMessage()]
        ];
    }
}

function crearNuevoProfesor($conexion, $datos, $archivo)
{
    $camposRequeridos = ['nombre', 'apellidos', 'dni', 'materia', 'usuario', 'password'];
    foreach ($camposRequeridos as $campo) {
        if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
            throw new Exception("Falta el campo: $campo");
        }
    }

    $nombreArchivo = 'default.png';
    if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
        $nuevaImagen = procesarImagenProfesor($archivo);
        if ($nuevaImagen) {
            $nombreArchivo = $nuevaImagen;
        }
    }

    return crearProfesor(
        $conexion,
        $datos['nombre'],
        $datos['apellidos'],
        $datos['dni'],
        $datos['materia'],
        $nombreArchivo,
        $datos['usuario'],
        $datos['password']
    );
}

function actualizarProfesorPropio($conexion, $usuario_id, $datos, $archivo)
{
    $camposRequeridos = ['nombre', 'apellidos', 'materia'];
    foreach ($camposRequeridos as $campo) {
        if (!isset($datos[$campo]) || trim($datos[$campo]) === '') {
            throw new Exception("Falta el campo: $campo");
        }
    }

    $id_profesor = obtenerIdProfesorPorUsuarioId($conexion, $usuario_id);
    if (!$id_profesor) {
        throw new Exception("Profesor no encontrado");
    }

    $nombreArchivo = obtenerFotoActualProfesor($conexion, $id_profesor);
    if ($archivo && $archivo['error'] === UPLOAD_ERR_OK) {
        $nuevaImagen = procesarImagenProfesor($archivo);
        if ($nuevaImagen) {
            $nombreArchivo = $nuevaImagen;
        }
    }

    $stmt = $conexion->prepare("UPDATE profesores SET nombre = ?, apellidos = ?, materia = ?, foto = ? WHERE id = ?");
    $stmt->bind_param("ssssi", $datos['nombre'], $datos['apellidos'], $datos['materia'], $nombreArchivo, $id_profesor);

    if (!$stmt->execute()) {
        throw new Exception("Error al actualizar los datos");
    }

    if (isset($datos["password"]) && !empty(trim($datos["password"]))) {
        actualizarPasswordUsuario($conexion, $usuario_id, $datos["password"]);
    }

    return ["mensaje" => "Datos actualizados correctamente"];
}

function obtenerProfesores($conexion)
{
    $stmt = $conexion->prepare("SELECT id, nombre, apellidos FROM profesores");
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function obtenerClasesDeProfesor($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("
        SELECT pc.tipo_curso, pc.curso, pc.clase 
        FROM profesor_clases pc
        INNER JOIN profesores p ON pc.id_profesor = p.id
        WHERE p.usuario_id = ?
    ");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function obtenerMateriaProfesor($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("SELECT materia FROM profesores WHERE usuario_id = ?");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    return $stmt->get_result()->fetch_assoc()['materia'];
}

function obtenerIdProfesor($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("SELECT id FROM profesores WHERE usuario_id = ?");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->num_rows > 0 ? $result->fetch_assoc()['id'] : null;
}


////////////////////// ASISTENCIAS //////////////////////
function obtenerAlumnosPorClaseYFecha($conexion, $tipo, $curso, $clase, $fecha)
{
    $stmt = $conexion->prepare("
        SELECT 
            a.id, 
            a.nombre, 
            a.apellidos, 
            a.dni, 
            a.foto,
            asis.estado AS estado_existente,
            asis.comentario
        FROM alumnos a
        LEFT JOIN asistencias asis 
            ON a.id = asis.id_alumno 
            AND asis.fecha = ?
        WHERE a.tipo = ? 
        AND a.curso = ? 
        AND a.clase = ?
    ");
    $stmt->bind_param("ssss", $fecha, $tipo, $curso, $clase);
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function obtenerAsistenciasDeAlumno($conexion, $usuario_id)
{
    $stmt = $conexion->prepare("
        SELECT a.id, a.fecha, a.estado, a.comentario
        FROM asistencias a
        INNER JOIN alumnos al ON a.id_alumno = al.id
        WHERE al.usuario_id = ?
        ORDER BY a.fecha DESC
    ");
    $stmt->bind_param("i", $usuario_id);
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function guardarAsistencia($conexion, $alumno_id, $fecha, $estado, $id_profesor)
{
    static $hasProfesorColumn = null;
    if ($hasProfesorColumn === null) {
        $columnCheck = $conexion->query("SHOW COLUMNS FROM asistencias LIKE 'id_profesor'");
        if (!$columnCheck) {
            throw new Exception("Error SQL al comprobar columnas de asistencias: " . $conexion->error);
        }
        $hasProfesorColumn = $columnCheck->num_rows > 0;
    }

    $stmtCheck = $conexion->prepare("SELECT id FROM asistencias WHERE id_alumno = ? AND fecha = ?");
    if (!$stmtCheck) {
        throw new Exception("Error SQL al comprobar asistencia: " . $conexion->error);
    }
    $stmtCheck->bind_param("is", $alumno_id, $fecha);
    $stmtCheck->execute();
    $existing = $stmtCheck->get_result()->fetch_assoc();
    $stateCandidates = array_values(array_unique([
        $estado,
        strtolower($estado),
        ucfirst(strtolower($estado)),
    ]));

    if ($existing) {
        if ($hasProfesorColumn) {
            foreach ($stateCandidates as $estadoTry) {
                $stmt = $conexion->prepare("UPDATE asistencias SET estado = ?, id_profesor = ?, comentario = '' WHERE id = ?");
                if (!$stmt) {
                    throw new Exception("Error SQL al preparar update de asistencia: " . $conexion->error);
                }
                $stmt->bind_param("sii", $estadoTry, $id_profesor, $existing['id']);
                if ($stmt->execute()) {
                    return true;
                }
            }
            return false;
        } else {
            foreach ($stateCandidates as $estadoTry) {
                $stmt = $conexion->prepare("UPDATE asistencias SET estado = ?, comentario = '' WHERE id = ?");
                if (!$stmt) {
                    throw new Exception("Error SQL al preparar update de asistencia: " . $conexion->error);
                }
                $stmt->bind_param("si", $estadoTry, $existing['id']);
                if ($stmt->execute()) {
                    return true;
                }
            }
            return false;
        }
    } else {
        if ($hasProfesorColumn) {
            foreach ($stateCandidates as $estadoTry) {
                $stmt = $conexion->prepare("INSERT INTO asistencias (id_alumno, id_profesor, fecha, estado, comentario) VALUES (?, ?, ?, ?, '')");
                if (!$stmt) {
                    throw new Exception("Error SQL al preparar insert de asistencia: " . $conexion->error);
                }
                $stmt->bind_param("iiss", $alumno_id, $id_profesor, $fecha, $estadoTry);
                if ($stmt->execute()) {
                    return true;
                }
            }
            return false;
        } else {
            foreach ($stateCandidates as $estadoTry) {
                $stmt = $conexion->prepare("INSERT INTO asistencias (id_alumno, fecha, estado, comentario) VALUES (?, ?, ?, '')");
                if (!$stmt) {
                    throw new Exception("Error SQL al preparar insert de asistencia: " . $conexion->error);
                }
                $stmt->bind_param("iss", $alumno_id, $fecha, $estadoTry);
                if ($stmt->execute()) {
                    return true;
                }
            }
            return false;
        }
    }
}

function asignarClaseAProfesor($conexion, $id_profesor, $tipo_curso, $curso, $clase)
{
    $stmtProfesor = $conexion->prepare("SELECT id FROM profesores WHERE id = ?");
    if (!$stmtProfesor) {
        return [
            "ok" => false,
            "error" => "Error al preparar validacion de profesor",
            "db_error" => $conexion->error,
            "db_errno" => $conexion->errno,
        ];
    }

    $stmtProfesor->bind_param("i", $id_profesor);
    $stmtProfesor->execute();
    $profesor = $stmtProfesor->get_result()->fetch_assoc();
    $stmtProfesor->close();

    if (!$profesor) {
        return [
            "ok" => false,
            "error" => "El profesor indicado no existe",
            "db_error" => null,
            "db_errno" => null,
        ];
    }

    $stmt = $conexion->prepare("INSERT INTO profesor_clases (id_profesor, tipo_curso, curso, clase) VALUES (?, ?, ?, ?)");
    if (!$stmt) {
        return [
            "ok" => false,
            "error" => "Error al preparar insercion de clase",
            "db_error" => $conexion->error,
            "db_errno" => $conexion->errno,
        ];
    }

    $stmt->bind_param("isss", $id_profesor, $tipo_curso, $curso, $clase);
    $ok = $stmt->execute();
    $affectedRows = $stmt->affected_rows;
    $resultado = [
        "ok" => $ok,
        "error" => $ok ? null : "Error al insertar en profesor_clases",
        "db_error" => $ok ? null : $stmt->error,
        "db_errno" => $ok ? null : $stmt->errno,
        "affected_rows" => $affectedRows,
    ];
    $stmt->close();

    if ($ok) {
        $stmtVerificacion = $conexion->prepare("
            SELECT COUNT(*) AS total
            FROM profesor_clases
            WHERE id_profesor = ? AND tipo_curso = ? AND curso = ? AND clase = ?
        ");

        if ($stmtVerificacion) {
            $stmtVerificacion->bind_param("isss", $id_profesor, $tipo_curso, $curso, $clase);
            $stmtVerificacion->execute();
            $verificacion = $stmtVerificacion->get_result()->fetch_assoc();
            $resultado["verification_count"] = isset($verificacion["total"]) ? (int)$verificacion["total"] : 0;
            $stmtVerificacion->close();
        }

        $dbActual = $conexion->query("SELECT DATABASE() AS db_actual");
        if ($dbActual) {
            $filaDb = $dbActual->fetch_assoc();
            $resultado["db_actual"] = $filaDb["db_actual"] ?? null;
            $dbActual->free();
        }
    }

    return $resultado;
}

function justificarFalta($conexion, $id_asistencia, $id_alumno, $comentario)
{
    $stmt = $conexion->prepare("
        UPDATE asistencias 
        SET estado = 'justificada', comentario = ?
        WHERE id = ? AND id_alumno = ?
    ");
    $stmt->bind_param("sii", $comentario, $id_asistencia, $id_alumno);
    return $stmt->execute();
}


////////////////////// NOTAS //////////////////////
function obtenerAlumnosConNotas($conexion, $tipo, $curso, $clase, $trimestre, $id_profesor, $materia)
{
    $stmt = $conexion->prepare("
        SELECT a.id, a.nombre, a.apellidos, a.foto, n.nota 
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
        $trimestre,
        $id_profesor,
        $materia,
        $tipo,
        $curso,
        $clase
    );
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function obtenerNotasDeAlumno($conexion, $id_alumno)
{
    $stmt = $conexion->prepare("
        SELECT n.trimestre, n.materia, n.nota, p.nombre AS profesor_nombre, p.apellidos AS profesor_apellidos 
        FROM notas n
        INNER JOIN profesores p ON n.id_profesor = p.id
        WHERE n.id_alumno = ?
        ORDER BY n.materia, n.trimestre
    ");
    $stmt->bind_param("i", $id_alumno);
    $stmt->execute();
    return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
}

function obtenerInfoAlumno($conexion, $id_alumno)
{
    $stmt = $conexion->prepare("
        SELECT nombre, apellidos, curso, tipo, clase 
        FROM alumnos 
        WHERE id = ?
    ");
    $stmt->bind_param("i", $id_alumno);
    $stmt->execute();
    return $stmt->get_result()->fetch_assoc();
}

function obtenerResumenMedias($conexion, $trimestre = null)
{
    $query = "
        SELECT 
            a.tipo, 
            a.curso, 
            a.clase,
            n.materia,
            AVG(n.nota) as media
        FROM notas n
        INNER JOIN alumnos a ON n.id_alumno = a.id
    ";

    $params = [];
    $tipos = "";

    if ($trimestre) {
        $query .= " WHERE n.trimestre = ?";
        $params[] = $trimestre;
        $tipos .= "s";
    }

    $query .= " GROUP BY a.tipo, a.curso, a.clase, n.materia";

    $stmt = $conexion->prepare($query);

    if (!empty($params)) {
        $stmt->bind_param($tipos, ...$params);
    }

    $stmt->execute();
    $medias = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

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

    return array_values($resumen);
}

function guardarNotas($conexion, $id_profesor, $materia, $trimestre, $notas)
{
    $stmt = $conexion->prepare("
        INSERT INTO notas 
        (id_alumno, id_profesor, trimestre, materia, nota, fecha_registro)
        VALUES (?, ?, ?, ?, ?, CURDATE())
        ON DUPLICATE KEY UPDATE
        nota = VALUES(nota)
    ");

    $conexion->begin_transaction();

    try {
        foreach ($notas as $nota) {
            if ($nota['nota'] === null || $nota['nota'] === "")
                continue;

            $stmt->bind_param(
                "iissd",
                $nota['id_alumno'],
                $id_profesor,
                $trimestre,
                $materia,
                $nota['nota']
            );

            if (!$stmt->execute()) {
                throw new Exception("Error al guardar nota: " . $stmt->error);
            }
        }

        $conexion->commit();
        return true;
    } catch (Exception $e) {
        $conexion->rollback();
        throw $e;
    }
}
