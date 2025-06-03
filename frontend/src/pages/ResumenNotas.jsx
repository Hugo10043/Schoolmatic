// src/components/ResumenNotas.jsx
import { useEffect, useState, useCallback } from "react";
import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

// Registrar componentes de Chart.js
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const ResumenNotas = () => {
    const [datos, setDatos] = useState([]);
    const [trimestre, setTrimestre] = useState('1');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filtroCurso, setFiltroCurso] = useState('');
    const [rol, setRol] = useState('');
    const [materiaProfesor, setMateriaProfesor] = useState('');

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setRol(payload.rol);
            } catch (error) {
                console.error("Error decodificando token", error);
            }
        }
    }, []);

    const cargarDatos = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("token");
            const url = `http://localhost/Schoolmatic/backend/api/apiNotas.php?resumen=medias&trimestre=${trimestre}`;
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const text = await res.text();
            if (!text) {
                setDatos([]);
                return;
            }

            const data = JSON.parse(text);
            setDatos(data);

            // Si es profesor, obtener su materia del primer curso
            if (rol === 'profesor' && data.length > 0) {
                const materias = Object.keys(data[0].materias);
                if (materias.length > 0) {
                    setMateriaProfesor(materias[0]);
                }
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [trimestre, rol]);

    // Cargar datos automáticamente al cambiar el trimestre
    useEffect(() => {
        if (rol) { // Solo cargar si tenemos el rol
            cargarDatos();
        }
    }, [cargarDatos, trimestre, rol]);

    // Preparar datos para el gráfico
    const prepararDatosGrafico = () => {
        const datosFiltrados = filtroCurso
            ? datos.filter(curso =>
                `${curso.tipo}-${curso.curso}-${curso.clase}` === filtroCurso)
            : datos;

        // Modo profesor: solo 1 materia
        if (rol === 'profesor') {
            return {
                labels: datosFiltrados.map(curso =>
                    `${curso.tipo} ${curso.curso} ${curso.clase}`
                ),
                datasets: [{
                    label: materiaProfesor,
                    data: datosFiltrados.map(curso =>
                        curso.materias[materiaProfesor] || 0
                    ),
                    backgroundColor: 'rgba(54, 162, 235, 0.7)'
                }]
            };
        }
        // Modo admin: todas las materias
        else {
            const materias = new Set();
            datosFiltrados.forEach(curso => {
                Object.keys(curso.materias).forEach(materia => {
                    materias.add(materia);
                });
            });

            const datasets = [];
            const colores = [
                'rgba(255, 99, 132, 0.7)',
                'rgba(54, 162, 235, 0.7)',
                'rgba(255, 206, 86, 0.7)',
                'rgba(75, 192, 192, 0.7)',
                'rgba(153, 102, 255, 0.7)',
                'rgba(255, 159, 64, 0.7)'
            ];

            let colorIndex = 0;
            materias.forEach(materia => {
                datasets.push({
                    label: materia,
                    data: datosFiltrados.map(curso => curso.materias[materia] || 0),
                    backgroundColor: colores[colorIndex % colores.length]
                });
                colorIndex++;
            });

            return {
                labels: datosFiltrados.map(curso =>
                    `${curso.tipo} ${curso.curso} ${curso.clase}`
                ),
                datasets
            };
        }
    };
    const chartData = prepararDatosGrafico();

    // Título dinámico
    const tituloGrafico = rol === 'profesor'
        ? `Media de ${materiaProfesor} - Trimestre ${trimestre}`
        : `Medias de Notas - Trimestre ${trimestre}`;

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: tituloGrafico,
                font: { size: 16 }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 10,
                title: { display: true, text: 'Calificación Media' }
            }
        }
    };

    // Obtener lista única de cursos para el filtro
    const cursosUnicos = datos.map(curso => ({
        id: `${curso.tipo}-${curso.curso}-${curso.clase}`,
        nombre: `${curso.tipo} ${curso.curso} ${curso.clase}`
    })).filter((curso, index, self) =>
        index === self.findIndex(c => c.id === curso.id)
    );

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <p className="text-sm text-red-700">
                            {error}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
                    <h1 className="text-3xl font-bold text-white">
                        {rol === 'profesor' ? `Resumen de ${materiaProfesor}` : 'Resumen de Medias de Notas'}
                    </h1>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {/* Selector de trimestre */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl shadow-md border border-blue-100">
                            <label htmlFor="trimestre" className="text-lg font-bold text-blue-800 mb-3 flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                                </svg>
                                Seleccionar Trimestre
                            </label>
                            <select
                                id="trimestre"
                                value={trimestre}
                                onChange={(e) => setTrimestre(e.target.value)}
                                className="block w-full pl-3 pr-10 py-3 text-base bg-white border-2 border-blue-400 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                            >
                                <option value="1">1er Trimestre</option>
                                <option value="2">2do Trimestre</option>
                                <option value="3">3er Trimestre</option>
                            </select>
                        </div>

                        {/* Filtro de curso solo para admin */}
                        {rol === 'admin' && (
                            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-5 rounded-xl shadow-md border border-purple-100">
                                <label htmlFor="curso" className="text-lg font-bold text-purple-800 mb-3 flex items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-purple-600" viewBox="0 0 20 20" fill="currentColor">
                                        <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                                    </svg>
                                    Filtrar por Curso
                                </label>
                                <select
                                    id="curso"
                                    value={filtroCurso}
                                    onChange={(e) => setFiltroCurso(e.target.value)}
                                    className="block w-full pl-3 pr-10 py-3 text-base bg-white border-2 border-purple-400 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200"
                                >
                                    <option value="">Todos los cursos</option>
                                    {cursosUnicos.map((curso, index) => (
                                        <option key={index} value={curso.id}>
                                            {curso.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {datos.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-medium text-gray-900">No hay datos disponibles</h3>
                            <p className="mt-1 text-gray-500">No se encontraron medias de notas para el trimestre seleccionado.</p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <h2 className="text-xl font-bold text-gray-800 mb-4">
                                    {rol === 'profesor' ? 'Media de la asignatura' : 'Gráfico de Medias'}
                                </h2>
                                <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                                    <Bar data={chartData} options={chartOptions} />
                                </div>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-gray-800 mb-4">Detalle por Cursos</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {datos.map((curso, index) => (
                                        <div key={index} className="bg-white rounded-lg p-5 border-2 border-blue-100 shadow-lg hover:shadow-xl transition-shadow duration-300">
                                            <h3 className="text-lg font-bold text-blue-800 mb-3 border-b-2 border-blue-100 pb-2">
                                                {curso.tipo} {curso.curso} {curso.clase}
                                            </h3>

                                            <div className="space-y-3">
                                                {rol === 'profesor' ? (
                                                    <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                                        <span className="text-gray-700 font-medium">{materiaProfesor}</span>
                                                        <span className={`px-3 py-1 font-bold rounded-full text-white ${curso.materias[materiaProfesor] >= 9
                                                                ? 'bg-emerald-600'
                                                                : curso.materias[materiaProfesor] >= 7
                                                                    ? 'bg-green-600'
                                                                    : curso.materias[materiaProfesor] >= 5
                                                                        ? 'bg-amber-500'
                                                                        : 'bg-red-500'
                                                            }`}>
                                                            {parseFloat(curso.materias[materiaProfesor] || 0).toFixed(2)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    Object.entries(curso.materias).map(([materia, media], idx) => (
                                                        <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                                            <span className="text-gray-700 font-medium">{materia}</span>
                                                            <span className={`px-3 py-1 font-bold rounded-full text-white ${media >= 9
                                                                    ? 'bg-emerald-600'
                                                                    : media >= 7
                                                                        ? 'bg-green-600'
                                                                        : media >= 5
                                                                            ? 'bg-amber-500'
                                                                            : 'bg-red-500'
                                                                }`}>
                                                                {parseFloat(media).toFixed(2)}
                                                            </span>
                                                        </div>
                                                    ))
                                                )}
                                            </div>

                                            {rol === 'admin' && (() => {
                                                const medias = Object.values(curso.materias)
                                                    .map(media => parseFloat(media))
                                                    .filter(media => !isNaN(media));

                                                const promedio = medias.length > 0
                                                    ? (medias.reduce((sum, media) => sum + media, 0) / medias.length).toFixed(2)
                                                    : 'N/A';

                                                return (
                                                    <div className="mt-4 pt-3 border-t-2 border-blue-100">
                                                        <div className="flex justify-between font-bold text-lg">
                                                            <span className="text-gray-700">Promedio General:</span>
                                                            <span className="text-blue-700">{promedio}</span>
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResumenNotas;