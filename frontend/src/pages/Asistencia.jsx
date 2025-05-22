import { useEffect, useState, useCallback } from "react";

const Asistencia = () => {
    const [rol] = useState(localStorage.getItem("rol"));
    const [clases, setClases] = useState([]);
    const [alumnos, setAlumnos] = useState([]);
    const [filtros, setFiltros] = useState({ tipo: "", curso: "", clase: "" });
    const [misAsistencias, setMisAsistencias] = useState([]);
    const [asistenciasPendientes, setAsistenciasPendientes] = useState({});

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
        await fetch('http://localhost/Schoolmatic/backend/api/apiAsistencia.php', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({ id: asistenciaId, comentario })
        });
        setMisAsistencias(misAsistencias.map(a =>
            a.id === asistenciaId ? { ...a, estado: 'justificado', comentario } : a
        ));
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {rol === 'profesor' ? (
                <>
                    <h2 className="text-3xl font-bold mb-6">Registro de Asistencia</h2>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <select
                            onChange={e => setFiltros({ ...filtros, tipo: e.target.value })}
                            className="p-2 border rounded"
                        >
                            <option value="">Seleccione tipo</option>
                            <option>ESO</option>
                            <option>Bachillerato</option>
                        </select>
                        <select
                            onChange={e => setFiltros({ ...filtros, curso: e.target.value })}
                            className="p-2 border rounded"
                        >
                            <option value="">Seleccione curso</option>
                            {clases.filter(c => c.tipo_curso === filtros.tipo).map(c => (
                                <option key={c.curso} value={c.curso}>{c.curso}</option>
                            ))}
                        </select>
                        <select
                            onChange={e => setFiltros({ ...filtros, clase: e.target.value })}
                            className="p-2 border rounded"
                        >
                            <option value="">Seleccione clase</option>
                            {clases.filter(c => c.curso === filtros.curso).map(c => (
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
                                            [alumno.id]: 'presente'
                                        }))}
                                        className={`px-4 py-2 rounded ${asistenciasPendientes[alumno.id] === 'presente'
                                                ? 'bg-green-500 text-white'
                                                : 'bg-gray-200'
                                            }`}
                                    >
                                        Presente
                                    </button>

                                    <button
                                        onClick={() => setAsistenciasPendientes(prev => ({
                                            ...prev,
                                            [alumno.id]: 'ausente'
                                        }))}
                                        className={`px-4 py-2 rounded ${asistenciasPendientes[alumno.id] === 'ausente'
                                                ? 'bg-red-500 text-white'
                                                : 'bg-gray-200'
                                            }`}
                                    >
                                        Ausente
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
                    <h2 className="text-3xl font-bold mb-6">Mis Asistencias</h2>
                    <div className="space-y-4">
                        {misAsistencias.map(asistencia => (
                            <div key={asistencia.id} className="bg-white p-4 rounded shadow">
                                <div className="flex justify-between">
                                    <span>{new Date(asistencia.fecha).toLocaleDateString()}</span>
                                    <span className={`font-bold ${asistencia.estado === 'presente' ? 'text-green-500' : 'text-red-500'}`}>
                                        {asistencia.estado}
                                    </span>
                                </div>
                                {asistencia.estado !== 'presente' && (
                                    <div className="mt-2">
                                        <input
                                            type="text"
                                            placeholder="Justificación"
                                            className="p-2 border rounded w-full"
                                            onBlur={e => justificarFalta(asistencia.id, e.target.value)}
                                            defaultValue={asistencia.comentario}
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default Asistencia;