import { useEffect, useState } from "react";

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
                    alert(error.message);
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

    const guardarNotas = () => {
        const notasArray = Object.entries(notasTemporales)
            .filter(([nota]) => nota !== "")
            .map(([id_alumno, nota]) => ({
                id_alumno: parseInt(id_alumno),
                nota: parseFloat(nota)
            }));

        fetch('http://localhost/Schoolmatic/backend/api/apiNotas.php', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({
                trimestre: filtros.trimestre,
                notas: notasArray
            })
        })
            .then(res => {
                if (!res.ok) throw new Error("Error al guardar notas");
                return res.json();
            })
            .then(data => {
                alert(data.mensaje);
                // Recargar datos actualizados
                const params = new URLSearchParams(filtros);
                fetch(`http://localhost/Schoolmatic/backend/api/apiNotas.php?${params}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                })
                    .then(res => res.json())
                    .then(data => {
                        const nuevasNotas = {};
                        data.alumnos?.forEach(alumno => {
                            nuevasNotas[alumno.id] = alumno.nota?.toString() || "";
                        });
                        setNotasTemporales(nuevasNotas);
                    });
            })
            .catch(err => {
                alert(err.message);
                console.error("Error:", err);
            });
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">
                Registro de Calificaciones - {materiaProfesor}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <select
                    value={filtros.tipo}
                    onChange={e => setFiltros(prev => ({
                        ...prev,
                        tipo: e.target.value,
                        curso: "",
                        clase: ""
                    }))}
                    className="p-2 border rounded"
                >
                    <option value="">Nivel Educativo</option>
                    {[...new Set(clases.map(c => c.tipo_curso))].map(tipo => (
                        <option key={tipo} value={tipo}>{tipo}</option>
                    ))}
                </select>

                <select
                    value={filtros.curso}
                    onChange={e => setFiltros(prev => ({
                        ...prev,
                        curso: e.target.value,
                        clase: ""
                    }))}
                    className="p-2 border rounded"
                    disabled={!filtros.tipo}
                >
                    <option value="">Curso</option>
                    {clases
                        .filter(c => c.tipo_curso === filtros.tipo)
                        .map(c => (
                            <option key={c.curso} value={c.curso}>{c.curso}</option>
                        ))}
                </select>

                <select
                    value={filtros.clase}
                    onChange={e => setFiltros(prev => ({
                        ...prev,
                        clase: e.target.value
                    }))}
                    className="p-2 border rounded"
                    disabled={!filtros.curso}
                >
                    <option value="">Clase</option>
                    {clases
                        .filter(c => c.tipo_curso === filtros.tipo && c.curso === filtros.curso)
                        .map(c => (
                            <option key={c.clase} value={c.clase}>{c.clase}</option>
                        ))}
                </select>

                <select
                    value={filtros.trimestre}
                    onChange={e => setFiltros(prev => ({
                        ...prev,
                        trimestre: e.target.value
                    }))}
                    className="p-2 border rounded"
                >
                    <option value="1">1er Trimestre</option>
                    <option value="2">2do Trimestre</option>
                    <option value="3">3er Trimestre</option>
                </select>
            </div>

            {isLoading ? (
                <p className="text-center text-gray-500">Cargando alumnos...</p>
            ) : alumnos.length > 0 ? (
                <div className="space-y-4">
                    {alumnos.map(alumno => (
                        <div key={alumno.id} className="flex items-center justify-between bg-white p-4 rounded shadow">
                            <span>{alumno.nombre} {alumno.apellidos}</span>
                            <input
                                type="number"
                                step="0.1"
                                min="0"
                                max="10"
                                value={notasTemporales[alumno.id] || ""}
                                onChange={(e) => handleNotaChange(alumno.id, e.target.value)}
                                className="w-24 p-2 border rounded"
                                placeholder="0-10"
                            />
                        </div>
                    ))}
                    <button
                        onClick={guardarNotas}
                        className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                    >
                        Guardar Todas las Notas
                    </button>
                </div>
            ) : (
                <div className="text-center p-8 bg-gray-50 rounded-lg">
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
                            {filtros.tipo ? "No hay alumnos en esta clase" : "Selecciona los filtros para ver los alumnos"}
                        </h3>
                        <p className="mt-1 text-gray-500">
                            {filtros.tipo ? "Verifica los filtros seleccionados" : "Completa los filtros para ver los alumnos"}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notas;