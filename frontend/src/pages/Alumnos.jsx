import { useEffect, useState } from "react";

function Alumnos() {
    const [alumnos, setAlumnos] = useState([]);
    const [alumnosFiltrados, setAlumnosFiltrados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const [nuevoAlumno, setNuevoAlumno] = useState({
        nombre: "",
        apellidos: "",
        telefono: "",
        dni: "",
        curso: "",
        tipo: "",
        clase: "",
        foto: "mifoto.png",
    });

    const [filtros, setFiltros] = useState({
        nombre: "",
        apellidos: "",
        curso: "",
        tipo: "",
        clase: "",
    });

    const [cursosDisponibles, setCursosDisponibles] = useState([]);

    // Paginado
    const [paginaActual, setPaginaActual] = useState(1);
    const alumnosPorPagina = 6; // Puedes cambiar el número de alumnos por página
    const totalAlumnos = alumnosFiltrados.length;
    const totalPaginas = Math.ceil(totalAlumnos / alumnosPorPagina);

    const mostrarAlumnos = alumnosFiltrados.slice(
        (paginaActual - 1) * alumnosPorPagina,
        paginaActual * alumnosPorPagina
    );

    useEffect(() => {
        fetch(`http://localhost/Schoolmatic/backend/api/apiAlumno.php?limit=${alumnosPorPagina}`)
            .then((res) => {
                if (!res.ok) throw new Error("Error al obtener los alumnos");
                return res.json();
            })
            .then((data) => {
                setAlumnos(data.datos);
                setAlumnosFiltrados(data.datos);
                setCargando(false);
            })
            .catch((err) => {
                setError(err.message);
                setCargando(false);
            });
    }, []);

    useEffect(() => {
        const resultados = alumnos.filter((alumno) => {
            return (
                (filtros.nombre === "" ||
                    alumno.nombre.toLowerCase().includes(filtros.nombre.toLowerCase())) &&
                (filtros.apellidos === "" ||
                    alumno.apellidos.toLowerCase().includes(filtros.apellidos.toLowerCase())) &&
                (filtros.tipo === "" || alumno.tipo === filtros.tipo) &&
                (filtros.curso === "" || alumno.curso === filtros.curso) &&
                (filtros.clase === "" || alumno.clase === filtros.clase)
            );
        });

        setAlumnosFiltrados(resultados);
    }, [filtros, alumnos]);

    const handleInputChange = (e) => {
        setNuevoAlumno({ ...nuevoAlumno, [e.target.name]: e.target.value });
    };

    const handleAgregarAlumno = (e) => {
        e.preventDefault();

        fetch("http://localhost/Schoolmatic/backend/api/apiAlumno.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevoAlumno),
        })
            .then((res) => {
                if (!res.ok) {
                    return res.json().then((err) => {
                        throw new Error(err.error || "Error al agregar alumno");
                    });
                }
                return res.json();
            })
            .then((data) => {
                alert("Alumno agregado correctamente");
                const nuevo = { ...nuevoAlumno, id: data.id || Date.now() };
                setAlumnos((prev) => [...prev, nuevo]);
                setNuevoAlumno({
                    nombre: "",
                    apellidos: "",
                    telefono: "",
                    dni: "",
                    curso: "",
                    tipo: "",
                    clase: "",
                    foto: "mifoto.png",
                });
            })
            .catch((err) => alert(err.message));
    };

    if (cargando) return <p className="text-center mt-4">Cargando alumnos...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold mb-8 text-green-800 text-center">Gestión de Alumnos</h2>

            {/* Filtro de búsqueda */}
            <div className="bg-green-100 rounded-2xl shadow-md p-6 mb-10 max-w-5xl mx-auto">
                <h3 className="text-2xl font-bold text-green-800 mb-6 text-center">Buscar Alumnos</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    <input
                        type="text"
                        placeholder="Nombre"
                        value={filtros.nombre}
                        onChange={(e) => setFiltros({ ...filtros, nombre: e.target.value })}
                        className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <input
                        type="text"
                        placeholder="Apellidos"
                        value={filtros.apellidos}
                        onChange={(e) => setFiltros({ ...filtros, apellidos: e.target.value })}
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
                        onChange={(e) => setFiltros({ ...filtros, curso: e.target.value })}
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
                        onChange={(e) => setFiltros({ ...filtros, clase: e.target.value })}
                        className="p-3 rounded-lg border border-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <option value="">Clase</option>
                        {["A", "B", "C", "D"].map((clase) => (
                            <option key={clase} value={clase}>{clase}</option>
                        ))}
                    </select>

                    {/* Botón borrar filtros */}
                    <button
                        onClick={() =>
                            setFiltros({
                                nombre: "",
                                apellidos: "",
                                curso: "",
                                tipo: "",
                                clase: "",
                            })
                        }
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg p-3 transition duration-200"
                    >
                        Borrar filtros
                    </button>
                </div>
            </div>

            {/* Listado de alumnos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {mostrarAlumnos.map((alumno) => (
                    <div
                        key={alumno.id}
                        className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition"
                    >
                        <img
                            src={`http://localhost/tu-api/fotos/${alumno.foto}`}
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
                ))}
            </div>

            {/* Paginación */}
            <div className="flex justify-center mt-8">
                <button
                    onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 1))}
                    disabled={paginaActual === 1}
                    className="bg-green-600 text-white py-2 px-4 rounded-lg mx-2 disabled:opacity-50"
                >
                    Anterior
                </button>

                {[...Array(totalPaginas)].map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setPaginaActual(index + 1)}
                        className={`py-2 px-4 mx-1 rounded-lg ${paginaActual === index + 1
                                ? "bg-green-600 text-white"
                                : "bg-white text-green-600 border border-green-300"
                            }`}
                    >
                        {index + 1}
                    </button>
                ))}

                <button
                    onClick={() => setPaginaActual((prev) => Math.min(prev + 1, totalPaginas))}
                    disabled={paginaActual === totalPaginas}
                    className="bg-green-600 text-white py-2 px-4 rounded-lg mx-2 disabled:opacity-50"
                >
                    Siguiente
                </button>
            </div>

            {/* Formulario para agregar alumno */}
            <div className="bg-green-100 rounded-2xl shadow-md p-8 mt-10 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-green-800 text-center mb-8">Agregar Nuevo Alumno</h2>
                <form onSubmit={handleAgregarAlumno} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Campos de texto */}
                    {[{ id: "nombre", label: "Nombre" }, { id: "apellidos", label: "Apellidos" }, { id: "telefono", label: "Teléfono", type: "tel" }, { id: "dni", label: "DNI" }].map(({ id, label, type }) => (
                        <div key={id} className="flex flex-col">
                            <label htmlFor={id} className="text-sm font-medium text-green-700 mb-1">{label}</label>
                            <input
                                id={id}
                                name={id}
                                type={type || "text"}
                                value={nuevoAlumno[id]}
                                onChange={handleInputChange}
                                placeholder={label}
                                required
                                className="p-3 border border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                    ))}

                    {/* Select Tipo */}
                    <div className="flex flex-col">
                        <label htmlFor="tipo" className="text-sm font-medium text-green-700 mb-1">Tipo</label>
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

                    {/* Select Curso */}
                    <div className="flex flex-col">
                        <label htmlFor="curso" className="text-sm font-medium text-green-700 mb-1">Curso</label>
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
                                <option key={curso} value={curso}>{curso}</option>
                            ))}
                        </select>
                    </div>

                    {/* Select Clase */}
                    <div className="flex flex-col">
                        <label htmlFor="clase" className="text-sm font-medium text-green-700 mb-1">Clase</label>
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
                                <option key={clase} value={clase}>{clase}</option>
                            ))}
                        </select>
                    </div>

                    {/* Botón */}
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
        </div>
    );
}

export default Alumnos;
