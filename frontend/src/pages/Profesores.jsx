import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

function Profesores() {
    const [profesoresFiltrados, setProfesoresFiltrados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [paginacion, setPaginacion] = useState({});
    const navigate = useNavigate();
    const [usuarioRol] = useState(localStorage.getItem("rol"));
    const [edicion, setEdicion] = useState(false);
    const [formData, setFormData] = useState({});

    const [nuevoProfesor, setNuevoProfesor] = useState({
        nombre: "",
        apellidos: "",
        dni: "",
        materia: "",
        foto: "default.png",
    });

    const [filtros, setFiltros] = useState({
        nombre: "",
        apellidos: "",
        materia: "",
    });

    const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
    const [paginaActual, setPaginaActual] = useState(1);
    const profesoresPorPagina = 6;

    const fetchProfesores = useCallback(async (abortController) => {
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No hay token de autenticación");

            let url;
            if (usuarioRol === 'profesor') {
                // Obtener datos del profesor actual
                url = `http://localhost/Schoolmatic/backend/api/apiProfesor.php`;
            } else {
                // Admin: obtener todos con filtros
                const params = new URLSearchParams({
                    page: paginaActual,
                    limit: profesoresPorPagina,
                    ...filtros
                });
                url = `http://localhost/Schoolmatic/backend/api/apiProfesor.php?${params.toString()}`;
            }

            const res = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                signal: abortController.signal
            });

            if (res.status === 401) {
                localStorage.removeItem("token");
                navigate("/");
                return;
            }

            if (!res.ok) {
                const data = await res.json();

                if (res.status === 404 && data.error === "No hay profesores") {
                    setProfesoresFiltrados([]);
                    setPaginacion({ paginas: 0, total: 0 });
                    setCargando(false);
                    return;
                }

                throw new Error(data.error || "Error al obtener alumnos");
            }

            const data = await res.json();

            if (usuarioRol === 'profesor') {
                setFormData(data.datos[0]);
            } else {
                setProfesoresFiltrados(data.datos);
                setPaginacion(data.paginacion || {});
            }

            setCargando(false);

        } catch (err) {
            if (err.name !== 'AbortError') {
                setError(err.message);
                setCargando(false);
            }
        }
    }, [paginaActual, filtros, navigate, usuarioRol]);

    useEffect(() => {
        const abortController = new AbortController();
        fetchProfesores(abortController);
        return () => abortController.abort();
    }, [fetchProfesores]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) setImagenSeleccionada(file);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            if (!formData.id) throw new Error("ID de profesor no encontrado");

            const form = new FormData();
            form.append("id", formData.id);
            form.append("nombre", formData.nombre);
            form.append("apellidos", formData.apellidos);
            form.append("materia", formData.materia);
            form.append("foto", imagenSeleccionada || formData.foto);

            const res = await fetch(`http://localhost/Schoolmatic/backend/api/apiProfesor.php`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: form
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al actualizar");

            alert("¡Datos actualizados correctamente!");
            setEdicion(false);

            // Actualizar datos
            const refreshRes = await fetch(`http://localhost/Schoolmatic/backend/api/apiProfesor.php?usuario_id=${formData.id}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            const refreshedData = await refreshRes.json();
            setFormData(refreshedData.datos[0]);

        } catch (err) {
            alert(err.message);
        }
    };

    const handleInputChange = (e) => {
        setNuevoProfesor({ ...nuevoProfesor, [e.target.name]: e.target.value });
    };

    const handleAgregarProfesor = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('nombre', nuevoProfesor.nombre);
        formData.append('apellidos', nuevoProfesor.apellidos);
        formData.append('dni', nuevoProfesor.dni);
        formData.append('materia', nuevoProfesor.materia);
        formData.append('foto', imagenSeleccionada || 'default.png');

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost/Schoolmatic/backend/api/apiProfesor.php", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (!res.ok) throw new Error("Error al agregar profesor");

            alert("Profesor agregado exitosamente!");
            setPaginaActual(1);
            setFiltros({ nombre: "", apellidos: "", materia: "" });
            fetchProfesores(new AbortController());

            // Resetear formulario
            setNuevoProfesor({
                nombre: "",
                apellidos: "",
                dni: "",
                materia: "",
                foto: "default.png"
            });
            setImagenSeleccionada(null);
            document.getElementById('inputFotoProfesor').value = '';

        } catch (err) {
            alert(err.message);
        }
    };

    const cambiarPagina = (nuevaPagina) => setPaginaActual(nuevaPagina);

    if (cargando) return <p className="text-center mt-4">Cargando...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {usuarioRol === 'admin' && (
                <>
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
                                className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                            <input
                                type="text"
                                placeholder="Apellidos"
                                value={filtros.apellidos}
                                onChange={(e) => {
                                    setFiltros({ ...filtros, apellidos: e.target.value });
                                    setPaginaActual(1);
                                }}
                                className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                            <input
                                type="text"
                                placeholder="Materia"
                                value={filtros.materia}
                                onChange={(e) => {
                                    setFiltros({ ...filtros, materia: e.target.value });
                                    setPaginaActual(1);
                                }}
                                className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <div className="text-center mt-4">
                            <button
                                onClick={() => {
                                    setFiltros({ nombre: "", apellidos: "", materia: "" });
                                    setPaginaActual(1);
                                }}
                                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg p-3 transition duration-200"
                            >
                                Borrar filtros
                            </button>
                        </div>
                    </div>

                    {/* Listado de profesores */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {profesoresFiltrados.length > 0 ? (
                            profesoresFiltrados.map((prof) => (
                                <div key={prof.id} className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition">
                                    <img
                                        src={`http://localhost/Schoolmatic/backend/uploads/${prof.foto}`}
                                        alt={prof.nombre}
                                        className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-green-300"
                                    />
                                    <h3 className="text-xl font-semibold text-center text-green-800">
                                        {prof.nombre} {prof.apellidos}
                                    </h3>
                                    <p className="text-center text-gray-600">{prof.materia}</p>
                                    <p className="text-center text-gray-400">DNI: {prof.dni}</p>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center p-8 bg-gray-50 rounded-lg">
                                <div className="inline-block">
                                    <svg
                                        className="w-16 h-16 mx-auto text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                    <h3 className="mt-4 text-xl font-medium text-gray-900">
                                        No se encontraron profesores
                                    </h3>
                                    <p className="mt-1 text-gray-500">
                                        {Object.values(filtros).some(Boolean)
                                            ? "Prueba ajustando los filtros"
                                            : "No hay profesores registrados"}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Paginación */}
                    {paginacion.paginas > 1 && (
                        <div className="flex justify-center mt-6">
                            {Array.from({ length: paginacion.paginas }, (_, i) => i + 1).map((numPagina) => (
                                <button
                                    key={numPagina}
                                    onClick={() => cambiarPagina(numPagina)}
                                    className={`py-2 px-4 mx-1 rounded-lg ${paginaActual === numPagina
                                            ? "bg-green-600 text-white"
                                            : "bg-white text-green-600 border border-green-300"
                                        }`}
                                >
                                    {numPagina}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Formulario de agregar profesor */}
                    <div className="bg-green-100 rounded-2xl shadow-md p-8 mt-10 max-w-4xl mx-auto">
                        <h2 className="text-3xl font-bold text-green-800 text-center mb-8">Agregar Nuevo Profesor</h2>
                        <form onSubmit={handleAgregarProfesor} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[
                                { id: "nombre", label: "Nombre" },
                                { id: "apellidos", label: "Apellidos" },
                                { id: "dni", label: "DNI" },
                                { id: "materia", label: "Materia" },
                            ].map(({ id, label }) => (
                                <div key={id} className="flex flex-col">
                                    <label htmlFor={id} className="text-sm font-medium text-green-700 mb-1">
                                        {label}
                                    </label>
                                    <input
                                        id={id}
                                        name={id}
                                        type="text"
                                        value={nuevoProfesor[id]}
                                        onChange={handleInputChange}
                                        placeholder={label}
                                        required
                                        className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                </div>
                            ))}

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-green-700 mb-1">
                                    Foto del profesor
                                </label>
                                <input
                                    id="inputFotoProfesor"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="p-3 border border-green-300 rounded-lg"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <button
                                    type="submit"
                                    className="w-full bg-green-600 text-white text-lg font-bold py-3 rounded-lg hover:bg-green-700 transition duration-300"
                                >
                                    Agregar Profesor
                                </button>
                            </div>
                        </form>
                    </div>
                </>
            )}

            {usuarioRol === 'profesor' && (
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-green-800 text-center mb-6">Mis Datos</h2>
                    <form onSubmit={handleUpdate} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Campos editables */}
                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Nombre</label>
                                <input
                                    type="text"
                                    value={formData.nombre || ''}
                                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled={!edicion}
                                />
                            </div>

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Apellidos</label>
                                <input
                                    type="text"
                                    value={formData.apellidos || ''}
                                    onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled={!edicion}
                                />
                            </div>

                            {/* Campos no editables */}
                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">DNI</label>
                                <input
                                    type="text"
                                    value={formData.dni || ''}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled
                                />
                            </div>

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Materia</label>
                                <input
                                    type="text"
                                    value={formData.materia || ''}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled={!edicion}
                                />
                            </div>

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Foto</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImagenSeleccionada(e.target.files[0])}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled={!edicion}
                                />
                            </div>

                            {/* Botón de Guardar (solo en modo edición) */}
                            {edicion && (
                                <div className="md:col-span-2 flex justify-around mt-6">
                                    <button
                                        type="submit"
                                        className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                                    >
                                        Guardar Cambios
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setEdicion(false)}
                                        className="bg-gray-300 px-6 py-2 rounded-lg mr-4"
                                    >
                                        Cancelar Edición
                                    </button>
                                </div>
                            )}
                        </div>
                    </form>
                    {!edicion && (
                        <div className="text-center mt-6">
                            <button
                                type="button"
                                onClick={() => setEdicion(true)}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                            >
                                Editar Datos
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Profesores;