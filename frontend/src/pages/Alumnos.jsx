import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

function Alumnos() {

    const [alumnosFiltrados, setAlumnosFiltrados] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const [paginacion, setPaginacion] = useState({});
    const navigate = useNavigate();

    const [usuarioRol] = useState(localStorage.getItem("rol"));
    const [edicion, setEdicion] = useState(false);

    const [formData, setFormData] = useState({});

    const [nuevoAlumno, setNuevoAlumno] = useState({
        nombre: "",
        apellidos: "",
        telefono: "",
        dni: "",
        curso: "",
        tipo: "",
        clase: "",
        foto: ""
    });

    const [filtros, setFiltros] = useState({
        nombre: "",
        apellidos: "",
        curso: "",
        tipo: "",
        clase: "",
    });

    const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
    const [cursosDisponibles, setCursosDisponibles] = useState([]);
    
    const [paginaActual, setPaginaActual] = useState(1);
    const alumnosPorPagina = 6;

    const fetchAlumnos = useCallback(async (abortController) => {
        try {
            const token = localStorage.getItem("token");

            if (!token) throw new Error("No hay token de autenticación");

            const params = new URLSearchParams({
                page: paginaActual,
                limit: alumnosPorPagina,
            });

            Object.entries(filtros).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });

            const res = await fetch(
                `http://localhost/Schoolmatic/backend/api/apiAlumno.php?${params.toString()}`,
                {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    },
                    signal: abortController.signal
                }
            );

            if (res.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/";
                return;
            }

            if (!res.ok) {
                const data = await res.json();

                if (res.status === 404 && data.error === "No hay alumnos") {
                    setAlumnosFiltrados([]);
                    setPaginacion({ paginas: 0, total: 0 });
                    setCargando(false);
                    return;
                }

                throw new Error(data.error || "Error al obtener alumnos");
            }

            const data = await res.json();

            setAlumnosFiltrados(data.datos);
            setPaginacion(data.paginacion || {});
            setCargando(false);

            if (usuarioRol === 'alumno') {
                const alumno = data.datos[0];
                setFormData({
                    id: alumno.id,
                    nombre: alumno.nombre,
                    apellidos: alumno.apellidos,
                    telefono: alumno.telefono,
                    dni: alumno.dni,
                    curso: alumno.curso,
                    tipo: alumno.tipo,
                    clase: alumno.clase,
                    foto: alumno.foto
                });
            }

        } catch (err) {
            if (err.name !== 'AbortError') {
                setError(err.message);
                setCargando(false);
                if (err.message.includes("401")) {
                    localStorage.removeItem("token");
                    navigate("/");
                }
            }
        }
    }, [paginaActual, filtros, navigate, usuarioRol]);

    useEffect(() => {
        const abortController = new AbortController();
        fetchAlumnos(abortController);
        return () => abortController.abort();
    }, [fetchAlumnos]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImagenSeleccionada(file);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");

            if (!formData.id) throw new Error("ID de alumno no encontrado");

            const form = new FormData();
            form.append("id", formData.id);
            form.append("nombre", formData.nombre);
            form.append("apellidos", formData.apellidos);
            form.append("telefono", formData.telefono);
            form.append("foto", imagenSeleccionada || formData.foto);

            const res = await fetch(`http://localhost/Schoolmatic/backend/api/apiAlumno.php`, {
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
            const refreshRes = await fetch(`http://localhost/Schoolmatic/backend/api/apiAlumno.php?usuario_id=${formData.id}`, {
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
        setNuevoAlumno({ ...nuevoAlumno, [e.target.name]: e.target.value });
    };

    const handleAgregarAlumno = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('nombre', nuevoAlumno.nombre);
        formData.append('apellidos', nuevoAlumno.apellidos);
        formData.append('telefono', nuevoAlumno.telefono);
        formData.append('dni', nuevoAlumno.dni);
        formData.append('curso', nuevoAlumno.curso);
        formData.append('tipo', nuevoAlumno.tipo);
        formData.append('clase', nuevoAlumno.clase);
        formData.append('foto', imagenSeleccionada || 'default.png');

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost/Schoolmatic/backend/api/apiAlumno.php", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al agregar alumno");

            alert("Alumno agregado!");

            // Actualizar lista
            setFiltros({
                nombre: "",
                apellidos: "",
                curso: "",
                tipo: "",
                clase: "",
            });
            setPaginaActual(1);
            await fetchAlumnos(new AbortController());

            // Resetear formulario
            setNuevoAlumno({
                nombre: "",
                apellidos: "",
                telefono: "",
                dni: "",
                curso: "",
                tipo: "",
                clase: "",
                foto: ""
            });
            setImagenSeleccionada(null);
            document.getElementById('inputFoto').value = '';

        } catch (err) {
            alert(err.message);
        }
    };

    const cambiarPagina = (nuevaPagina) => {
        setPaginaActual(nuevaPagina);
    };

    if (cargando) return <p className="text-center mt-4">Cargando alumnos...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {usuarioRol == 'admin' && (
                <h2 className="text-4xl font-bold mb-8 text-green-800 text-center">Gestión de Alumnos</h2>
            )}

            {usuarioRol == 'admin' && (
                <>
                    {/* Sección de filtros solo para admin */}
                    <div className="bg-green-100 rounded-2xl shadow-md p-6 mb-10 max-w-5xl mx-auto">
                        <h3 className="text-2xl font-bold text-green-800 mb-6 text-center">Buscar Alumnos</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
                            <select
                                value={filtros.tipo}
                                onChange={(e) => {
                                    const tipo = e.target.value;
                                    const cursoDisponible = {
                                        Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
                                        ESO: ["1º", "2º", "3º", "4º"],
                                        Bachillerato: ["1º", "2º"],
                                    };
                                    setFiltros({ ...filtros, tipo, curso: "" });
                                    setCursosDisponibles(cursoDisponible[tipo] || []);
                                    setPaginaActual(1);
                                }}
                                className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">Tipo</option>
                                <option value="Primaria">Primaria</option>
                                <option value="ESO">ESO</option>
                                <option value="Bachillerato">Bachillerato</option>
                            </select>
                            <select
                                value={filtros.curso}
                                onChange={(e) => {
                                    setFiltros({ ...filtros, curso: e.target.value });
                                    setPaginaActual(1);
                                }}
                                disabled={!filtros.tipo}
                                className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">Curso</option>
                                {cursosDisponibles.map((curso) => (
                                    <option key={curso} value={curso}>{curso}</option>
                                ))}
                            </select>
                            <select
                                value={filtros.clase}
                                onChange={(e) => {
                                    setFiltros({ ...filtros, clase: e.target.value });
                                    setPaginaActual(1);
                                }}
                                className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">Clase</option>
                                {["A", "B", "C", "D"].map((clase) => (
                                    <option key={clase} value={clase}>{clase}</option>
                                ))}
                            </select>

                            <button
                                onClick={() => {
                                    setFiltros({
                                        nombre: "",
                                        apellidos: "",
                                        curso: "",
                                        tipo: "",
                                        clase: "",
                                    });
                                    setPaginaActual(1);
                                }}
                                className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg p-3 transition duration-200"
                            >
                                Borrar filtros
                            </button>
                        </div>
                    </div>

                    {/* Listado de alumnos solo para admin */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {alumnosFiltrados.length > 0 ? (
                            alumnosFiltrados.map((alumno) => (
                                <div
                                    key={alumno.id}
                                    className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition"
                                >
                                    <img
                                        src={`http://localhost/Schoolmatic/backend/uploads/${alumno.foto}`}
                                        alt={alumno.nombre}
                                        className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-green-300"
                                    />
                                    <h3 className="text-xl font-semibold text-center text-green-800">
                                        {alumno.nombre} {alumno.apellidos}
                                    </h3>
                                    <p className="text-center text-gray-600">
                                        {alumno.curso} {alumno.tipo} - Clase {alumno.clase}
                                    </p>
                                    <p className="text-center text-gray-500 mt-2">📞 {alumno.telefono}</p>
                                    <p className="text-center text-gray-400">DNI: {alumno.dni}</p>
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
                                        No se encontraron alumnos
                                    </h3>
                                    <p className="mt-1 text-gray-500">
                                        {Object.values(filtros).some(Boolean)
                                            ? "Prueba ajustando los filtros"
                                            : "No hay alumnos registrados"}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Paginación solo para admin */}
                    {paginacion.paginas > 1 && (
                        <div className="flex justify-center mt-6">
                            <button
                                onClick={() => cambiarPagina(paginaActual - 1)}
                                disabled={paginaActual === 1}
                                className="bg-green-600 text-white py-2 px-4 rounded-lg mx-2 disabled:opacity-50"
                            >
                                Anterior
                            </button>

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

                            <button
                                onClick={() => cambiarPagina(paginaActual + 1)}
                                disabled={paginaActual === paginacion.paginas}
                                className="bg-green-600 text-white py-2 px-4 rounded-lg mx-2 disabled:opacity-50"
                            >
                                Siguiente
                            </button>
                        </div>
                    )}
                </>
            )}

            {usuarioRol === 'alumno' && (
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

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                                <input
                                    type="tel"
                                    value={formData.telefono || ''}
                                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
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
                                <label className="text-sm font-medium text-gray-700 mb-1">Curso</label>
                                <input
                                    type="text"
                                    value={formData.curso || ''}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled
                                />
                            </div>

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Tipo</label>
                                <input
                                    type="text"
                                    value={formData.tipo || ''}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled
                                />
                            </div>

                            <div className="flex flex-col">
                                <label className="text-sm font-medium text-gray-700 mb-1">Clase</label>
                                <input
                                    type="text"
                                    value={formData.clase || ''}
                                    className="p-3 border border-gray-300 rounded-lg"
                                    disabled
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

            {usuarioRol == 'admin' && (
                <div className="bg-green-100 rounded-2xl shadow-md p-8 mt-10 max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-green-800 text-center mb-8">Agregar Nuevo Alumno</h2>
                    <form onSubmit={handleAgregarAlumno} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            { id: "nombre", label: "Nombre" },
                            { id: "apellidos", label: "Apellidos" },
                            { id: "telefono", label: "Teléfono", type: "tel" },
                            { id: "dni", label: "DNI" },
                        ].map(({ id, label, type }) => (
                            <div key={id} className="flex flex-col">
                                <label htmlFor={id} className="text-sm font-medium text-green-700 mb-1">
                                    {label}
                                </label>
                                <input
                                    id={id}
                                    name={id}
                                    type={type || "text"}
                                    value={nuevoAlumno[id]}
                                    onChange={handleInputChange}
                                    placeholder={label}
                                    required={id !== "foto"}
                                    className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                        ))}

                        <div className="flex flex-col">
                            <label htmlFor="tipo" className="text-sm font-medium text-green-700 mb-1">
                                Tipo
                            </label>
                            <select
                                id="tipo"
                                name="tipo"
                                value={nuevoAlumno.tipo}
                                onChange={(e) => {
                                    const tipo = e.target.value;
                                    setNuevoAlumno({ ...nuevoAlumno, tipo, curso: "" });
                                    const cursosPorTipo = {
                                        Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
                                        ESO: ["1º", "2º", "3º", "4º"],
                                        Bachillerato: ["1º", "2º"],
                                    };
                                    setCursosDisponibles(cursosPorTipo[tipo] || []);
                                }}
                                required
                                className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">Selecciona tipo</option>
                                <option value="Primaria">Primaria</option>
                                <option value="ESO">ESO</option>
                                <option value="Bachillerato">Bachillerato</option>
                            </select>
                        </div>

                        <div className="flex flex-col">
                            <label htmlFor="curso" className="text-sm font-medium text-green-700 mb-1">
                                Curso
                            </label>
                            <select
                                id="curso"
                                name="curso"
                                value={nuevoAlumno.curso}
                                onChange={handleInputChange}
                                disabled={!nuevoAlumno.tipo}
                                required
                                className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">Selecciona curso</option>
                                {cursosDisponibles.map((curso) => (
                                    <option key={curso} value={curso}>
                                        {curso}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col">
                            <label htmlFor="clase" className="text-sm font-medium text-green-700 mb-1">
                                Clase
                            </label>
                            <select
                                id="clase"
                                name="clase"
                                value={nuevoAlumno.clase}
                                onChange={handleInputChange}
                                required
                                className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                <option value="">Selecciona clase</option>
                                {["A", "B", "C", "D"].map((clase) => (
                                    <option key={clase} value={clase}>
                                        {clase}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col">
                            <label className="text-sm font-medium text-green-700 mb-1">
                                Foto del alumno
                            </label>
                            <input
                                id="inputFoto"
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
                                Agregar Alumno
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default Alumnos;