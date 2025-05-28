import { useEffect, useState, useCallback } from "react";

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

    const cursosPorTipo = {
        "Primaria": ["1º", "2º", "3º", "4º", "5º", "6º"],
        "ESO": ["1º", "2º", "3º", "4º"],
        "Bachillerato": ["1º", "2º"]
    };

    const clasesDisponibles = ["A", "B", "C", "D"];


    // Lógica para Profesor
    useEffect(() => {
        if (rol === 'profesor') {
            // Obtener clases asignadas al profesor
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
                clase: filtros.clase
            });

            const res = await fetch(
                `http://localhost/Schoolmatic/backend/api/apiAsistencia.php?${params}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (!res.ok) throw new Error("Error al cargar alumnos");
            const data = await res.json();

            setAlumnos(data.alumnos || []); // Asegurar array vacío si no hay datos
        } catch (err) {
            console.error("Error:", err);
            setAlumnos([]); // Limpiar lista en caso de error
        }
    }, [filtros.tipo, filtros.curso, filtros.clase]);

    useEffect(() => {
        if (filtros.tipo && filtros.curso && filtros.clase) {
            cargarAlumnos();
        } else {
            setAlumnos([]); // Limpiar si faltan filtros
        }
    }, [filtros.tipo, filtros.curso, filtros.clase, cargarAlumnos]);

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

            // Recargar las asistencias del alumno
            const res = await fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php', {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            const newData = await res.json();

            // Actualizar el estado con los nuevos datos
            setMisAsistencias(newData.asistencias || []);

        } catch (error) {
            console.error("Error:", error);
            alert(error.message);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {rol === 'profesor' ? (
                <>
                    <h2 className="text-3xl font-bold mb-6">Registro de Asistencia</h2>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {/* Tipo */}
                        <select
                            onChange={e => setFiltros({ tipo: e.target.value, curso: "", clase: "" })}
                            className="p-2 border rounded"
                        >
                            <option value="">Seleccione tipo</option>
                            {[...new Set(clases.map(c => c.tipo_curso))].map(tipo => (
                                <option key={tipo} value={tipo}>{tipo}</option>
                            ))}
                        </select>

                        {/* Curso */}
                        <select
                            onChange={e => setFiltros({ ...filtros, curso: e.target.value, clase: "" })}
                            className="p-2 border rounded"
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

                        {/* Clase */}
                        <select
                            onChange={e => setFiltros({ ...filtros, clase: e.target.value })}
                            className="p-2 border rounded"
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

                    <div className="space-y-4">
                        {alumnos.map((alumno) => (
                            <div key={alumno.id} className="flex items-center justify-between bg-white p-4 rounded shadow">
                                <span>{alumno.nombre} {alumno.apellidos}</span>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setAsistenciasPendientes(prev => ({
                                            ...prev,
                                            [alumno.id]: 'Presente'
                                        }))}
                                        className={`px-4 py-2 rounded ${asistenciasPendientes[alumno.id] === 'Presente'
                                            ? 'bg-green-500 text-white'
                                            : 'bg-gray-200'
                                            }`}
                                    >
                                        Presente
                                    </button>

                                    <button
                                        onClick={() => setAsistenciasPendientes(prev => ({
                                            ...prev,
                                            [alumno.id]: 'Ausente'
                                        }))}
                                        className={`px-4 py-2 rounded ${asistenciasPendientes[alumno.id] === 'Ausente'
                                            ? 'bg-red-500 text-white'
                                            : 'bg-gray-200'
                                            }`}
                                    >
                                        Ausente
                                    </button>
                                    <button
                                        onClick={() => setAsistenciasPendientes(prev => ({
                                            ...prev,
                                            [alumno.id]: 'Justificada'
                                        }))}
                                        className={`px-4 py-2 rounded ${asistenciasPendientes[alumno.id] === 'Justificada'
                                            ? 'bg-yellow-500 text-white'
                                            : 'bg-gray-200'
                                            }`}
                                    >
                                        Justificada
                                    </button>
                                </div>
                            </div>
                        ))}

                        {Object.keys(asistenciasPendientes).length > 0 && (
                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={async () => {
                                        try {
                                            const token = localStorage.getItem("token");
                                            const fechaActual = new Date().toISOString().split('T')[0];

                                            // Enviar todas las asistencias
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
                                                            fecha: fechaActual,
                                                            estado
                                                        })
                                                    })
                                                ));

                                            // Actualizar la UI
                                            setAsistenciasPendientes({});
                                            cargarAlumnos();
                                            alert("Asistencias guardadas correctamente");

                                        } catch (error) {
                                            alert(error);
                                        }
                                    }}
                                    className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
                                >
                                    Guardar Asistencias ({Object.keys(asistenciasPendientes).length})
                                </button>
                            </div>
                        )}
                    </div>
                </>
            ) : rol === 'alumno' ? (
                <>
                    <h2 className="text-3xl font-bold mb-6 text-gray-800">Mis Faltas de Asistencia</h2>
                    <div className="space-y-4">
                        {misAsistencias
                            .filter(a => a.estado !== 'Presente')
                            .map(asistencia => (
                                <div key={`asistencia-${asistencia.id}-${asistencia.fecha}`} className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-500 hover:shadow-lg transition-shadow">
                                    <div className="flex justify-between items-center mb-2">
                                        <div>
                                            <span className="text-gray-600 font-medium">
                                                {new Date(asistencia.fecha).toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                            <span className={`ml-4 px-2 py-1 rounded text-sm font-semibold ${asistencia.estado === 'Justificada' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                                {asistencia.estado}
                                            </span>
                                        </div>
                                    </div>
                                    {asistencia.estado === 'Ausente' && (

                                        <div className="mt-3">
                                            <form onSubmit={(e) => {
                                                e.preventDefault();
                                                const comentario = e.target.comentario.value.trim();
                                                if (comentario) {
                                                    justificarFalta(asistencia.id, comentario);
                                                    e.target.reset();
                                                }
                                            }}>
                                                <textarea
                                                    name="comentario"
                                                    placeholder="Escribe tu justificación..."
                                                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                    rows="2"
                                                    required
                                                />
                                                <div className="mt-2 flex justify-end gap-2">
                                                    <button
                                                        type="submit"
                                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                                    >
                                                        Enviar Justificación
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    )}

                                    {asistencia.comentario && (
                                        <div className="mt-2 p-2 bg-gray-50 rounded-md border border-gray-200">
                                            <p className="text-sm text-gray-600">
                                                <span className="font-semibold">Justificación:</span> {asistencia.comentario}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}

                        {misAsistencias.filter(a => a.estado !== 'Presente').length === 0 && (
                            <div className="text-center py-6 text-gray-500">
                                ¡Perfecto! No tienes faltas de asistencia.
                            </div>
                        )}
                    </div>
                </>
            ) : rol === 'admin' ? (
                <>
                    <h2 className="text-3xl font-bold mb-6">Asignar Clase a Profesor</h2>
                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();
                            try {
                                const res = await fetch("http://localhost/Schoolmatic/backend/api/apiAsistencia.php", {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json",
                                        Authorization: `Bearer ${localStorage.getItem("token")}`
                                    },
                                    body: JSON.stringify({ // Campos corregidos
                                        id_profesor: filtros.id_profesor,
                                        tipo_curso: filtros.tipo, // Clave cambiada a "tipo_curso"
                                        curso: filtros.curso,
                                        clase: filtros.clase
                                    })
                                });
                                const data = await res.json();
                                if (data.success) {
                                    alert("Clase asignada correctamente");
                                    setFiltros({ id_profesor: "", tipo: "", curso: "", clase: "" });
                                } else {
                                    alert(data.error || "Error al asignar clase");
                                }
                            } catch (err) {
                                console.error(err);
                                alert("Error al enviar el formulario");
                            }
                        }}
                    >
                        <div className="space-y-4">
                            {/* Select Profesor */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Seleccionar profesor
                                </label>
                                <select
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    value={filtros.id_profesor || ""}
                                    onChange={e => setFiltros({ ...filtros, id_profesor: e.target.value })}
                                    required
                                >
                                    <option value="">-- Elige un profesor --</option>
                                    {profesores.map(p => (
                                        <option key={p.id} value={p.id} className="p-2">
                                            {p.nombre} {p.apellidos}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Select Tipo */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Nivel educativo
                                </label>
                                <select
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    value={filtros.tipo}
                                    onChange={e => setFiltros({ ...filtros, tipo: e.target.value })}
                                    required
                                >
                                    <option value="">-- Selecciona un nivel --</option>
                                    <option value="Primaria" className="p-2">Primaria</option>
                                    <option value="ESO" className="p-2">ESO</option>
                                    <option value="Bachillerato" className="p-2">Bachillerato</option>
                                </select>
                            </div>

                            {/* Select Curso */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Curso
                                </label>
                                <select
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50"
                                    value={filtros.curso}
                                    onChange={e => setFiltros({ ...filtros, curso: e.target.value, clase: "" })}
                                    required
                                    disabled={!filtros.tipo}
                                >
                                    <option value="">-- Selecciona un curso --</option>
                                    {filtros.tipo && cursosPorTipo[filtros.tipo]?.map(curso => (
                                        <option key={curso} value={curso} className="p-2">{curso}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Select Clase */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Clase
                                </label>
                                <select
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50"
                                    value={filtros.clase}
                                    onChange={e => setFiltros({ ...filtros, clase: e.target.value })}
                                    required
                                    disabled={!filtros.curso}
                                >
                                    <option value="">-- Selecciona una Clase --</option>
                                    {clasesDisponibles.map(clase => (
                                        <option key={clase} value={clase} className="p-2">Clase {clase}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                                <div className="mt-8 flex justify-center"> {/* Contenedor nuevo */}
                                    <button
                                        type="submit"
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg 
                          transition-colors duration-200 transform hover:scale-105 shadow-md
                          flex items-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        Confirmar Asignación
                                    </button>
                                </div>
                    </form>
                </>
            ) : null}
        </div>
    );
};

export default Asistencia;