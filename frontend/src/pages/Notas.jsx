import { useEffect, useState } from "react";
import { FaChalkboardTeacher, FaGraduationCap, FaSchool, FaUserGraduate, FaSave, FaSpinner, FaInfoCircle, FaCheck } from "react-icons/fa";
import toast, { Toaster } from 'react-hot-toast';

const Notas = () => {
    const [clases, setClases] = useState([]);
    const [alumnos, setAlumnos] = useState([]);
    const [filtros, setFiltros] = useState({
        tipo: "",
        curso: "",
        clase: "",
        trimestre: "1"
    });
    const [notasTemporales, setNotasTemporales] = useState({});
    const [materiaProfesor, setMateriaProfesor] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        // Cargar materia del profesor
        fetch('http://localhost/Schoolmatic/backend/api/apiNotas.php?materia', {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        })
            .then(res => res.json())
            .then(data => setMateriaProfesor(data.materia || ""));

        // Cargar clases asignadas
        fetch('http://localhost/Schoolmatic/backend/api/apiNotas.php?clases', {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        })
            .then(res => res.json())
            .then(data => setClases(data.clases || []));
    }, []);

    useEffect(() => {
        const cargarAlumnos = async () => {
            if (filtros.tipo && filtros.curso && filtros.clase) {
                setIsLoading(true);
                try {
                    const params = new URLSearchParams(filtros);
                    const res = await fetch(
                        `http://localhost/Schoolmatic/backend/api/apiNotas.php?${params}`,
                        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                    );

                    if (!res.ok) throw new Error("Error al cargar alumnos");
                    const data = await res.json();

                    setAlumnos(data.alumnos || []);
                    const nuevasNotas = {};
                    data.alumnos?.forEach(alumno => {
                        nuevasNotas[alumno.id] = alumno.nota?.toString() || "";
                    });
                    setNotasTemporales(nuevasNotas);
                } catch (error) {
                    console.error("Error:", error);
                    toast.error(error.message || "Error al cargar alumnos");
                } finally {
                    setIsLoading(false);
                }
            }
        };

        cargarAlumnos();
    }, [filtros]);

    const handleNotaChange = (alumnoId, value) => {
        const numericValue = value === "" ? "" : Math.min(Math.max(parseFloat(value) || 0, 0), 10);
        setNotasTemporales(prev => ({
            ...prev,
            [alumnoId]: numericValue
        }));
    };

    const guardarNotas = async () => {
        setIsSaving(true);
        setSuccessMessage("");

        try {
            const notasArray = Object.entries(notasTemporales)
                .filter(([nota]) => nota !== "")
                .map(([id_alumno, nota]) => ({
                    id_alumno: parseInt(id_alumno),
                    nota: parseFloat(nota)
                }));

            const res = await fetch('http://localhost/Schoolmatic/backend/api/apiNotas.php', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    trimestre: filtros.trimestre,
                    notas: notasArray
                })
            });

            if (!res.ok) throw new Error("Error al guardar notas");
            const data = await res.json();

            toast.success(data.mensaje || "Notas guardadas correctamente");

            // Recargar datos actualizados
            const params = new URLSearchParams(filtros);
            const refreshRes = await fetch(
                `http://localhost/Schoolmatic/backend/api/apiNotas.php?${params}`,
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );
            const refreshData = await refreshRes.json();

            const nuevasNotas = {};
            refreshData.alumnos?.forEach(alumno => {
                nuevasNotas[alumno.id] = alumno.nota?.toString() || "";
            });
            setNotasTemporales(nuevasNotas);

        } catch (err) {
            toast.error(err.message || "Error al guardar notas");
            console.error("Error:", err);
        } finally {
            setIsSaving(false);
        }
    };

    const getTrimestreNombre = (trimestre) => {
        switch (trimestre) {
            case "1": return "1er Trimestre";
            case "2": return "2do Trimestre";
            case "3": return "3er Trimestre";
            default: return "";
        }
    };

    const getColorPorNota = (nota) => {
        const numNota = parseFloat(nota);
        if (isNaN(numNota)) return "bg-gray-100";
        if (numNota >= 9) return "bg-green-100 text-green-800";
        if (numNota >= 7) return "bg-blue-100 text-blue-800";
        if (numNota >= 5) return "bg-yellow-100 text-yellow-800";
        return "bg-red-100 text-red-800";
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <Toaster
                position="top-right"
                toastOptions={{
                    className: 'font-sans',
                    style: {
                        borderRadius: '12px',
                        background: '#fff',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    },
                    success: {
                        iconTheme: { primary: '#10B981', secondary: '#fff' },
                    },
                    error: {
                        iconTheme: { primary: '#EF4444', secondary: '#fff' },
                    },
                }}
            />
            <div className="max-w-5xl mx-auto">
                {/* Cabecera */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl p-6 mb-8 shadow-xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div>
                            <div className="flex items-center">
                                <FaGraduationCap className="text-3xl mr-3" />
                                <h1 className="text-3xl font-bold">Registro de Calificaciones</h1>
                            </div>
                            <p className="mt-2 opacity-90">Asignación de notas académicas</p>
                        </div>
                        <div className="mt-4 md:mt-0 bg-indigo-700 px-4 py-2 rounded-full flex items-center">
                            <FaChalkboardTeacher className="mr-2" />
                            <span className="font-medium">{materiaProfesor}</span>
                        </div>
                    </div>
                </div>

                {/* Filtros */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {/* Tipo */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nivel educativo
                            </label>
                            <div className="relative">
                                <select
                                    value={filtros.tipo}
                                    onChange={e => setFiltros(prev => ({
                                        ...prev,
                                        tipo: e.target.value,
                                        curso: "",
                                        clase: ""
                                    }))}
                                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                >
                                    <option value="">Seleccione nivel</option>
                                    {[...new Set(clases.map(c => c.tipo_curso))].map(tipo => (
                                        <option key={tipo} value={tipo}>{tipo}</option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaSchool className="text-gray-400" />
                                </div>
                            </div>
                        </div>

                        {/* Curso */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Curso
                            </label>
                            <div className="relative">
                                <select
                                    value={filtros.curso}
                                    onChange={e => setFiltros(prev => ({
                                        ...prev,
                                        curso: e.target.value,
                                        clase: ""
                                    }))}
                                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none disabled:opacity-50"
                                    disabled={!filtros.tipo}
                                >
                                    <option value="">Seleccione curso</option>
                                    {clases
                                        .filter(c => c.tipo_curso === filtros.tipo)
                                        .map(c => (
                                            <option key={c.curso} value={c.curso}>{c.curso}</option>
                                        ))}
                                </select>
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaGraduationCap className=" text-gray-400" />
                                </div>
                            </div>
                        </div>

                        {/* Clase */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Clase
                            </label>
                            <div className="relative">
                                <select
                                    value={filtros.clase}
                                    onChange={e => setFiltros(prev => ({
                                        ...prev,
                                        clase: e.target.value
                                    }))}
                                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none disabled:opacity-50"
                                    disabled={!filtros.curso}
                                >
                                    <option value="">Seleccione clase</option>
                                    {clases
                                        .filter(c => c.tipo_curso === filtros.tipo && c.curso === filtros.curso)
                                        .map(c => (
                                            <option key={c.clase} value={c.clase}>{c.clase}</option>
                                        ))}
                                </select>
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaUserGraduate className=" text-gray-400" />
                                </div>

                            </div>
                        </div>

                        {/* Trimestre */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Trimestre
                            </label>
                            <div className="relative">
                                <select
                                    value={filtros.trimestre}
                                    onChange={e => setFiltros(prev => ({
                                        ...prev,
                                        trimestre: e.target.value
                                    }))}
                                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                >
                                    <option value="1">1er Trimestre</option>
                                    <option value="2">2do Trimestre</option>
                                    <option value="3">3er Trimestre</option>
                                </select>
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaSave className=" text-gray-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Estado actual */}
                    {filtros.tipo && filtros.curso && filtros.clase && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 flex items-center">
                            <FaInfoCircle className="text-blue-500 mr-2" />
                            <span className="text-blue-700">
                                Mostrando: {filtros.tipo} - {filtros.curso} - Clase {filtros.clase} - {getTrimestreNombre(filtros.trimestre)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Lista de alumnos */}
                {isLoading ? (
                    <div className="flex justify-center items-center py-16">
                        <FaSpinner className="animate-spin text-indigo-600 text-4xl" />
                        <span className="ml-3 text-gray-600">Cargando alumnos...</span>
                    </div>
                ) : alumnos.length > 0 ? (
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Alumnos</h2>
                            <div className="text-sm text-gray-500">
                                {alumnos.length} {alumnos.length === 1 ? 'alumno' : 'alumnos'} en esta clase
                            </div>
                        </div>

                        <div className="space-y-4">
                            {alumnos.map(alumno => (
                                <div
                                    key={alumno.id}
                                    className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors"
                                >
                                    <div className="flex items-center mb-3 md:mb-0">
                                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-3">
                                            <img
                                                src={`http://localhost/Schoolmatic/backend/uploads/${alumno.foto}`}
                                                alt={`${alumno.nombre} ${alumno.apellidos}`}
                                                className="w-full h-full object-cover rounded-lg"

                                            />
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900">
                                                {alumno.nombre} {alumno.apellidos}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {alumno.dni}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center">
                                        <div className={`px-3 py-1 rounded-full mr-4 ${getColorPorNota(notasTemporales[alumno.id])}`}>
                                            {notasTemporales[alumno.id] || "Sin nota"}
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0"
                                                max="10"
                                                value={notasTemporales[alumno.id] || ""}
                                                onChange={(e) => handleNotaChange(alumno.id, e.target.value)}
                                                className="w-24 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                placeholder="0-10"
                                            />
                                            <span className="absolute right-3 top-3.5 text-gray-400">/10</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Botón de guardar con estado */}
                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={guardarNotas}
                                disabled={isSaving}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg 
                                    transition-colors duration-200 shadow-md
                                    flex items-center gap-2 disabled:opacity-70"
                            >
                                {isSaving ? (
                                    <FaSpinner className="animate-spin" />
                                ) : (
                                    <FaSave className="text-lg" />
                                )}
                                {isSaving ? "Guardando..." : "Guardar Todas las Notas"}
                            </button>
                        </div>

                        {/* Mensaje de éxito */}
                        {successMessage && (
                            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center">
                                <FaCheck className="text-green-500 mr-2" />
                                <span className="text-green-700">{successMessage}</span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-md p-12 text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
                            <FaUserGraduate className="text-indigo-600 text-2xl" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-900 mb-2">
                            {filtros.tipo ? "No hay alumnos en esta clase" : "Seleccione los filtros"}
                        </h3>
                        <p className="text-gray-500">
                            {filtros.tipo
                                ? "No se encontraron alumnos para los filtros seleccionados"
                                : "Complete los filtros para ver los alumnos asignados"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notas;