"use strict";

export const validarProfesor = (profesor) => {
    const errores = {};

    // Validación de nombre
    if (!profesor.nombre.trim()) {
        errores.nombre = "El nombre es obligatorio";
    } else if (profesor.nombre.length < 2) {
        errores.nombre = "El nombre debe tener al menos 2 caracteres";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(profesor.nombre)) {
        errores.nombre = "El nombre solo puede contener letras y espacios";
    }

    // Validación de apellidos
    if (!profesor.apellidos.trim()) {
        errores.apellidos = "Los apellidos son obligatorios";
    } else if (profesor.apellidos.length < 2) {
        errores.apellidos = "Los apellidos deben tener al menos 2 caracteres";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(profesor.apellidos)) {
        errores.apellidos = "Los apellidos solo pueden contener letras y espacios";
    }

    // Validación de DNI
    if (!profesor.dni.trim()) {
        errores.dni = "El DNI es obligatorio";
    } else if (!validarFormatoDNI(profesor.dni)) {
        errores.dni = "DNI inválido (formato: 8 números + letra)";
    }

    // Validación de materia
    if (!profesor.materia.trim()) {
        errores.materia = "La materia es obligatoria";
    } else if (profesor.materia.length < 3) {
        errores.materia = "La materia debe tener al menos 3 caracteres";
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s0-9()-]+$/.test(profesor.materia)) {
        errores.materia = "La materia contiene caracteres inválidos";
    }

    // Validación de foto (si se seleccionó)
    if (profesor.foto) {
        const tiposPermitidos = ["image/jpeg", "image/png"];
        const maxSize = 5 * 1024 * 1024; // 5MB

        if (!tiposPermitidos.includes(profesor.foto.type)) {
            errores.foto = "Formato no válido (solo JPG/PNG)";
        } else if (profesor.foto.size > maxSize) {
            errores.foto = "La imagen supera los 5MB permitidos";
        }
    }

    // Validar Usuario
    if (!profesor.usuario) {
        errores.usuario = "El usuario es obligatorio";
    } else if (profesor.usuario.length < 4) {
        errores.usuario = "Mínimo 4 caracteres";
    }

    // Validar contraseña
    if (!profesor.password) {
        errores.password = "La contraseña es obligatoria";
    } else if (profesor.password.length < 6) {
        errores.password = "Mínimo 6 caracteres";
    }
    

    return errores;
};

// Función para validar formato de DNI
const validarFormatoDNI = (dni) => {
    const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
    const regex = /^(\d{8})([A-Z])$/i;
    const match = dni.match(regex);

    if (!match) return false;

    const numero = match[1];
    const letra = match[2].toUpperCase();
    const letraCalculada = letras[numero % 23];

    return letra === letraCalculada;
};

export default validarProfesor;