import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaEye, FaEyeSlash, FaSchool } from "react-icons/fa";
import validarLogin from '../validators/ValidacionLogin';

const Login = ({ onLogin }) => {

    const [credenciales, setCredenciales] = useState({
        usuario: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [errores, setErrores] = useState({});
    const navigate = useNavigate();

    const handleSubmit = async (e) => {

        e.preventDefault();

        const nuevosErrores = validarLogin(credenciales);
        setErrores(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            return;
        }

        try {
            const res = await fetch("http://localhost/Schoolmatic/backend/api/apiAuth.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(credenciales)
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Error de autenticación");
            }

            const data = await res.json();

            // Guardar token y datos en localStorage
            localStorage.setItem("token", data.token);
            localStorage.setItem("usuario", data.usuario);
            localStorage.setItem("rol", data.rol);

            onLogin();  // Actualizar estado de autenticación
            navigate("/inicio", { replace: true });  // Forzar redirección

        } catch (err) {
            setErrores({ general: err.message });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 to-purple-50">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Encabezado con gradiente */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white bg-opacity-20 mb-4">
                            <FaSchool className="text-white text-2xl" />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">SchoolMatic</h1>
                        <p className="text-indigo-200">Plataforma educativa integral</p>
                    </div>

                    <div className="p-8">
                        <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">
                            Inicia sesión en tu cuenta
                        </h2>

                        {/* Mensaje de error general */}
                        {errores.general && (
                            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
                                {errores.general}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Campo de usuario */}
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-2">
                                    Usuario
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FaUser className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        value={credenciales.usuario}
                                        onChange={(e) =>
                                            setCredenciales({ ...credenciales, usuario: e.target.value })
                                        }
                                        className={`w-full pl-10 pr-3 py-3 rounded-lg border ${errores.usuario ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition duration-200`}
                                        placeholder="Tu nombre de usuario"
                                    />
                                </div>
                                {/* Mensaje de error con altura fija */}
                                <div className="h-6 mt-1">
                                    {errores.usuario && (
                                        <p className="text-sm text-red-600">{errores.usuario}</p>
                                    )}
                                </div>
                            </div>

                            {/* Campo de contraseña */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-gray-700 text-sm font-medium">
                                        Contraseña
                                    </label>
                                    <a href="#" className="text-sm text-indigo-600 hover:text-indigo-800">
                                        ¿Olvidaste tu contraseña?
                                    </a>
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FaLock className="text-gray-400" />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={credenciales.password}
                                        onChange={(e) =>
                                            setCredenciales({ ...credenciales, password: e.target.value })
                                        }
                                        className={`w-full pl-10 pr-10 py-3 rounded-lg border ${errores.password ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition duration-200`}
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                                {/* Mensaje de error con altura fija */}
                                <div className="h-6 mt-1">
                                    {errores.password && (
                                        <p className="text-sm text-red-600">{errores.password}</p>
                                    )}
                                </div>
                            </div>

                            {/* Botón de inicio de sesión */}
                            <button
                                type="submit"
                                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                Iniciar Sesión
                            </button>
                        </form>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 text-center text-gray-500 text-sm">
                    <p>© {new Date().getFullYear()} SchoolMatic. Todos los derechos reservados.</p>
                    <div className="mt-2 flex justify-center space-x-4">
                        <a href="#" className="hover:text-indigo-600">Términos</a>
                        <a href="#" className="hover:text-indigo-600">Privacidad</a>
                        <a href="#" className="hover:text-indigo-600">Soporte</a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;