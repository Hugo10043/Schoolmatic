"use strict";

export const validarProfesor = (profesor, isEditing = false) => {
    const errores = {};

    // Validación de nombre
    const nombreStr = String(profesor.nombre || '');
    if (!nombreStr.trim()) {
        errores.nombre = "El nombre es obligatorio";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombreStr)) {
        errores.nombre = "Solo puede contener letras y espacios";
    } else if (nombreStr.length < 2) {
        errores.nombre = "Debe tener al menos 2 caracteres";
    }

    // Validación de apellidos
    const apellidosStr = String(profesor.apellidos || '');
    if (!apellidosStr.trim()) {
        errores.apellidos = "Los apellidos son obligatorios";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(apellidosStr)) {
        errores.apellidos = "Solo puede contener letras y espacios";
    } else if (apellidosStr.length < 2) {
        errores.apellidos = "Debe tener al menos 2 caracteres";
    }

    // Validación de DNI
    const dniStr = String(profesor.dni || '');
    if (!dniStr.trim()) {
        errores.dni = "El DNI es obligatorio";
    } else if (!validarFormatoDNI(dniStr)) {
        errores.dni = "Formato DNI inválido (8 números + letra)";
    }

    // Validación de materia
    const materiaStr = String(profesor.materia || '');
    if (!materiaStr.trim()) {
        errores.materia = "La materia es obligatoria";
    } else if (materiaStr.length < 3) {
        errores.materia = "Debe tener al menos 3 caracteres";
    }

    // Validación de foto
    if (profesor.foto && profesor.foto.size > 0) {
        const tiposPermitidos = ["image/jpeg", "image/png"];
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (!tiposPermitidos.includes(profesor.foto.type)) {
            errores.foto = "Formato no válido (solo JPG/PNG)";
        } else if (profesor.foto.size > maxSize) {
            errores.foto = "La imagen supera los 5MB permitidos";
        }
    }

    // Validar Usuario solo para nuevos profesores
    if (!isEditing) {
        const usuarioStr = String(profesor.usuario || '');
        if (!usuarioStr) {
            errores.usuario = "El usuario es obligatorio";
        } else if (usuarioStr.length < 4) {
            errores.usuario = "Mínimo 4 caracteres";
        }
    }

    // Validar contraseña
    const passwordStr = String(profesor.password || '');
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

export default validarProfesor;