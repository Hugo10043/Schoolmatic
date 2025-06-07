import { FaUserGraduate, FaChalkboardTeacher, FaChartLine, FaBook, FaUsers, FaCalendarAlt, FaComments, FaMobileAlt } from "react-icons/fa";

import secretaria from '../assets/secretaria.jpg';
import mariaImg from '../assets/testimonios/maria.webp';
import carlosImg from '../assets/testimonios/carlos.jpg';
import anaImg from '../assets/testimonios/ana.jpg';

const Inicio = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-50">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20 px-4">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:gap-x-12">
                    <div className="md:w-1/2 mb-10 md:mb-0">
                        <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                            Transformando la educación con tecnología avanzada
                        </h1>
                        <p className="text-xl mb-8 text-blue-100">
                            SchoolMatic es la plataforma integral para la gestión educativa del siglo XXI.
                        </p>
                        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                            <button className="bg-white text-blue-600 font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-50 transition duration-300 text-lg">
                                Comenzar ahora
                            </button>
                            <button className="bg-transparent border-2 border-white text-white font-bold py-3 px-8 rounded-lg hover:bg-white hover:text-blue-600 transition duration-300 text-lg">
                                Ver demostración
                            </button>
                        </div>
                    </div>
                    <div className="md:w-1/2 flex justify-center">
                        <div className="rounded-xl overflow-hidden w-full h-96 shadow-lg">
                            <img
                                src={secretaria}
                                alt="Secretaria"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-16 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                            Todo lo que necesitas en una sola plataforma
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Gestiona estudiantes, profesores, clases, calificaciones y más con nuestras herramientas integradas.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-gray-50 p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                                <FaUserGraduate className="text-blue-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-3">Gestión de Alumnos</h3>
                            <p className="text-gray-600">
                                Administra toda la información de tus estudiantes de manera eficiente y segura.
                            </p>
                        </div>

                        <div className="bg-gray-50 p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                                <FaChalkboardTeacher className="text-green-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-3">Panel de Profesores</h3>
                            <p className="text-gray-600">
                                Herramientas especializadas para que los docentes gestionen sus clases y evaluaciones.
                            </p>
                        </div>

                        <div className="bg-gray-50 p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">
                            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                                <FaChartLine className="text-purple-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-3">Seguimiento Académico</h3>
                            <p className="text-gray-600">
                                Reportes detallados y estadísticas para analizar el rendimiento estudiantil.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-16 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                            Cómo funciona SchoolMatic
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Un proceso simple en tres pasos para transformar tu institución educativa
                        </p>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between">
                        <div className="mb-10 md:mb-0 text-center md:w-1/3">
                            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold">1</div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-3">Configura tu institución</h3>
                            <p className="text-gray-600 px-6">
                                Define cursos, asignaturas, horarios y estructura académica.
                            </p>
                        </div>

                        <div className="mb-10 md:mb-0 text-center md:w-1/3">
                            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <div className="bg-green-500 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold">2</div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-3">Registra tu comunidad</h3>
                            <p className="text-gray-600 px-6">
                                Agrega estudiantes, profesores y personal administrativo.
                            </p>
                        </div>

                        <div className="text-center md:w-1/3">
                            <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <div className="bg-purple-500 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold">3</div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-3">Comienza a gestionar</h3>
                            <p className="text-gray-600 px-6">
                                Utiliza todas las herramientas para optimizar tu gestión educativa.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        <div>
                            <div className="text-4xl md:text-5xl font-bold mb-2">250+</div>
                            <div className="text-xl">Instituciones</div>
                        </div>
                        <div>
                            <div className="text-4xl md:text-5xl font-bold mb-2">50K+</div>
                            <div className="text-xl">Estudiantes</div>
                        </div>
                        <div>
                            <div className="text-4xl md:text-5xl font-bold mb-2">5K+</div>
                            <div className="text-xl">Profesores</div>
                        </div>
                        <div>
                            <div className="text-4xl md:text-5xl font-bold mb-2">99%</div>
                            <div className="text-xl">Satisfacción</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-16 px-4 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                            Lo que dicen nuestros usuarios
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Descubre cómo SchoolMatic está transformando instituciones educativas.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-gray-50 p-8 rounded-xl shadow-sm">
                            <div className="flex items-center mb-6">
                                <img
                                    src={mariaImg}
                                    alt="María López"
                                    className="rounded-full w-20 h-20 object-cover"
                                />
                                <div className="ml-4">
                                    <h4 className="font-bold text-gray-800">María López</h4>
                                    <p className="text-gray-600">Directora, Colegio San José</p>
                                </div>
                            </div>
                            <div className="text-gray-600">
                                <p className="italic">
                                    "SchoolMatic ha revolucionado nuestra gestión académica. Ahora todo es más eficiente y los profesores pueden enfocarse en enseñar."
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-8 rounded-xl shadow-sm">
                            <div className="flex items-center mb-6">
                                <img
                                    src={carlosImg}
                                    alt="Carlos Martínez"
                                    className="rounded-full w-20 h-20 object-cover"
                                />
                                <div className="ml-4">
                                    <h4 className="font-bold text-gray-800">Carlos Martínez</h4>
                                    <p className="text-gray-600">Profesor de Matemáticas</p>
                                </div>
                            </div>
                            <div className="text-gray-600">
                                <p className="italic">
                                    "La plataforma es intuitiva y poder tener todas las calificaciones y asistencia en un solo lugar ha sido un cambio radical."
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-8 rounded-xl shadow-sm">
                            <div className="flex items-center mb-6">
                                <img
                                    src={anaImg}
                                    alt="Ana Torres"
                                    className="rounded-full w-20 h-20 object-cover"
                                />
                                <div className="ml-4">
                                    <h4 className="font-bold text-gray-800">Ana Torres</h4>
                                    <p className="text-gray-600">Madre de estudiante</p>
                                </div>
                            </div>
                            <div className="text-gray-600">
                                <p className="italic">
                                    "Me encanta poder ver el progreso de mi hijo en tiempo real. La comunicación con los profesores es inmediata y efectiva."
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">
                        ¿Listo para transformar tu institución educativa?
                    </h2>
                    <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
                        Únete a cientos de instituciones que ya están usando SchoolMatic para revolucionar su gestión educativa.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <button className="bg-white text-blue-600 font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-50 transition duration-300 text-lg">
                            Solicitar demo
                        </button>
                        <button className="bg-transparent border-2 border-white text-white font-bold py-3 px-8 rounded-lg hover:bg-white hover:text-blue-600 transition duration-300 text-lg">
                            Contactar ventas
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Inicio;