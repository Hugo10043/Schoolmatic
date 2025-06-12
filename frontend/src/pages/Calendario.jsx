import { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { FaChevronLeft, FaChevronRight, FaCalendarAlt, FaInfoCircle, FaTimes } from 'react-icons/fa';

Modal.setAppElement('#root');

const Calendario = () => {
    const [festivos, setFestivos] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDay, setSelectedDay] = useState(null);
    const [modalIsOpen, setModalIsOpen] = useState(false);

    const traducirTexto = async (texto) => {
        try {
            const response = await fetch('https://deep-translate1.p.rapidapi.com/language/translate/v2', {
                method: 'POST',
                headers: {
                    'x-rapidapi-key': 'a59ab16ff5mshe4eddcef3ec3c70p16006djsn95e18936b8a1',
                    'x-rapidapi-host': 'deep-translate1.p.rapidapi.com',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    q: texto,
                    source: 'en',
                    target: 'es'
                })
            });

            const data = await response.json();
            return data.data?.translations?.translatedText || texto;
        } catch (error) {
            console.error('Error al traducir:', error);
            return texto;
        }
    };

    const traducirTipos = async (tipos) => {
        try {
            // Traducir todos los tipos en paralelo
            const tiposTraducidos = await Promise.all(
                tipos.map(async tipo => {
                    const tipoTraducido = await traducirTexto(tipo);
                    return tipoTraducido;
                })
            );
            return tiposTraducidos;
        } catch (error) {
            console.error('Error al traducir tipos:', error);
            return tipos;
        }
    };


    useEffect(() => {
        const year = currentDate.getFullYear();
        const fetchFestivos = async () => {
            try {
                const response = await fetch(
                    `https://calendarific.com/api/v2/holidays?api_key=qET1avp72hJaaUmHItlj3UOofdJZlTRS&de=hugobravocuesta2005@gmail.com&country=es&year=${year}`
                );

                if (!response.ok) throw new Error('Error al obtener festivos');

                const data = await response.json();


                const festivosTraducidos = await Promise.all(
                    data.response.holidays.map(async festivo => {
                        const nombreTraducido = await traducirTexto(festivo.name);

                        const descripcionTraducida = festivo.description
                            ? await traducirTexto(festivo.description)
                            : 'Día festivo oficial';

                        const tiposTraducidos = festivo.type && festivo.type.length > 0
                            ? await traducirTipos(festivo.type)
                            : ['Festivo nacional'];

                        return {
                            ...festivo,
                            translatedName: nombreTraducido,
                            translatedDescription: descripcionTraducida,
                            translatedTypes: tiposTraducidos,
                        };
                    })
                );

                setFestivos(festivosTraducidos);
                setLoading(false);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchFestivos();
    }, [currentDate]);

    const cambiarMes = (incremento) => {
        setCurrentDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setMonth(newDate.getMonth() + incremento);
            return newDate;
        });
    };

    const cambiarAño = (incremento) => {
        setCurrentDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setFullYear(newDate.getFullYear() + incremento);
            return newDate;
        });
    };

    const getDiasMes = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const primerDia = new Date(year, month, 1);
        const ultimoDia = new Date(year, month + 1, 0);
        const diasEnMes = ultimoDia.getDate();

        const dias = [];
        for (let dia = 1; dia <= diasEnMes; dia++) {
            const fecha = new Date(year, month, dia);
            const festivosDia = festivos.filter(f =>
                new Date(f.date.iso).toDateString() === fecha.toDateString()
            );

            dias.push({
                fecha: fecha.toISOString(),
                numero: dia,
                festivos: festivosDia,
                esHoy: new Date().toDateString() === fecha.toDateString()
            });
        }

        for (let i = 0; i < primerDia.getDay(); i++) {
            dias.unshift({ vacio: true });
        }

        return dias;
    };

    const handleDayClick = (dia) => {
        if (dia.festivos?.length > 0) {
            setSelectedDay(dia);
            setModalIsOpen(true);
        }
    };

    const closeModal = () => {
        setModalIsOpen(false);
        setSelectedDay(null);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                <div className="flex justify-center mb-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
                </div>
                <h2 className="text-xl font-bold text-indigo-800 mb-2">Cargando calendario</h2>
                <p className="text-gray-600">Obteniendo festivos para el año en curso...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                <div className="flex justify-center mb-4">
                    <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                        <FaInfoCircle className="text-red-500 text-2xl" />
                    </div>
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">Error al cargar el calendario</h2>
                <p className="text-red-500 mb-4">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-lg transition duration-200"
                >
                    Intentar de nuevo
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Cabecera */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between">
                            <div className="flex items-center mb-4 md:mb-0">
                                <FaCalendarAlt className="text-2xl mr-3" />
                                <h1 className="text-2xl md:text-3xl font-bold">Calendario Escolar</h1>
                            </div>
                            <div className="flex items-center">
                                <button
                                    onClick={() => cambiarAño(-1)}
                                    className="bg-indigo-800 hover:bg-indigo-900 text-white font-medium py-2 px-4 rounded-l-lg transition duration-200 flex items-center"
                                >
                                    <FaChevronLeft className="mr-1" /> Año
                                </button>
                                <button
                                    onClick={() => cambiarMes(-1)}
                                    className="bg-indigo-700 hover:bg-indigo-800 text-white font-medium py-2 px-4 transition duration-200 flex items-center"
                                >
                                    <FaChevronLeft className="mr-1" /> Mes
                                </button>
                                <div className="bg-white text-indigo-800 font-bold py-2 px-6 mx-1 rounded-lg">
                                    {currentDate.toLocaleString('default', { month: 'long' }).toUpperCase()} {currentDate.getFullYear()}
                                </div>
                                <button
                                    onClick={() => cambiarMes(1)}
                                    className="bg-indigo-700 hover:bg-indigo-800 text-white font-medium py-2 px-4 transition duration-200 flex items-center"
                                >
                                    Mes <FaChevronRight className="ml-1" />
                                </button>
                                <button
                                    onClick={() => cambiarAño(1)}
                                    className="bg-indigo-800 hover:bg-indigo-900 text-white font-medium py-2 px-4 rounded-r-lg transition duration-200 flex items-center"
                                >
                                    Año <FaChevronRight className="ml-1" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Dias */}
                    <div className="p-6">
                        <div className="grid grid-cols-7 gap-2 mb-4">
                            {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(dia => (
                                <div key={dia} className="text-center font-bold text-indigo-700 p-2 bg-indigo-50 rounded-lg">
                                    {dia}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-2">
                            {getDiasMes().map((dia, index) => (
                                <div
                                    key={index}
                                    className={`p-2 text-center rounded-lg border cursor-pointer transition-all min-h-[100px] flex flex-col
                                        ${dia.vacio ? 'bg-gray-50 border-gray-100' :
                                            dia.esHoy ? 'border-2 border-indigo-500 bg-indigo-50' :
                                                dia.festivos?.length > 0 ?
                                                    'bg-red-50 border-red-200 hover:bg-red-100' :
                                                    'bg-white border-indigo-100 hover:bg-indigo-50'}`}
                                    onClick={() => handleDayClick(dia)}
                                >
                                    {!dia.vacio && (
                                        <>
                                            <div className={`font-semibold mb-1 
                                                ${dia.esHoy ? 'text-white bg-indigo-500 rounded-full w-7 h-7 flex items-center justify-center mx-auto' :
                                                    'text-gray-700'}`}>
                                                {dia.numero}
                                            </div>
                                            <div className="flex-grow overflow-hidden">
                                                {dia.festivos?.map((festivo, i) => (
                                                    <div
                                                        key={i}
                                                        className="text-xs text-red-600 bg-red-100 rounded px-1 py-0.5 mb-1 truncate hover:overflow-visible hover:z-10 hover:whitespace-normal"
                                                        title={festivo.translatedName}
                                                    >
                                                        {festivo.translatedName}
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Leyenda */}
                <div className="bg-white rounded-xl shadow-md p-6 mt-6">
                    <h3 className="text-lg font-bold text-indigo-800 mb-3 flex items-center">
                        <FaInfoCircle className="mr-2 text-indigo-600" />
                        Leyenda del calendario
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center">
                            <div className="w-4 h-4 bg-white border-2 border-indigo-500 rounded mr-2"></div>
                            <span>Días normales</span>
                        </div>
                        <div className="flex items-center">
                            <div className="w-4 h-4 bg-indigo-50 border-2 border-indigo-500 rounded mr-2"></div>
                            <span>Día actual</span>
                        </div>
                        <div className="flex items-center">
                            <div className="w-4 h-4 bg-red-50 border border-red-200 rounded mr-2"></div>
                            <span>Días festivos</span>
                        </div>
                    </div>
                </div>

                {/* Modal */}
                <Modal
                    isOpen={modalIsOpen}
                    onRequestClose={closeModal}
                    className="modal bg-white rounded-2xl shadow-2xl overflow-hidden"
                    overlayClassName="modal-overlay fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50"
                >
                    {selectedDay && (
                        <div className="relative">
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4">
                                <h3 className="text-xl font-bold">
                                    Festivos el {new Date(selectedDay.fecha).toLocaleDateString('es-ES', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </h3>
                            </div>

                            <button
                                onClick={closeModal}
                                className="absolute top-4 right-4 text-white hover:text-indigo-200"
                            >
                                <FaTimes className="text-xl" />
                            </button>

                            <div className="p-6 max-h-[60vh] overflow-y-auto">
                                <ul className="space-y-3">
                                    {selectedDay.festivos.map((festivo, i) => (
                                        <li
                                            key={i}
                                            className="p-4 bg-indigo-50 rounded-lg border border-indigo-200"
                                        >
                                            <div className="font-semibold text-indigo-700">{festivo.translatedName}</div>
                                            <div className="text-sm text-gray-600 mt-2">
                                                <span className="font-medium">Tipo:</span>  {festivo.translatedTypes?.join(', ') || 'Festivo nacional'}
                                            </div>
                                            <div className="text-sm text-gray-600">
                                                <span className="font-medium">Descripción:</span> {festivo.translatedDescription}
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-6 text-center">
                                    <button
                                        onClick={closeModal}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-lg transition duration-200"
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </Modal>
            </div>
        </div>
    );
};

export default Calendario;