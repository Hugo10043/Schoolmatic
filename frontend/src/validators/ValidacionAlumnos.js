"use strict";

const validarAlumno = (alumno, isEditing = false) => {
    const errores = {};

    const nombreStr = String(alumno.nombre || '');
    const apellidosStr = String(alumno.apellidos || '');
    const telefonoStr = String(alumno.telefono || '');
    const dniStr = String(alumno.dni || '');

    // Validar nombre
    if (!nombreStr.trim()) {
        errores.nombre = "El nombre es obligatorio";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombreStr)) {
        errores.nombre = "Solo puede contener letras y espacios";
    } else if (nombreStr.length < 2) {
        errores.nombre = "Debe tener al menos 2 caracteres";
    } else if (nombreStr.length > 50) {
        errores.nombre = "No puede exceder los 50 caracteres";
    }

    // Validar apellidos
    if (!apellidosStr.trim()) {
        errores.apellidos = "Los apellidos son obligatorios";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(apellidosStr)) {
        errores.apellidos = "Solo puede contener letras y espacios";
    } else if (apellidosStr.length < 2) {
        errores.apellidos = "Debe tener al menos 2 caracteres";
    } else if (apellidosStr.length > 100) {
        errores.apellidos = "No puede exceder los 100 caracteres";
    }

    // Validar teléfono
    if (!telefonoStr.trim()) {
        errores.telefono = "El teléfono es obligatorio";
    } else if (!/^[679]\d{8}$/.test(telefonoStr)) {
        errores.telefono = "Teléfono inválido (9 dígitos empezando por 6, 7 o 9)";
    }

    // Validar DNI
    if (!dniStr.trim()) {
        errores.dni = "El DNI es obligatorio";
    } else if (!validarFormatoDNI(dniStr)) {
        errores.dni = "Formato DNI inválido (8 números + letra)";
    }

    // Validar tipo de estudio
    if (!alumno.tipo) {
        errores.tipo = "Seleccione un tipo de estudio";
    }

    // Validar curso
    if (!alumno.curso) {
        errores.curso = "Seleccione un curso";
    } else if (alumno.tipo) {
        const cursosValidos = {
            Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
            ESO: ["1º", "2º", "3º", "4º"],
            Bachillerato: ["1º", "2º"]
        };
        if (cursosValidos[alumno.tipo] && !cursosValidos[alumno.tipo].includes(alumno.curso)) {
            errores.curso = `Curso no válido para ${alumno.tipo}`;
        }
    }

    // Validar clase
    if (!alumno.clase) {
        errores.clase = "Seleccione una clase";
    } else if (!["A", "B", "C", "D"].includes(alumno.clase)) {
        errores.clase = "Clase inválida (A, B, C o D)";
    }

    // Validar foto
    if (alumno.foto && alumno.foto.size > 0) {
        const tiposPermitidos = ["image/jpeg", "image/png"];
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (!tiposPermitidos.includes(alumno.foto.type)) {
            errores.foto = "Formato no válido (solo JPG/PNG)";
        } else if (alumno.foto.size > maxSize) {
            errores.foto = "La imagen supera los 5MB permitidos";
        }
    }

    // Validar Usuario (solo si es un nuevo alumno)
    if (!isEditing) {
        const usuarioStr = String(alumno.usuario || '');
        if (!usuarioStr){
            errores.usuario = "El usuario es obligatorio";
        } else if (usuarioStr.length < 4){
            errores.usuario = "Mínimo 4 caracteres";
        }
    }
    
    // Validar contraseña
    const passwordStr = String(alumno.password || '');
    if (!isEditing) {
        if (!passwordStr) {
            errores.password = "La contraseña es obligatoria";
        } else if (passwordStr.length < 6) {
            errores.password = "Mínimo 6 caracteres";
        }
    } else if (passwordStr && passwordStr.length > 0) {
        if (passwordStr.length < 6) {
            errores.password = "Si cambias la contraseña, debe tener mínimo 6 caracteres";
        }
    }

    return errores;
};

// Función para validar formato de DNI
const validarFormatoDNI = (dni) => {
    const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
    const regex = /^(\d{8})([A-Z])$/i;
    const match = String(dni || '').match(regex);

    if (!match) return false;

    const numero = match[1];
    const letra = match[2].toUpperCase();
    const letraCalculada = letras[numero % 23];

    return letra === letraCalculada;
};

export default validarAlumno;