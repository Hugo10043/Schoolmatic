// src/components/BoletinNotas.jsx
import { useEffect, useState } from "react";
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

const BoletinNotas = () => {
    const [datos, setDatos] = useState(null);
    const [notas, setNotas] = useState([]);
    const [promedios, setPromedios] = useState({ q1: 0, q2: 0, q3: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch('http://localhost/Schoolmatic/backend/api/apiNotas.php', {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!res.ok) {
                    throw new Error("Error al cargar las notas");
                }

                const data = await res.json();
                setDatos(data);

                // Transformar los datos a la estructura necesaria
                const materias = {};

                data.notas.forEach(nota => {
                    if (!materias[nota.materia]) {
                        materias[nota.materia] = {
                            materia: nota.materia,
                            q1: null,
                            q2: null,
                            q3: null,
                            profesores: []
                        };
                    }

                    // Agregar nota al trimestre correspondiente
                    if (nota.trimestre === '1') {
                        materias[nota.materia].q1 = parseFloat(nota.nota);
                    } else if (nota.trimestre === '2') {
                        materias[nota.materia].q2 = parseFloat(nota.nota);
                    } else if (nota.trimestre === '3') {
                        materias[nota.materia].q3 = parseFloat(nota.nota);
                    }

                    // Agregar profesor si no existe
                    const profesor = `${nota.profesor_nombre} ${nota.profesor_apellidos}`;
                    if (!materias[nota.materia].profesores.includes(profesor)) {
                        materias[nota.materia].profesores.push(profesor);
                    }
                });

                const notasTransformadas = Object.values(materias);
                setNotas(notasTransformadas);

                // Calcular promedios
                const promediosCalculados = { q1: 0, q2: 0, q3: 0 };
                let countQ1 = 0, countQ2 = 0, countQ3 = 0;

                notasTransformadas.forEach(materia => {
                    if (materia.q1 !== null) {
                        promediosCalculados.q1 += materia.q1;
                        countQ1++;
                    }
                    if (materia.q2 !== null) {
                        promediosCalculados.q2 += materia.q2;
                        countQ2++;
                    }
                    if (materia.q3 !== null) {
                        promediosCalculados.q3 += materia.q3;
                        countQ3++;
                    }
                });

                promediosCalculados.q1 = countQ1 > 0 ? promediosCalculados.q1 / countQ1 : 0;
                promediosCalculados.q2 = countQ2 > 0 ? promediosCalculados.q2 / countQ2 : 0;
                promediosCalculados.q3 = countQ3 > 0 ? promediosCalculados.q3 / countQ3 : 0;

                setPromedios(promediosCalculados);

            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        cargarDatos();
    }, []);

    // Datos para el gráfico de barras
    const chartData = {
        labels: notas.map(item => item.materia),
        datasets: [
            {
                label: '1er Trimestre',
                data: notas.map(item => item.q1),
                backgroundColor: 'rgba(75, 192, 192, 0.7)',
            },
            {
                label: '2do Trimestre',
                data: notas.map(item => item.q2),
                backgroundColor: 'rgba(153, 102, 255, 0.7)',
            },
            {
                label: '3er Trimestre',
                data: notas.map(item => item.q3),
                backgroundColor: 'rgba(255, 159, 64, 0.7)',
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Rendimiento por Materia',
                font: {
                    size: 16
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 10,
                title: {
                    display: true,
                    text: 'Calificación'
                }
            }
        }
    };

    // Función para determinar el color según la nota
    const getNotaColor = (nota) => {
        if (nota === null) return "bg-gray-100 text-gray-800";
        if (nota >= 9) return "bg-emerald-100 text-emerald-800";
        if (nota >= 7) return "bg-green-100 text-green-800";
        if (nota >= 5) return "bg-amber-100 text-amber-800";
        return "bg-red-100 text-red-800";
    };

    // Función para determinar el estado del rendimiento
    const getRendimiento = () => {
        const trimestresConNotas = [promedios.q1, promedios.q2, promedios.q3].filter(p => p > 0);
        const promedioFinal = trimestresConNotas.length > 0 ?
            trimestresConNotas.reduce((a, b) => a + b, 0) / trimestresConNotas.length :
            0;

        if (promedioFinal >= 8.5) return "Sobresaliente";
        if (promedioFinal >= 7) return "Notable";
        if (promedioFinal >= 5) return "Bien";
        return "Suspenso";
    };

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

    if (!datos || !datos.alumno || notas.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
                        <h1 className="text-3xl font-bold text-white">Boletín de Calificaciones</h1>
                    </div>
                    <div className="p-6 text-center py-12">
                        <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="mt-4 text-xl font-medium text-gray-900">No hay notas disponibles</h3>
                        <p className="mt-1 text-gray-500">Aún no tienes calificaciones registradas.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-white">Boletín de Calificaciones</h1>
                            <p className="mt-2 text-blue-100">
                                {datos.alumno.nombre} {datos.alumno.apellidos} - {datos.alumno.curso} {datos.alumno.tipo} {datos.alumno.clase}
                            </p>
                        </div>
                        <div className="mt-4 md:mt-0 bg-white/20 rounded-lg px-4 py-2">
                            <p className="text-white font-medium">Estado: <span className="text-blue-100">{getRendimiento()}</span></p>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 shadow">
                            <h3 className="text-lg font-semibold text-gray-700 mb-3">1er Trimestre</h3>
                            <div className="flex items-end justify-between">
                                <p className="text-4xl font-bold text-emerald-600">{promedios.q1.toFixed(1)}</p>
                                <div className="text-right">
                                    <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-800">
                                        Promedio
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-5 shadow">
                            <h3 className="text-lg font-semibold text-gray-700 mb-3">2do Trimestre</h3>
                            <div className="flex items-end justify-between">
                                <p className="text-4xl font-bold text-indigo-600">{promedios.q2.toFixed(1)}</p>
                                <div className="text-right">
                                    <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800">
                                        Promedio
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 shadow">
                            <h3 className="text-lg font-semibold text-gray-700 mb-3">3er Trimestre</h3>
                            <div className="flex items-end justify-between">
                                <p className="text-4xl font-bold text-amber-600">{promedios.q3.toFixed(1)}</p>
                                <div className="text-right">
                                    <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
                                        Promedio
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Resumen Gráfico</h2>
                        <div className="bg-white p-4 rounded-lg shadow">
                            <Bar data={chartData} options={chartOptions} />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <h2 className="text-xl font-bold text-gray-800 mb-4">Detalle por Materias</h2>
                        <table className="min-w-full divide-y divide-gray-200 rounded-lg overflow-hidden shadow">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Materia
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        1er Trimestre
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        2do Trimestre
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        3er Trimestre
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Promedio
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Profesor(es)
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {notas.map((materia, index) => {
                                    const notasTrimestres = [materia.q1, materia.q2, materia.q3].filter(n => n !== null);
                                    const promedioMateria = notasTrimestres.length > 0 ?
                                        notasTrimestres.reduce((a, b) => a + b, 0) / notasTrimestres.length :
                                        null;

                                    return (
                                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">{materia.materia}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getNotaColor(materia.q1)}`}>
                                                    {materia.q1 !== null ? materia.q1 : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getNotaColor(materia.q2)}`}>
                                                    {materia.q2 !== null ? materia.q2 : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getNotaColor(materia.q3)}`}>
                                                    {materia.q3 !== null ? materia.q3 : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getNotaColor(promedioMateria)}`}>
                                                    {promedioMateria !== null ? promedioMateria.toFixed(1) : '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-500">
                                                    {materia.profesores.join(', ')}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot className="bg-gray-100 font-bold">
                                <tr>
                                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-800">Promedio General</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-blue-600">{promedios.q1.toFixed(1)}</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-blue-600">{promedios.q2.toFixed(1)}</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-blue-600">{promedios.q3.toFixed(1)}</td>
                                    <td className="px-6 py-3 whitespace-nowrap text-center text-sm text-blue-600">
                                        {((promedios.q1 + promedios.q2 + promedios.q3) / 3).toFixed(1)}
                                    </td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    <div className="mt-8 bg-blue-50 rounded-lg p-5 border border-blue-100">
                        <h3 className="text-lg font-semibold text-blue-800 mb-2">Interpretación de calificaciones</h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="flex items-center">
                                <div className="w-4 h-4 bg-emerald-500 rounded-full mr-2"></div>
                                <span className="text-sm text-gray-700">9-10: Sobresaliente</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
                                <span className="text-sm text-gray-700">7-8.9: Notable</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-4 h-4 bg-amber-500 rounded-full mr-2"></div>
                                <span className="text-sm text-gray-700">5-6.9: Bien</span>
                            </div>
                            <div className="flex items-center">
                                <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
                                <span className="text-sm text-gray-700">0-4.9: Suspenso</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BoletinNotas;