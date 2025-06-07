import { useEffect, useState, useCallback } from "react";
import { FaCheck, FaTimes, FaExclamationTriangle, FaUserGraduate, FaCalendarAlt, FaChalkboardTeacher, FaPlus, FaSave, FaEdit, FaInfoCircle, FaBook } from "react-icons/fa";
import toast, { Toaster } from 'react-hot-toast';
import { validarAsistenciaProfesor, validarJustificacionAlumno, validarAsignacionAdmin } from "../validators/ValidacionAsistencia";

const Asistencia = () => {
    const [rol] = useState(localStorage.getItem("rol"));
    const [clases, setClases] = useState([]);
    const [alumnos, setAlumnos] = useState([]);
    const [filtros, setFiltros] = useState({
        id_profesor: "",
        tipo: "",
        curso: "",
        clase: ""
    });
    const [misAsistencias, setMisAsistencias] = useState([]);
    const [asistenciasPendientes, setAsistenciasPendientes] = useState({});
    const [profesores, setProfesores] = useState([]);
    const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date().toISOString().split('T')[0]);
    const [expandedAsistencia, setExpandedAsistencia] = useState(null);

    // Estados para errores
    const [erroresProfesor, setErroresProfesor] = useState({});
    const [erroresJustificacion, setErroresJustificacion] = useState({});
    const [erroresAdmin, setErroresAdmin] = useState({});

    const cursosPorTipo = {
        "Primaria": ["1º", "2º", "3º", "4º", "5º", "6º"],
        "ESO": ["1º", "2º", "3º", "4º"],
        "Bachillerato": ["1º", "2º"]
    };

    const clasesDisponibles = ["A", "B", "C", "D"];
    const estadosAsistencia = [
        { valor: "Presente", color: "bg-green-500", icono: <FaCheck /> },
        { valor: "Ausente", color: "bg-red-500", icono: <FaTimes /> },
        { valor: "Justificada", color: "bg-yellow-500", icono: <FaExclamationTriangle /> }
    ];

    // Lógica para Profesor
    useEffect(() => {
        if (rol === 'profesor') {
            fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php?clases', {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            })
                .then(res => res.json())
                .then(data => setClases(data.clases));
        }
        if (rol === 'admin') {
            fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php?profesores', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            })
                .then(res => res.json())
                .then(data => setProfesores(data.profesores || []));
        }
    }, [rol]);

    const cargarAlumnos = useCallback(async () => {
        try {
            const token = localStorage.getItem("token");
            const params = new URLSearchParams({
                tipo: filtros.tipo,
                curso: filtros.curso,
                clase: filtros.clase,
                fecha: fechaSeleccionada
            });

            const res = await fetch(
                `http://localhost/Schoolmatic/backend/api/apiAsistencia.php?${params}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (!res.ok) throw new Error("Error al cargar alumnos");
            const data = await res.json();

            setAlumnos(data.alumnos || []);

            // Inicializar asistencias pendientes con valores existentes
            const asistenciasIniciales = {};
            data.alumnos.forEach(alumno => {
                if (alumno.estado_existente) {
                    asistenciasIniciales[alumno.id] = alumno.estado_existente;
                }
            });
            setAsistenciasPendientes(asistenciasIniciales);

        } catch (err) {
            console.error("Error:", err);
            setAlumnos([]);
            setAsistenciasPendientes({});
        }
    }, [filtros.tipo, filtros.curso, filtros.clase, fechaSeleccionada]);

    useEffect(() => {
        if (filtros.tipo && filtros.curso && filtros.clase) {
            cargarAlumnos();
        } else {
            setAlumnos([]);
            setAsistenciasPendientes({});
        }
    }, [filtros.tipo, filtros.curso, filtros.clase, fechaSeleccionada, cargarAlumnos]);

    // Lógica para Alumno
    useEffect(() => {
        if (rol === 'alumno') {
            fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php', {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            })
                .then(res => res.json())
                .then(data => setMisAsistencias(data.asistencias));
        }
    }, [rol]);

    const justificarFalta = async (asistenciaId, comentario) => {
        // Validar antes de enviar
        const nuevosErrores = validarJustificacionAlumno(comentario);
        if (Object.keys(nuevosErrores).length > 0) {
            setErroresJustificacion(prev => ({ ...prev, [asistenciaId]: nuevosErrores.comentario }));
            return;
        }

        const loadingToast = toast.loading('Enviando justificación...');
        try {
            const response = await fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    id: Number(asistenciaId),
                    comentario: comentario
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Error del servidor");

            const res = await fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php', {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            const newData = await res.json();

            setMisAsistencias(newData.asistencias || []);
            setErroresJustificacion(prev => ({ ...prev, [asistenciaId]: null }));

            toast.success('Falta justificada correctamente', {
                id: loadingToast,
                duration: 3000,
            });

        } catch (error) {
            console.error("Error:", error);
            toast.error(error.message || 'Error al justificar falta', {
                id: loadingToast,
                duration: 4000,
            });
        }
    };

    // Función para guardar asistencias con validación
    const handleGuardarAsistencias = async () => {
        // Validar antes de guardar
        const nuevosErrores = validarAsistenciaProfesor(asistenciasPendientes);
        setErroresProfesor(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            return;
        }

        const loadingToast = toast.loading('Guardando asistencias...');
        try {
            const token = localStorage.getItem("token");
            await Promise.all(
                Object.entries(asistenciasPendientes).map(([alumnoId, estado]) =>
                    fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            alumno_id: alumnoId,
                            fecha: fechaSeleccionada,
                            estado
                        })
                    })
                )
            );

            setAsistenciasPendientes({});
            cargarAlumnos();

            toast.success('Asistencias guardadas correctamente', {
                id: loadingToast,
                duration: 3000,
            });

        } catch (error) {
            toast.error(error.message || "Error al guardar asistencias", {
                id: loadingToast,
                duration: 4000,
            });
        }
    };

    return (
        <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 relative">
            <Toaster
                position="top-right"
                toastOptions={{
                    className: 'font-sans text-sm',
                    style: {
                        borderRadius: '8px',
                        background: '#f9fafb',
                        color: '#374151',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                        padding: '12px 16px',
                        border: '1px solid #e5e7eb'
                    },
                    success: {
                        iconTheme: {
                            primary: '#10B981',
                            secondary: '#fff',
                        },
                        style: {
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#EF4444',
                            secondary: '#fff',
                        },
                        style: {
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                        },
                    },
                    loading: {
                        iconTheme: {
                            primary: '#3B82F6',
                            secondary: '#fff',
                        },
                        style: {
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                        },
                    }
                }}
            />

            {rol === 'profesor' ? (
                <div className="max-w-4xl mx-auto">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl p-6 mb-8 shadow-xl">
                        <div className="flex items-center">
                            <FaUserGraduate className="text-3xl mr-3" />
                            <h1 className="text-3xl font-bold">Registro de Asistencia</h1>
                        </div>
                        <p className="mt-2 opacity-90">Registra la asistencia de tus estudiantes</p>
                    </div>

                    {/* Mostrar error general de profesor */}
                    {erroresProfesor.general && (
                        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
                            {erroresProfesor.general}
                        </div>
                    )}

                    <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            {/* Fecha */}
                            <div className="relative">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Fecha
                                </label>
                                <input
                                    type="date"
                                    value={fechaSeleccionada}
                                    onChange={e => setFechaSeleccionada(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {/* Tipo */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nivel educativo
                                </label>
                                <select
                                    onChange={e => setFiltros({ tipo: e.target.value, curso: "", clase: "" })}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Seleccione nivel</option>
                                    {[...new Set(clases.map(c => c.tipo_curso))].map(tipo => (
                                        <option key={tipo} value={tipo}>{tipo}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Curso */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Curso
                                </label>
                                <select
                                    onChange={e => setFiltros({ ...filtros, curso: e.target.value, clase: "" })}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                                    disabled={!filtros.tipo}
                                >
                                    <option value="">Seleccione curso</option>
                                    {[...new Set(
                                        clases
                                            .filter(c => c.tipo_curso === filtros.tipo)
                                            .map(c => c.curso)
                                    )].map(curso => (
                                        <option key={curso} value={curso}>{curso}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Clase */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Clase
                                </label>
                                <select
                                    onChange={e => setFiltros({ ...filtros, clase: e.target.value })}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                                    disabled={!filtros.curso}
                                >
                                    <option value="">Seleccione clase</option>
                                    {clases
                                        .filter(c =>
                                            c.tipo_curso === filtros.tipo &&
                                            c.curso === filtros.curso
                                        )
                                        .map(c => (
                                            <option key={c.clase} value={c.clase}>{c.clase}</option>
                                        ))}
                                </select>
                            </div>
                        </div>

                        {alumnos.length > 0 ? (
                            <>
                                <div className="space-y-3 mb-6">
                                    {alumnos.map((alumno) => (
                                        <div
                                            key={alumno.id}
                                            className="flex items-center justify-between bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                                        >
                                            <div className="flex items-center">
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

                                            <div className="flex gap-2">
                                                {estadosAsistencia.map((estado) => (
                                                    <button
                                                        key={estado.valor}
                                                        onClick={() => setAsistenciasPendientes(prev => ({
                                                            ...prev,
                                                            [alumno.id]: estado.valor
                                                        }))}
                                                        className={`flex items-center justify-center w-10 h-10 rounded-full text-white ${estado.color} ${
                                                            asistenciasPendientes[alumno.id] === estado.valor
                                                                ? 'ring-2 ring-offset-2 ring-blue-500 scale-110'
                                                                : 'opacity-80 hover:opacity-100'
                                                            } transition-all duration-200`}
                                                        title={estado.valor}
                                                    >
                                                        {estado.icono}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {Object.keys(asistenciasPendientes).length > 0 && (
                                    <div className="mt-6 flex justify-end">
                                        <button
                                            onClick={handleGuardarAsistencias}
                                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg 
                                                transition-colors duration-200 transform hover:scale-105 shadow-md
                                                flex items-center gap-2"
                                        >
                                            <FaSave className="text-lg" />
                                            Guardar Asistencias ({Object.keys(asistenciasPendientes).length})
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-12">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
                                    <FaUserGraduate className="text-blue-600 text-2xl" />
                                </div>
                                <h3 className="text-xl font-medium text-gray-900 mb-2">
                                    {filtros.tipo && filtros.curso && filtros.clase
                                        ? "No se encontraron alumnos"
                                        : "Seleccione un nivel, curso y clase"}
                                </h3>
                                <p className="text-gray-500">
                                    {filtros.tipo && filtros.curso && filtros.clase
                                        ? "No hay alumnos registrados en esta clase"
                                        : "Para ver la lista de alumnos, complete todos los filtros"}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            ) : rol === 'alumno' ? (
                <div className="max-w-3xl mx-auto">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl p-6 mb-8 shadow-xl">
                        <div className="flex items-center">
                            <FaUserGraduate className="text-3xl mr-3" />
                            <h1 className="text-3xl font-bold">Mis Faltas de Asistencia</h1>
                        </div>
                        <p className="mt-2 opacity-90">Consulta y justifica tus faltas de asistencia</p>
                    </div>

                    <div className="space-y-4">
                        {misAsistencias
                            .filter(a => a.estado !== 'Presente')
                            .map(asistencia => (
                                <div
                                    key={`asistencia-${asistencia.id}-${asistencia.fecha}`}
                                    className={`bg-white p-5 rounded-xl shadow-md border-l-4 ${asistencia.estado === 'Ausente' ? 'border-red-500' : 'border-yellow-500'} transition-transform hover:scale-[1.01]`}
                                >
                                    <div
                                        className="flex justify-between items-center cursor-pointer"
                                        onClick={() => setExpandedAsistencia(expandedAsistencia === asistencia.id ? null : asistencia.id)}
                                    >
                                        <div>
                                            <span className="text-gray-600 font-medium flex items-center">
                                                <FaCalendarAlt className="mr-2" />
                                                {new Date(asistencia.fecha).toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                            <span className={`ml-6 mt-1 px-3 py-1 rounded-full text-sm font-semibold inline-flex items-center ${asistencia.estado === 'Justificada' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                {asistencia.estado === 'Ausente' ? <FaTimes className="mr-1" /> : <FaExclamationTriangle className="mr-1" />}
                                                {asistencia.estado}
                                            </span>
                                        </div>
                                        <FaInfoCircle className={`text-gray-400 transition-transform ${expandedAsistencia === asistencia.id ? 'transform rotate-180' : ''}`} />
                                    </div>

                                    {expandedAsistencia === asistencia.id && (
                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            {asistencia.estado === 'Ausente' && !asistencia.comentario && (
                                                <form onSubmit={(e) => {
                                                    e.preventDefault();
                                                    const comentario = e.target.comentario.value.trim();
                                                    justificarFalta(asistencia.id, comentario);
                                                }}>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Justificación
                                                    </label>
                                                    <textarea
                                                        name="comentario"
                                                        placeholder="Explica el motivo de tu falta..."
                                                        className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        rows="3"
                                                    />
                                                    {erroresJustificacion[asistencia.id] && (
                                                        <p className="mt-1 text-sm text-red-600">{erroresJustificacion[asistencia.id]}</p>
                                                    )}
                                                    <div className="mt-3 flex justify-end">
                                                        <button
                                                            type="submit"
                                                            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg 
                                                                transition-colors flex items-center gap-2"
                                                        >
                                                            <FaEdit />
                                                            Enviar Justificación
                                                        </button>
                                                    </div>
                                                </form>
                                            )}

                                            {asistencia.comentario && (
                                                <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                                                    <p className="text-sm text-gray-700 font-medium mb-1">
                                                        Justificación enviada:
                                                    </p>
                                                    <p className="text-gray-600">
                                                        {asistencia.comentario}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}

                        {misAsistencias.filter(a => a.estado !== 'Presente').length === 0 && (
                            <div className="text-center py-12 bg-white rounded-xl shadow-md">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                                    <FaCheck className="text-green-600 text-2xl" />
                                </div>
                                <h3 className="text-xl font-medium text-gray-900 mb-2">
                                    ¡Perfecto! No tienes faltas de asistencia
                                </h3>
                                <p className="text-gray-500">
                                    Has mantenido una asistencia impecable hasta ahora
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            ) : rol === 'admin' ? (
                <div className="max-w-3xl mx-auto">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl p-6 mb-8 shadow-xl">
                        <div className="flex items-center">
                            <FaChalkboardTeacher className="text-3xl mr-3" />
                            <h1 className="text-3xl font-bold">Asignar Clase a Profesor</h1>
                        </div>
                        <p className="mt-2 opacity-90">Asigna grupos de estudiantes a profesores</p>
                    </div>

                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();

                            // Validar antes de enviar
                            const nuevosErrores = validarAsignacionAdmin(filtros);
                            setErroresAdmin(nuevosErrores);

                            if (Object.keys(nuevosErrores).length > 0) {
                                return;
                            }

                            const loadingToast = toast.loading('Asignando clase...');
                            try {
                                const res = await fetch("http://localhost/Schoolmatic/backend/api/apiAsistencia.php", {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json",
                                        Authorization: `Bearer ${localStorage.getItem("token")}`
                                    },
                                    body: JSON.stringify({
                                        id_profesor: filtros.id_profesor,
                                        tipo_curso: filtros.tipo,
                                        curso: filtros.curso,
                                        clase: filtros.clase
                                    })
                                });
                                const data = await res.json();
                                if (data.success) {
                                    toast.success("Clase asignada correctamente", {
                                        id: loadingToast,
                                        duration: 3000,
                                    });
                                    setFiltros({ id_profesor: "", tipo: "", curso: "", clase: "" });
                                } else {
                                    toast.error(data.error || "Error al asignar clase", {
                                        id: loadingToast,
                                        duration: 4000,
                                    });
                                }
                            } catch (err) {
                                console.error(err);
                                toast.error("Error al enviar el formulario", {
                                    id: loadingToast,
                                    duration: 4000,
                                });
                            }
                        }}
                        className="bg-white rounded-xl shadow-md p-6"
                    >
                        <div className="space-y-5">
                            {/* Select Profesor */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Seleccionar profesor
                                </label>
                                <div className="relative">
                                    <select
                                        className={`w-full p-3 border ${erroresAdmin.id_profesor ? "border-red-500" : "border-gray-300"} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none`}
                                        value={filtros.id_profesor || ""}
                                        onChange={e => setFiltros({ ...filtros, id_profesor: e.target.value })}
                                    >
                                        <option value="">-- Elige un profesor --</option>
                                        {profesores.map(p => (
                                            <option key={p.id} value={p.id} className="p-2">
                                                {p.nombre} {p.apellidos}
                                            </option>
                                        ))}
                                    </select>
                                    <FaChalkboardTeacher className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                                {erroresAdmin.id_profesor && (
                                    <p className="mt-1 text-sm text-red-600">{erroresAdmin.id_profesor}</p>
                                )}
                            </div>

                            {/* Select Tipo */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nivel educativo
                                </label>
                                <div className="relative">
                                    <select
                                        className={`w-full p-3 border ${erroresAdmin.tipo ? "border-red-500" : "border-gray-300"} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none`}
                                        value={filtros.tipo}
                                        onChange={e => setFiltros({ ...filtros, tipo: e.target.value })}
                                    >
                                        <option value="">-- Selecciona un nivel --</option>
                                        <option value="Primaria" className="p-2">Primaria</option>
                                        <option value="ESO" className="p-2">ESO</option>
                                        <option value="Bachillerato" className="p-2">Bachillerato</option>
                                    </select>
                                    <FaUserGraduate className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                                {erroresAdmin.tipo && (
                                    <p className="mt-1 text-sm text-red-600">{erroresAdmin.tipo}</p>
                                )}
                            </div>

                            {/* Select Curso */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Curso
                                </label>
                                <div className="relative">
                                    <select
                                        className={`w-full p-3 border ${erroresAdmin.curso ? "border-red-500" : "border-gray-300"} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none disabled:opacity-50`}
                                        value={filtros.curso}
                                        onChange={e => setFiltros({ ...filtros, curso: e.target.value, clase: "" })}
                                        disabled={!filtros.tipo}
                                    >
                                        <option value="">-- Selecciona un curso --</option>
                                        {filtros.tipo && cursosPorTipo[filtros.tipo]?.map(curso => (
                                            <option key={curso} value={curso} className="p-2">{curso}</option>
                                        ))}
                                    </select>
                                    <FaBook className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                                {erroresAdmin.curso && (
                                    <p className="mt-1 text-sm text-red-600">{erroresAdmin.curso}</p>
                                )}
                            </div>

                            {/* Select Clase */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Clase
                                </label>
                                <div className="relative">
                                    <select
                                        className={`w-full p-3 border ${erroresAdmin.clase ? "border-red-500" : "border-gray-300"} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none disabled:opacity-50`}
                                        value={filtros.clase}
                                        onChange={e => setFiltros({ ...filtros, clase: e.target.value })}
                                        disabled={!filtros.curso}
                                    >
                                        <option value="">-- Selecciona una Clase --</option>
                                        {clasesDisponibles.map(clase => (
                                            <option key={clase} value={clase} className="p-2">Clase {clase}</option>
                                        ))}
                                    </select>
                                    <FaPlus className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                                {erroresAdmin.clase && (
                                    <p className="mt-1 text-sm text-red-600">{erroresAdmin.clase}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 flex justify-center">
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg 
                                    transition-colors duration-200 transform hover:scale-105 shadow-md
                                    flex items-center gap-2"
                            >
                                <FaSave className="text-lg" />
                                Confirmar Asignación
                            </button>
                        </div>
                    </form>
                </div>
            ) : null}
        </div>
    );
};

export default Asistencia;