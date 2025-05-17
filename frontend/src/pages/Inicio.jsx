import { useNavigate } from "react-router-dom";

const Inicio = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        localStorage.removeItem("rol");
        navigate("/login");
    };

    return (
        <div className="text-center">
            <h2 className="text-4xl font-bold mb-4">Bienvenido al Sistema</h2>
            <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
            >
                Cerrar Sesión
            </button>
        </div>
    );
};

export default Inicio;