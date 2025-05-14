import { useEffect, useState } from "react";

function Profesores() {
    const [profesoresFiltrados, setProfesoresFiltrados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [paginacion, setPaginacion] = useState({});

    const [nuevoProfesor, setNuevoProfesor] = useState({
        nombre: "",
        apellidos: "",
        dni: "",
        materia: "",
        foto: "mifoto.png",
    });

    const [filtros, setFiltros] = useState({
        nombre: "",
        apellidos: "",
        materia: "",
    });

    const [paginaActual, setPaginaActual] = useState(1);
    const profesoresPorPagina = 6;

    useEffect(() => {
        const fetchProfesores = async () => {
            try {
                const params = new URLSearchParams({
                    page: paginaActual,
                    limit: profesoresPorPagina,
                });

                Object.entries(filtros).forEach(([key, value]) => {
                    if (value) params.append(key, value);
                });

                const res = await fetch(`http://localhost/Schoolmatic/backend/api/apiProfesor.php?${params.toString()}`);

                if (!res.ok) throw new Error("Error al obtener los profesores");

                const data = await res.json();

                if (data.error) throw new Error(data.error);

                setProfesoresFiltrados(data.datos);
                setPaginacion(data.paginacion || {});
                setCargando(false);

            } catch (err) {
                setError(err.message);
                setCargando(false);
            }
        };

        fetchProfesores();
    }, [paginaActual, filtros]);

    const handleInputChange = (e) => {
        setNuevoProfesor({ ...nuevoProfesor, [e.target.name]: e.target.value });
    };

    const handleAgregarProfesor = async (e) => {
        e.preventDefault();

        try {
            const res = await fetch("http://localhost/Schoolmatic/backend/api/apiProfesor.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(nuevoProfesor),
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "Error al agregar profesor");

            alert("Profesor agregado correctamente");

            setNuevoProfesor({
                nombre: "",
                apellidos: "",
                dni: "",
                materia: "",
                foto: "mifoto.png",
            });

            setPaginaActual(1);
        } catch (err) {
            alert(err.message);
        }
    };

    const cambiarPagina = (nuevaPagina) => setPaginaActual(nuevaPagina);

    if (cargando) return <p className="text-center mt-4">Cargando profesores...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold mb-8 text-green-800 text-center">Gestión de Profesores</h2>

            {/* Filtros */}
            <div className="bg-green-100 rounded-2xl shadow-md p-6 mb-10 max-w-5xl mx-auto">
                <h3 className="text-2xl font-bold text-green-800 mb-6 text-center">Buscar Profesores</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                        type="text"
                        placeholder="Nombre"
                        value={filtros.nombre}
                        onChange={(e) => {
                            setFiltros({ ...filtros, nombre: e.target.value });
                            setPaginaActual(1);
                        }}
                        className="p-3 rounded-lg border border-green-300"
                    />
                    <input
                        type="text"
                        placeholder="Apellidos"
                        value={filtros.apellidos}
                        onChange={(e) => {
                            setFiltros({ ...filtros, apellidos: e.target.value });
                            setPaginaActual(1);
                        }}
                        className="p-3 rounded-lg border border-green-300"
                    />
                    <input
                        type="text"
                        placeholder="Materia"
                        value={filtros.materia}
                        onChange={(e) => {
                            setFiltros({ ...filtros, materia: e.target.value });
                            setPaginaActual(1);
                        }}
                        className="p-3 rounded-lg border border-green-300"
                    />
                </div>
                <div className="text-center mt-4">
                    <button
                        onClick={() => {
                            setFiltros({ nombre: "", apellidos: "", materia: "" });
                            setPaginaActual(1);
                        }}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg p-3"
                    >
                        Borrar filtros
                    </button>
                </div>
            </div>

            {/* Listado */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {profesoresFiltrados.map((prof) => (
                    <div key={prof.id} className="bg-white rounded-2xl shadow-lg p-5 text-center">
                        <img
                            src={`http://localhost/tu-api/fotos/${prof.foto}`}
                            alt={prof.nombre}
                            className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-green-300"
                        />
                        <h3 className="text-xl font-semibold text-green-800">
                            {prof.nombre} {prof.apellidos}
                        </h3>
                        <p className="text-gray-600">{prof.materia}</p>
                        <p className="text-gray-400">DNI: {prof.dni}</p>
                    </div>
                ))}
            </div>

            {/* Paginación */}
            {paginacion.paginas > 1 && (
                <div className="flex justify-center mt-8">
                    <button
                        onClick={() => cambiarPagina(paginaActual - 1)}
                        disabled={paginaActual === 1}
                        className="bg-green-600 text-white py-2 px-4 rounded-lg mx-2 disabled:opacity-50"
                    >
                        Anterior
                    </button>

                    {Array.from({ length: paginacion.paginas }, (_, i) => i + 1).map((num) => (
                        <button
                            key={num}
                            onClick={() => cambiarPagina(num)}
                            className={`py-2 px-4 mx-1 rounded-lg ${paginaActual === num
                                ? "bg-green-600 text-white"
                                : "bg-white text-green-600 border border-green-300"
                                }`}
                        >
                            {num}
                        </button>
                    ))}

                    <button
                        onClick={() => cambiarPagina(paginaActual + 1)}
                        disabled={paginaActual === paginacion.paginas}
                        className="bg-green-600 text-white py-2 px-4 rounded-lg mx-2 disabled:opacity-50"
                    >
                        Siguiente
                    </button>
                </div>
            )}

            {/* Formulario */}
            <div className="bg-green-100 rounded-2xl shadow-md p-8 mt-10 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-green-800 text-center mb-8">Agregar Profesor</h2>
                <form onSubmit={handleAgregarProfesor} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[{ id: "nombre", label: "Nombre" }, { id: "apellidos", label: "Apellidos" }, { id: "dni", label: "DNI" }, { id: "materia", label: "Materia" }].map(({ id, label }) => (
                        <div key={id} className="flex flex-col">
                            <label htmlFor={id} className="text-sm font-medium text-green-700 mb-1">{label}</label>
                            <input
                                id={id}
                                name={id}
                                value={nuevoProfesor[id]}
                                onChange={handleInputChange}
                                placeholder={label}
                                required
                                className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    ))}
                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            className="w-full bg-green-600 text-white text-lg font-bold py-3 rounded-lg hover:bg-green-700 transition"
                        >
                            Agregar Profesor
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Profesores;
