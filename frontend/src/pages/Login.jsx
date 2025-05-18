import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = ({ onLogin }) => {
    const [credenciales, setCredenciales] = useState({
        usuario: "",
        password: ""
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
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
            alert(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full">
                <h2 className="text-3xl font-bold text-green-800 text-center mb-8">
                    Iniciar Sesión
                </h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-green-700 text-sm font-semibold mb-2">
                            Usuario
                        </label>
                        <input
                            type="text"
                            value={credenciales.usuario}
                            onChange={(e) =>
                                setCredenciales({ ...credenciales, usuario: e.target.value })
                            }
                            className="w-full p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-green-700 text-sm font-semibold mb-2">
                            Contraseña
                        </label>
                        <input
                            type="password"
                            value={credenciales.password}
                            onChange={(e) =>
                                setCredenciales({ ...credenciales, password: e.target.value })
                            }
                            className="w-full p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition duration-300"
                    >
                        Ingresar
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;