"use strict";

export const validarAsistenciaProfesor = (asistenciasPendientes) => {
    const errores = {};

    // Validar que al menos haya una asistencia registrada
    if (Object.keys(asistenciasPendientes).length === 0) {
        errores.general = "Debe registrar al menos una asistencia antes de guardar";
    }
    return errores;
};

export const validarJustificacionAlumno = (comentario) => {
    const errores = {};

    // Validar que el comentario no esté vacío
    if (!comentario.trim()) {
        errores.comentario = "La justificación es obligatoria";
    }
    // Validar longitud mínima
    else if (comentario.trim().length < 10) {
        errores.comentario = "La justificación debe tener al menos 10 caracteres";
    }
    // Validar longitud máxima
    else if (comentario.trim().length > 500) {
        errores.comentario = "La justificación no puede exceder los 500 caracteres";
    }

    return errores;
};

export const validarAsignacionAdmin = (filtros) => {
    const errores = {};

    // Validar selección de profesor
    if (!filtros.id_profesor) {
        errores.id_profesor = "Seleccione un profesor";
    }

    // Validar selección de nivel educativo
    if (!filtros.tipo) {
        errores.tipo = "Seleccione un nivel educativo";
    }

    // Validar selección de curso
    if (!filtros.curso) {
        errores.curso = "Seleccione un curso";
    }

    // Validar selección de clase
    if (!filtros.clase) {
        errores.clase = "Seleccione una clase";
    }

    return errores;
};