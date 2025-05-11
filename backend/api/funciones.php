<?php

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

    if (trim($nombre) != "" && trim($apellidos) != "" && ctype_digit($telefono) && trim($dni) != "" && trim($curso) != "" && trim($tipo) != "" && trim($clase) != "" && trim($foto) != "") {


        $consulta = "INSERT INTO alumnos (nombre, apellidos, telefono, dni, curso, tipo, clase, foto) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("ssisssss", $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto);
        $sentencia->execute();

        $salida["http"] = 200;
        $salida["respuesta"] = ["id_insertado" => "Alumno insertado correctamente"];
        $sentencia->close();

    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }

    return $salida;

}


function modificarAlumno($conexionBD, $id, $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto)
{

    if (is_integer($id) && trim($nombre) != "" && trim($apellidos) != "" && is_integer($telefono) && trim($dni) != "" && trim($curso) != "" && trim($tipo) != "" && trim($clase) != "" && trim($foto) != "") {



        $consulta = "UPDATE alumnos SET nombre=?, apellidos=?, telefono=?, dni=?, curso=?, tipo=?, clase=?, foto=? WHERE id=?";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("ssisssssi", $nombre, $apellidos, $telefono, $dni, $curso, $tipo, $clase, $foto, $id);
        $sentencia->execute();

        if ($sentencia->affected_rows === 0) {
            $salida["http"] = 400;
            $salida["respuesta"] = ["error" => "Alumno no modificado. Los datos son los mismos."];
        } else {
            $salida["http"] = 200;
            $salida["respuesta"] = ["mensaje" => "Modificacion realizada"];
            $sentencia->close();
        }

    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }

    return $salida;

}

function borrarAlumno($conexionBD, $id)
{

    if (is_numeric($id)) {

        $consulta = "DELETE FROM alumnos WHERE id=?";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("i", $id);
        $sentencia->execute();

        $salida["http"] = 200;
        $salida["respuesta"] = ["mensaje" => "Borrado realizado"];


        if ($sentencia->affected_rows === 0) {
            $salida["http"] = 404;
            $salida["respuesta"] = ["error" => "Alumno no encontrado"];
        }

        $sentencia->close();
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
    if (trim($nombre) !== "" && trim($apellidos) !== "" && trim($dni) !== "" && trim($materia) !== "" && trim($foto) !== "") {
        $consulta = "INSERT INTO profesores (nombre, apellidos, dni, materia, foto) VALUES (?, ?, ?, ?, ?)";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("sssss", $nombre, $apellidos, $dni, $materia, $foto);
        $sentencia->execute();

        $salida["http"] = 200;
        $salida["respuesta"] = ["mensaje" => "Profesor insertado correctamente"];
        $sentencia->close();
    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }

    return $salida;
}

function modificarProfesor($conexionBD, $id, $nombre, $apellidos, $dni, $materia, $foto)
{
    if (is_numeric($id) && trim($nombre) !== "" && trim($apellidos) !== "" && trim($dni) !== "" && trim($materia) !== "" && trim($foto) !== "") {
        $consulta = "UPDATE profesores SET nombre=?, apellidos=?, dni=?, materia=?, foto=? WHERE id=?";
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
        $consulta = "DELETE FROM profesores WHERE id=?";
        $sentencia = $conexionBD->prepare($consulta);
        $sentencia->bind_param("i", $id);
        $sentencia->execute();

        if ($sentencia->affected_rows === 0) {
            $salida["http"] = 404;
            $salida["respuesta"] = ["error" => "Profesor no encontrado"];
        } else {
            $salida["http"] = 200;
            $salida["respuesta"] = ["mensaje" => "Borrado realizado"];
        }

        $sentencia->close();
    } else {
        $salida["http"] = 400;
        $salida["respuesta"] = ["error" => "Error en los datos"];
    }

    return $salida;
}