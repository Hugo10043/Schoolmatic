import { useState, useEffect } from 'react';
import Modal from 'react-modal';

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
            const response = await fetch(
                `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=en|es`
            );

            const data = await response.json();
            return data.responseData?.translatedText || texto;
        } catch (error) {
            console.error('Error traduciendo:', error);
            return texto;
        }
    };

    // useEffect(() => {
    //     const year = currentDate.getFullYear();
    //     const fetchFestivos = async () => {
    //         try {
    //             const response = await fetch(
    //                 `https://calendarific.com/api/v2/holidays?api_key=qET1avp72hJaaUmHItlj3UOofdJZlTRS&country=es&year=${year}`
    //             );

    //             if (!response.ok) throw new Error('Error al obtener festivos');

    //             const data = await response.json();

    //             // Traducir los nombres de los festivos
    //             const festivosTraducidos = await Promise.all(
    //                 data.response.holidays.map(async festivo => {
    //                     const traduccion = await traducirTexto(festivo.name);
    //                     return {
    //                         ...festivo,
    //                         translatedName: traduccion
    //                     };
    //                 })
    //             );

    //             setFestivos(festivosTraducidos);
    //             setLoading(false);
    //         } catch (err) {
    //             setError(err.message);
    //             setLoading(false);
    //         }
    //     };

    //     fetchFestivos();
    // }, [currentDate]);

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
                festivos: festivosDia
            });
        }

        // Rellenar días vacíos al inicio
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

    if (loading) return <div className="text-center mt-4">Cargando festivos...</div>;
    if (error) return <div className="text-red-500 text-center mt-4">Error: {error}</div>;

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-6">
                {/* Controles de navegación */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex gap-2">
                        <button
                            onClick={() => cambiarAño(-1)}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all shadow-md"
                        >
                            « Año anterior
                        </button>
                        <button
                            onClick={() => cambiarMes(-1)}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all shadow-md"
                        >
                            ◄ Mes anterior
                        </button>
                    </div>

                    <h2 className="text-2xl font-bold text-green-800 mx-4 text-center">
                        {currentDate.toLocaleString('default', { month: 'long' }).toUpperCase()} {currentDate.getFullYear()}
                    </h2>

                    <div className="flex gap-2">
                        <button
                            onClick={() => cambiarMes(1)}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all shadow-md"
                        >
                            Mes siguiente ►
                        </button>
                        <button
                            onClick={() => cambiarAño(1)}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all shadow-md"
                        >
                            Siguiente año »
                        </button>
                    </div>
                </div>

                {/* Grid de días */}
                <div className="grid grid-cols-7 gap-2">
                    {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(dia => (
                        <div key={dia} className="text-center font-bold text-green-700 p-2 bg-green-50 rounded-lg">
                            {dia}
                        </div>
                    ))}

                    {getDiasMes().map((dia, index) => (
                        <div
                            key={index}
                            className={`p-2 text-center rounded-lg border-2 cursor-pointer transition-all min-h-[80px] flex flex-col
                ${dia.vacio ? 'bg-gray-100 border-gray-200' :
                                    dia.festivos?.length > 0 ?
                                        'bg-red-100 border-red-300 hover:bg-red-200' :
                                        'bg-white border-green-200 hover:bg-green-50'}`}
                            onClick={() => handleDayClick(dia)}
                        >
                            {!dia.vacio && (
                                <>
                                    <div className="font-semibold text-gray-700 mb-1">{dia.numero}</div>
                                    {dia.festivos?.map((festivo, i) => (
                                        <div
                                            key={i}
                                            className="text-xs text-red-600 truncate hover:overflow-visible hover:z-10 hover:whitespace-normal"
                                            title={festivo.translatedName}
                                        >
                                            {festivo.translatedName}
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                    ))}
                </div>

                {/* Modal */}
                <Modal
                    isOpen={modalIsOpen}
                    onRequestClose={closeModal}
                    className="modal"
                    overlayClassName="modal-overlay"
                >
                    {selectedDay && (
                        <div className="p-4">
                            <h3 className="text-xl font-bold text-green-800 mb-4">
                                Festivos el {new Date(selectedDay.fecha).toLocaleDateString('es-ES', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </h3>

                            <ul className="space-y-2">
                                {selectedDay.festivos.map((festivo, i) => (
                                    <li
                                        key={i}
                                        className="p-3 bg-gray-50 rounded-lg border border-green-200"
                                    >
                                        <div className="font-semibold text-green-700">{festivo.translatedName}</div>
                                        <div className="text-sm text-gray-600 mt-1">
                                            Tipo: {festivo.type?.join(', ') || 'Sin tipo especificado'}
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <button
                                onClick={closeModal}
                                className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-all"
                            >
                                Cerrar
                            </button>
                        </div>
                    )}
                </Modal>
            </div>

            {/* Estilos para el modal */}
            <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        
        .modal {
          background: white;
          padding: 2rem;
          border-radius: 1rem;
          max-width: 90%;
          width: 500px;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
        }
        
        @media (max-width: 640px) {
          .modal {
            width: 90%;
            padding: 1rem;
          }
        }
      `}</style>
        </div>
    );
};

export default Calendario;