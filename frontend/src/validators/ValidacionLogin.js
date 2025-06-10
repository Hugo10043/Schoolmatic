"use strict";

export const validarLogin = (credenciales) => {
    const errores = {};

    // Validación de usuario
    if (!credenciales.usuario.trim()) {
        errores.usuario = "El usuario es obligatorio";
    } else if (credenciales.usuario.length < 4) {
        errores.usuario = "El usuario debe tener al menos 4 caracteres";
    } else if (!/^[a-zA-Z0-9_]+$/.test(credenciales.usuario)) {
        errores.usuario = "Solo puede contener letras, números y guiones bajos";
    }

    // Validación de contraseña
    if (!credenciales.password) {
        errores.password = "La contraseña es obligatoria";
    } else if (credenciales.password.length < 3) {
        errores.password = "La contraseña debe tener al menos 3 caracteres";
    }

    return errores;
};

export default validarLogin;