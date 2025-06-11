import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserGraduate, FaFilter, FaTrash, FaTimes, FaLock,  FaEdit, FaSave, FaPlus, FaPhone, FaIdCard, FaGraduationCap, FaSchool, FaUser } from "react-icons/fa";
import toast, { Toaster } from 'react-hot-toast';
import validarAlumno from '../validators/ValidacionAlumnos';

function Alumnos() {

    const [alumnosFiltrados, setAlumnosFiltrados] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    const [paginacion, setPaginacion] = useState({});
    const navigate = useNavigate();

    const [usuarioRol] = useState(localStorage.getItem("rol"));
    const [edicion, setEdicion] = useState(false);

    const [formData, setFormData] = useState({});
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    const [errores, setErrores] = useState({});
    const [erroresEdicion, setErroresEdicion] = useState({});
    const [previewURL, setPreviewURL] = useState(null);
    const [originalData, setOriginalData] = useState({});

    const [nuevoAlumno, setNuevoAlumno] = useState({
        nombre: "",
        apellidos: "",
        telefono: "",
        dni: "",
        curso: "",
        tipo: "",
        clase: "",
        foto: "",
        usuario: "",
        password: ""
    });

    const [alumnoEditando, setAlumnoEditando] = useState(null);
    const [previewEdicion, setPreviewEdicion] = useState(null);
    const [formularioEdicion, setFormularioEdicion] = useState({
        id: '',
        nombre: '',
        apellidos: '',
        telefono: '',
        dni: '',
        curso: '',
        tipo: '',
        clase: '',
        foto: ''
    });

    const [filtros, setFiltros] = useState({
        nombre: "",
        apellidos: "",
        curso: "",
        tipo: "",
        clase: "",
    });

    const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
    const [cursosDisponibles, setCursosDisponibles] = useState([]);

    const [paginaActual, setPaginaActual] = useState(1);
    const alumnosPorPagina = 6;

    const fetchAlumnos = useCallback(async (abortController) => {
        try {
            const token = localStorage.getItem("token");

            if (!token) throw new Error("No hay token de autenticación");

            const params = new URLSearchParams({
                page: paginaActual,
                limit: alumnosPorPagina,
            });

            Object.entries(filtros).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });

            const res = await fetch(
                `http://localhost/Schoolmatic/backend/api/apiAlumno.php?${params.toString()}`,
                {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    },
                    signal: abortController.signal
                }
            );

            if (res.status === 401) {
                localStorage.removeItem("token");
                window.location.href = "/";
                return;
            }

            if (!res.ok) {
                const data = await res.json();

                if (res.status === 404 && data.error === "No hay alumnos") {
                    setAlumnosFiltrados([]);
                    setPaginacion({ paginas: 0, total: 0 });
                    setCargando(false);
                    return;
                }

                throw new Error(data.error || "Error al obtener alumnos");
            }

            const data = await res.json();

            setAlumnosFiltrados(data.datos);
            setPaginacion(data.paginacion || {});
            setCargando(false);

            if (usuarioRol === 'alumno') {
                const alumno = data.datos[0];
                setFormData({
                    id: alumno.id,
                    nombre: alumno.nombre,
                    apellidos: alumno.apellidos,
                    telefono: alumno.telefono,
                    dni: alumno.dni,
                    curso: alumno.curso,
                    tipo: alumno.tipo,
                    clase: alumno.clase,
                    foto: alumno.foto
                });
                setOriginalData({
                    id: alumno.id,
                    nombre: alumno.nombre,
                    apellidos: alumno.apellidos,
                    telefono: alumno.telefono,
                    dni: alumno.dni,
                    curso: alumno.curso,
                    tipo: alumno.tipo,
                    clase: alumno.clase,
                    foto: alumno.foto
                });
            }

        } catch (err) {
            if (err.name !== 'AbortError') {
                setError(err.message);
                setCargando(false);
                if (err.message.includes("401")) {
                    localStorage.removeItem("token");
                    navigate("/");
                }
            }
        }
    }, [paginaActual, filtros, navigate, usuarioRol]);

    useEffect(() => {
        const abortController = new AbortController();
        fetchAlumnos(abortController);
        return () => abortController.abort();
    }, [fetchAlumnos]);

    const handleCancelarEdicion = () => {
        setEdicion(false);
        setFormData(originalData);
        setPreviewURL(null);
        setImagenSeleccionada(null);
    };

    const iniciarEdicion = (alumno) => {
        setAlumnoEditando(alumno.id);
        setFormularioEdicion({
            id: alumno.id,
            nombre: alumno.nombre,
            apellidos: alumno.apellidos,
            telefono: alumno.telefono,
            dni: alumno.dni,
            curso: alumno.curso,
            tipo: alumno.tipo,
            clase: alumno.clase,
            foto: alumno.foto
        });

        const cursosPorTipo = {
            Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
            ESO: ["1º", "2º", "3º", "4º"],
            Bachillerato: ["1º", "2º"],
        };

        setCursosDisponibles(cursosPorTipo[alumno.tipo]);

        setPreviewEdicion(`http://localhost/Schoolmatic/backend/uploads/${alumno.foto}`);
    };

    const handleChangeEdicion = (e) => {
        const { name, value } = e.target;
        setFormularioEdicion(prev => ({ ...prev, [name]: value }));
    };

    const handleImagenEdicion = (e) => {
        const file = e.target.files[0];
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setPreviewEdicion(objectUrl);
        }
    };

    const guardarEdicion = async () => {
        const inputFile = document.getElementById('fotoEdicion');
        const fotoFile = inputFile.files[0];

        const datosAValidar = {
            ...formularioEdicion,
            foto: fotoFile
        };

        const nuevosErrores = validarAlumno(datosAValidar, true);
        setErroresEdicion(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            toast.error("Por favor, corrija los errores del formulario.");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            const formData = new FormData();

            formData.append('id', formularioEdicion.id);
            formData.append('nombre', formularioEdicion.nombre);
            formData.append('telefono', formularioEdicion.telefono);
            formData.append('apellidos', formularioEdicion.apellidos);
            formData.append('dni', formularioEdicion.dni);
            formData.append('curso', formularioEdicion.curso);
            formData.append('tipo', formularioEdicion.tipo);
            formData.append('clase', formularioEdicion.clase);

            if (formularioEdicion.password) {
                formData.append('password', formularioEdicion.password);
            }

            if (fotoFile) {
                formData.append('foto', fotoFile);
            }

            const res = await fetch(
                `http://localhost/Schoolmatic/backend/api/apiAlumno.php`,
                {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${token}` },
                    body: formData
                }
            );

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al actualizar alumno");

            toast.success("Alumno actualizado correctamente");
            setAlumnoEditando(null);
            setErroresEdicion({});
            await fetchAlumnos(new AbortController());

        } catch (err) {
            toast.error(err.message || "Error al actualizar alumno");
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImagenSeleccionada(file);

            const objectUrl = URL.createObjectURL(file);
            setPreviewURL(objectUrl);
        } else {
            setImagenSeleccionada(null);
            setPreviewURL(null);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        const telefonoLimpio = formData.telefono.replace(/\D/g, '');

        const datosAValidar = {
            ...formData,
            telefono: telefonoLimpio,
            foto: imagenSeleccionada
        };

        const nuevosErrores = validarAlumno(datosAValidar, true);
        setErrores(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            toast.error("Por favor, corrija los errores en sus datos.");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            if (!formData.id) throw new Error("ID de alumno no encontrado");

            const form = new FormData();
            form.append("id", formData.id);
            form.append("nombre", formData.nombre);
            form.append("apellidos", formData.apellidos);
            form.append("telefono", formData.telefono);

            if (imagenSeleccionada) {
                form.append("foto", imagenSeleccionada);
            }

            if (formData.password) {
                form.append("password", formData.password);
            }

            const res = await fetch(`http://localhost/Schoolmatic/backend/api/apiAlumno.php`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` },
                body: form
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al actualizar");

            toast.success("¡Datos actualizados correctamente!");
            setEdicion(false);
            setErrores({});

            await fetchAlumnos(new AbortController());

        } catch (err) {
            toast.error(err.message || "Error al actualizar datos");
        }
    };

    const handleInputChange = (e) => {
        setNuevoAlumno({ ...nuevoAlumno, [e.target.name]: e.target.value });
    };

    const handleAgregarAlumno = async (e) => {
        e.preventDefault();

        const nuevosErrores = validarAlumno({
            ...nuevoAlumno,
            foto: imagenSeleccionada
        });

        setErrores(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            toast.error("Por favor, corrija los errores en el formulario");
            return;
        }

        const formData = new FormData();
        formData.append('nombre', nuevoAlumno.nombre);
        formData.append('apellidos', nuevoAlumno.apellidos);
        formData.append('telefono', nuevoAlumno.telefono);
        formData.append('dni', nuevoAlumno.dni);
        formData.append('curso', nuevoAlumno.curso);
        formData.append('tipo', nuevoAlumno.tipo);
        formData.append('clase', nuevoAlumno.clase);
        formData.append('foto', imagenSeleccionada || 'default.png');
        formData.append('usuario', nuevoAlumno.usuario);
        formData.append('password', nuevoAlumno.password);

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost/Schoolmatic/backend/api/apiAlumno.php", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error al agregar alumno");

            toast.success("Alumno agregado correctamente");

            setFiltros({
                nombre: "",
                apellidos: "",
                curso: "",
                tipo: "",
                clase: "",
            });
            setPaginaActual(1);
            await fetchAlumnos(new AbortController());

            setNuevoAlumno({
                nombre: "",
                apellidos: "",
                telefono: "",
                dni: "",
                curso: "",
                tipo: "",
                clase: "",
                foto: ""
            });
            setImagenSeleccionada(null);
            setPreviewURL(null);
            document.getElementById('inputFoto').value = '';

        } catch (err) {
            toast.error(err.message || "Error al agregar alumno");
        }
    };

    const cambiarPagina = (nuevaPagina) => {
        setPaginaActual(nuevaPagina);
    };

    if (cargando) return <p className="text-center mt-4">Cargando alumnos...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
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
                        iconTheme: {
                            primary: '#10B981',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#EF4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />
            {usuarioRol === "admin" && (
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-indigo-800 flex items-center">
                            <FaUserGraduate className="mr-3" />
                            Gestión de Alumnos
                        </h1>
                        <div className="flex space-x-3 mt-4 md:mt-0">
                            <button
                                onClick={() => setMostrarFormulario(!mostrarFormulario)}
                                className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition duration-200"
                            >
                                <FaPlus className="mr-2" />
                                {mostrarFormulario ? "Cerrar Formulario" : "Nuevo Alumno"}
                            </button>
                            <button
                                onClick={() => {
                                    setFiltros({
                                        nombre: "",
                                        apellidos: "",
                                        curso: "",
                                        tipo: "",
                                        clase: "",
                                    });
                                    setPaginaActual(1);
                                }}
                                className="flex items-center bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-4 rounded-lg transition duration-200"
                            >
                                <FaTrash className="mr-2" />
                                Limpiar Filtros
                            </button>
                        </div>
                    </div>

                    {/* Formulario para agregar nuevo alumno */}
                    {mostrarFormulario && (
                        <div className="bg-white rounded-xl shadow-md p-6 mb-8 transition-all duration-300">
                            <div className="flex items-center mb-6">
                                <FaPlus className="text-indigo-600 mr-2 text-xl" />
                                <h3 className="text-xl font-semibold text-gray-800">Agregar Nuevo Alumno</h3>
                            </div>
                            <form onSubmit={handleAgregarAlumno} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nombre
                                    </label>
                                    <input
                                        name="nombre"
                                        type="text"
                                        value={nuevoAlumno.nombre}
                                        onChange={handleInputChange}
                                        placeholder="Nombre del alumno"
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.nombre ? 'border-red-500' : 'border-gray-300'
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    />
                                    {errores.nombre && (
                                        <p className="mt-1 text-sm text-red-600">{errores.nombre}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Apellidos
                                    </label>
                                    <input
                                        name="apellidos"
                                        type="text"
                                        value={nuevoAlumno.apellidos}
                                        onChange={handleInputChange}
                                        placeholder="Apellidos del alumno"
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.apellidos ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    />
                                    {errores.apellidos && (
                                        <p className="mt-1 text-sm text-red-600">{errores.apellidos}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Teléfono
                                    </label>
                                    <input
                                        name="telefono"
                                        type="tel"
                                        value={nuevoAlumno.telefono}
                                        onChange={handleInputChange}
                                        placeholder="Teléfono de contacto"
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.telefono ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    />
                                    {errores.telefono && (
                                        <p className="mt-1 text-sm text-red-600">{errores.telefono}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        DNI
                                    </label>
                                    <input
                                        name="dni"
                                        type="text"
                                        value={nuevoAlumno.dni}
                                        onChange={handleInputChange}
                                        placeholder="Documento de identidad"
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.dni ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    />
                                    {errores.dni && (
                                        <p className="mt-1 text-sm text-red-600">{errores.dni}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Usuario
                                    </label>
                                    <input
                                        name="usuario"
                                        type="text"
                                        value={nuevoAlumno.usuario}
                                        onChange={handleInputChange}
                                        placeholder="Nombre de usuario"
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.usuario ? 'border-red-500' : 'border-gray-300'
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    />
                                    {errores.usuario && (
                                        <p className="mt-1 text-sm text-red-600">{errores.usuario}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Contraseña
                                    </label>
                                    <input
                                        name="password"
                                        type="password"
                                        value={nuevoAlumno.password}
                                        onChange={handleInputChange}
                                        placeholder="Contraseña"
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.password ? 'border-red-500' : 'border-gray-300'
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    />
                                    {errores.password && (
                                        <p className="mt-1 text-sm text-red-600">{errores.password}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Tipo de estudio
                                    </label>
                                    <select
                                        name="tipo"
                                        value={nuevoAlumno.tipo}
                                        onChange={(e) => {
                                            const tipo = e.target.value;
                                            setNuevoAlumno({ ...nuevoAlumno, tipo, curso: "" });
                                            const cursosPorTipo = {
                                                Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
                                                ESO: ["1º", "2º", "3º", "4º"],
                                                Bachillerato: ["1º", "2º"],
                                            };
                                            setCursosDisponibles(cursosPorTipo[tipo] || []);
                                            setErrores({ ...errores, tipo: "", curso: "" });
                                        }}
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.tipo ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    >
                                        <option value="">Selecciona tipo</option>
                                        <option value="Primaria">Primaria</option>
                                        <option value="ESO">ESO</option>
                                        <option value="Bachillerato">Bachillerato</option>
                                    </select>
                                    {errores.tipo && (
                                        <p className="mt-1 text-sm text-red-600">{errores.tipo}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Curso
                                    </label>
                                    <select
                                        name="curso"
                                        value={nuevoAlumno.curso}
                                        onChange={handleInputChange}
                                        disabled={!nuevoAlumno.tipo}
                                        className={`w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${!nuevoAlumno.tipo ? 'bg-gray-100' : ''}`}
                                    >
                                        <option value="">Selecciona curso</option>
                                        {cursosDisponibles.map((curso) => (
                                            <option key={curso} value={curso}>
                                                {curso}
                                            </option>
                                        ))}
                                    </select>
                                    {errores.curso && (
                                        <p className="mt-1 text-sm text-red-600">{errores.curso}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Clase
                                    </label>
                                    <select
                                        name="clase"
                                        value={nuevoAlumno.clase}
                                        onChange={handleInputChange}
                                        className={`w-full px-4 py-2 rounded-lg border ${errores.clase ? "border-red-500" : "border-gray-300"
                                            } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                    >
                                        <option value="">Selecciona clase</option>
                                        {["A", "B", "C", "D"].map((clase) => (
                                            <option key={clase} value={clase}>
                                                {clase}
                                            </option>
                                        ))}
                                    </select>
                                    {errores.clase && (
                                        <p className="mt-1 text-sm text-red-600">{errores.clase}</p>
                                    )}
                                </div>

                                <div className="md:col-span-2 flex flex-col items-center">
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Foto del Alumno
                                    </label>
                                    <div className="flex flex-col items-center">
                                        <label
                                            className={`relative flex items-center justify-center w-40 h-40 rounded-full border-2 border-dashed cursor-pointer ${errores.foto ? 'border-red-500' : 'border-gray-300 hover:border-indigo-600'}`}
                                            style={{ overflow: 'hidden' }}
                                        >
                                            {previewURL ? (
                                                <img
                                                    src={previewURL}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center">
                                                    <FaUser className="w-10 h-10 text-gray-400" />
                                                    <span className="text-xs text-gray-500 mt-2">Haz clic para subir</span>
                                                </div>
                                            )}

                                            <input
                                                id="inputFoto"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                className="hidden"
                                            />

                                            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                <FaEdit className="text-white text-xl" />
                                            </div>
                                        </label>

                                        {errores.foto && (
                                            <p className="mt-2 text-sm text-red-600">{errores.foto}</p>
                                        )}

                                        <p className="mt-3 text-sm text-gray-500 text-center">
                                            Haz clic en la imagen para cambiar la foto
                                        </p>
                                    </div>
                                </div>

                                <div className="md:col-span-2 flex justify-end space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMostrarFormulario(false);
                                            setPreviewURL(null);
                                        }}
                                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                                    >
                                        <FaSave className="mr-2" /> Guardar Alumno
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                    {/* Sección de filtros */}
                    <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                        <div className="flex items-center mb-4">
                            <FaFilter className="text-indigo-600 mr-2 text-xl" />
                            <h3 className="text-xl font-semibold text-gray-800">Filtrar Alumnos</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Nombre"
                                    value={filtros.nombre}
                                    onChange={(e) => {
                                        setFiltros({ ...filtros, nombre: e.target.value });
                                        setPaginaActual(1);
                                    }}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            </div>

                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Apellidos"
                                    value={filtros.apellidos}
                                    onChange={(e) => {
                                        setFiltros({ ...filtros, apellidos: e.target.value });
                                        setPaginaActual(1);
                                    }}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            </div>

                            <div className="relative">
                                <select
                                    value={filtros.tipo}
                                    onChange={(e) => {
                                        const tipo = e.target.value;
                                        const cursoDisponible = {
                                            Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
                                            ESO: ["1º", "2º", "3º", "4º"],
                                            Bachillerato: ["1º", "2º"],
                                        };
                                        setFiltros({ ...filtros, tipo, curso: "" });
                                        setCursosDisponibles(cursoDisponible[tipo] || []);
                                        setPaginaActual(1);
                                    }}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                >
                                    <option value="">Tipo de estudio</option>
                                    <option value="Primaria">Primaria</option>
                                    <option value="ESO">ESO</option>
                                    <option value="Bachillerato">Bachillerato</option>
                                </select>
                                <FaGraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            </div>

                            <div className="relative">
                                <select
                                    value={filtros.curso}
                                    onChange={(e) => {
                                        setFiltros({ ...filtros, curso: e.target.value });
                                        setPaginaActual(1);
                                    }}
                                    disabled={!filtros.tipo}
                                    className={`w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none ${!filtros.tipo ? 'bg-gray-100' : ''}`}
                                >
                                    <option value="">Curso</option>
                                    {cursosDisponibles.map((curso) => (
                                        <option key={curso} value={curso}>
                                            {curso}
                                        </option>
                                    ))}
                                </select>
                                <FaSchool className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            </div>

                            <div className="relative">
                                <select
                                    value={filtros.clase}
                                    onChange={(e) => {
                                        setFiltros({ ...filtros, clase: e.target.value });
                                        setPaginaActual(1);
                                    }}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                >
                                    <option value="">Clase</option>
                                    {["A", "B", "C", "D"].map((clase) => (
                                        <option key={clase} value={clase}>
                                            {clase}
                                        </option>
                                    ))}
                                </select>
                                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            </div>
                        </div>
                    </div>

                    {/* Listado de alumnos */}
                    {alumnosFiltrados.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {alumnosFiltrados.map((alumno) => (
                                <div
                                    key={alumno.id}
                                    className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform duration-300 hover:shadow-xl hover:-translate-y-1"
                                >
                                    <div className="p-6">
                                        <div className="flex items-center mb-4">
                                            <div className="relative">
                                                <img
                                                    src={`http://localhost/Schoolmatic/backend/uploads/${alumno.foto}`}
                                                    alt={alumno.nombre}
                                                    className="w-16 h-16 rounded-full object-cover border-4 border-indigo-100"
                                                />
                                                <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                                            </div>
                                            <div className="ml-4">
                                                <h3 className="text-lg font-bold text-gray-900">
                                                    {alumno.nombre} {alumno.apellidos}
                                                </h3>
                                                <p className="text-sm text-indigo-600 font-medium">
                                                    {alumno.curso} {alumno.tipo} - Clase {alumno.clase}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center">
                                                <FaPhone className="text-gray-500 mr-2" />
                                                <span className="text-gray-700">{alumno.telefono}</span>
                                            </div>
                                            <div className="flex items-center">
                                                <FaIdCard className="text-gray-500 mr-2" />
                                                <span className="text-gray-700">{alumno.dni}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 px-6 py-3 flex justify-end">
                                        <button
                                            onClick={() => iniciarEdicion(alumno)}
                                            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
                                        >
                                            <FaEdit className="mr-1" /> Editar
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm p-12 text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
                                <FaUserGraduate className="text-indigo-600 text-2xl" />
                            </div>
                            <h3 className="text-xl font-medium text-gray-900 mb-2">
                                No se encontraron alumnos
                            </h3>
                            <p className="text-gray-500">
                                {Object.values(filtros).some(Boolean)
                                    ? "Prueba ajustando los filtros de búsqueda"
                                    : "Actualmente no hay alumnos registrados en el sistema"}
                            </p>
                        </div>
                    )}

                    {/* Paginación */}
                    {paginacion.paginas > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between bg-white rounded-xl shadow-sm p-4 mb-8">
                            <p className="text-gray-600 mb-2 sm:mb-0">
                                Mostrando <span className="font-medium">{(paginaActual - 1) * alumnosPorPagina + 1}</span> -{" "}
                                <span className="font-medium">
                                    {Math.min(paginaActual * alumnosPorPagina, paginacion.total_resultados)}
                                </span>{" "}
                                de <span className="font-medium">{paginacion.total}</span> alumnos
                            </p>
                            <div className="flex space-x-1">
                                <button
                                    onClick={() => cambiarPagina(paginaActual - 1)}
                                    disabled={paginaActual === 1}
                                    className={`flex items-center px-3 py-1 rounded-lg ${paginaActual === 1 ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"}`}
                                >
                                    Anterior
                                </button>

                                {Array.from({ length: Math.min(5, paginacion.paginas) }, (_, i) => {
                                    let pageNum;
                                    if (paginaActual <= 3) {
                                        pageNum = i + 1;
                                    } else if (paginaActual >= paginacion.paginas - 2) {
                                        pageNum = paginacion.paginas - 4 + i;
                                    } else {
                                        pageNum = paginaActual - 2 + i;
                                    }

                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => cambiarPagina(pageNum)}
                                            className={`w-10 h-10 flex items-center justify-center rounded-lg ${paginaActual === pageNum ? "bg-indigo-600 text-white" : "bg-white text-gray-700 hover:bg-gray-100"}`}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                })}

                                <button
                                    onClick={() => cambiarPagina(paginaActual + 1)}
                                    disabled={paginaActual === paginacion.paginas}
                                    className={`flex items-center px-3 py-1 rounded-lg ${paginaActual === paginacion.paginas ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"}`}
                                >
                                    Siguiente
                                </button>
                            </div>
                        </div>
                    )}

                    {alumnoEditando && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                            <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                                <div className="p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-xl font-semibold text-gray-800">Editar Alumno</h3>
                                        <button
                                            onClick={() => {
                                                setAlumnoEditando(null);
                                                setErroresEdicion({});
                                            }}
                                            className="text-gray-500 hover:text-gray-700 text-xl"
                                        >
                                            <FaTimes />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Nombre
                                            </label>
                                            <input
                                                name="nombre"
                                                type="text"
                                                value={formularioEdicion.nombre}
                                                onChange={handleChangeEdicion}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.nombre ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            />
                                            {erroresEdicion.nombre && <p className="mt-1 text-sm text-red-600">{erroresEdicion.nombre}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Apellidos
                                            </label>
                                            <input
                                                name="apellidos"
                                                type="text"
                                                value={formularioEdicion.apellidos}
                                                onChange={handleChangeEdicion}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.apellidos ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            />
                                            {erroresEdicion.apellidos && <p className="mt-1 text-sm text-red-600">{erroresEdicion.apellidos}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Teléfono
                                            </label>
                                            <input
                                                name="telefono"
                                                type="tel"
                                                value={formularioEdicion.telefono}
                                                onChange={handleChangeEdicion}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.telefono ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            />
                                            {erroresEdicion.telefono && <p className="mt-1 text-sm text-red-600">{erroresEdicion.telefono}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                DNI
                                            </label>
                                            <input
                                                name="dni"
                                                type="text"
                                                value={formularioEdicion.dni}
                                                onChange={handleChangeEdicion}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.dni ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            />
                                            {erroresEdicion.dni && <p className="mt-1 text-sm text-red-600">{erroresEdicion.dni}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Tipo de estudio
                                            </label>
                                            <select
                                                name="tipo"
                                                value={formularioEdicion.tipo}
                                                onChange={(e) => {
                                                    const tipo = e.target.value;
                                                    setFormularioEdicion(prev => ({ ...prev, tipo, curso: "" }));
                                                    const cursosPorTipo = {
                                                        Primaria: ["1º", "2º", "3º", "4º", "5º", "6º"],
                                                        ESO: ["1º", "2º", "3º", "4º"],
                                                        Bachillerato: ["1º", "2º"],
                                                    };
                                                    setCursosDisponibles(cursosPorTipo[tipo] || []);
                                                }}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.tipo ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            >
                                                <option value="">Selecciona tipo</option>
                                                <option value="Primaria">Primaria</option>
                                                <option value="ESO">ESO</option>
                                                <option value="Bachillerato">Bachillerato</option>
                                            </select>
                                            {erroresEdicion.tipo && <p className="mt-1 text-sm text-red-600">{erroresEdicion.tipo}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Curso
                                            </label>
                                            <select
                                                name="curso"
                                                value={formularioEdicion.curso}
                                                onChange={handleChangeEdicion}
                                                disabled={!formularioEdicion.tipo}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.curso ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500 ${!formularioEdicion.tipo ? 'bg-gray-100' : ''}`}
                                            >
                                                <option value="">Selecciona curso</option>
                                                {cursosDisponibles.map((curso) => (
                                                    <option key={curso} value={curso}>
                                                        {curso}
                                                    </option>
                                                ))}
                                            </select>
                                            {erroresEdicion.curso && <p className="mt-1 text-sm text-red-600">{erroresEdicion.curso}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Clase
                                            </label>
                                            <select
                                                name="clase"
                                                value={formularioEdicion.clase}
                                                onChange={handleChangeEdicion}
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.clase ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            >
                                                <option value="">Selecciona clase</option>
                                                {["A", "B", "C", "D"].map((clase) => (
                                                    <option key={clase} value={clase}>
                                                        {clase}
                                                    </option>
                                                ))}
                                            </select>
                                            {erroresEdicion.clase && <p className="mt-1 text-sm text-red-600">{erroresEdicion.clase}</p>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Nueva Contraseña (dejar en blanco para no cambiar)
                                            </label>
                                            <input
                                                type="password"
                                                name="password"
                                                value={formularioEdicion.password || ""}
                                                onChange={handleChangeEdicion}
                                                placeholder="Nueva contraseña"
                                                className={`w-full px-4 py-2 rounded-lg border ${erroresEdicion.password ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            />
                                            {erroresEdicion.password && <p className="mt-1 text-sm text-red-600">{erroresEdicion.password}</p>}
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                                Foto del Alumno
                                            </label>
                                            <div className="flex justify-center flex-col items-center">
                                                <label className={`relative w-40 h-40 rounded-full border-2 border-dashed cursor-pointer overflow-hidden ${erroresEdicion.foto ? 'border-red-500' : 'border-gray-300'}`}>
                                                    {previewEdicion ? (
                                                        <img
                                                            src={previewEdicion}
                                                            alt="Preview"
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center h-full">
                                                            <FaUser className="w-10 h-10 text-gray-400" />
                                                            <span className="text-xs text-gray-500 mt-2">Haz clic para cambiar</span>
                                                        </div>
                                                    )}
                                                    <input
                                                        id="fotoEdicion"
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleImagenEdicion}
                                                        className="hidden"
                                                    />
                                                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                        <FaEdit className="text-white text-xl" />
                                                    </div>
                                                </label>
                                                {erroresEdicion.foto && <p className="mt-2 text-sm text-red-600">{erroresEdicion.foto}</p>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-end space-x-3 mt-6">
                                        <button
                                            onClick={() => {
                                                setAlumnoEditando(null);
                                                setErroresEdicion({});
                                            }}
                                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={guardarEdicion}
                                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                                        >
                                            <FaSave className="mr-2" /> Guardar Cambios
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {usuarioRol === "alumno" && (
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
                            <div className="flex flex-col md:flex-row items-center">
                                <div className="relative mb-4 md:mb-0">
                                    <img
                                        src={`http://localhost/Schoolmatic/backend/uploads/${formData.foto}`}
                                        alt={`${formData.nombre} ${formData.apellidos}`}
                                        className="w-24 h-24 rounded-full object-cover border-4 border-white"
                                    />
                                    <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
                                </div>
                                <div className="md:ml-6 text-center md:text-left">
                                    <h1 className="text-2xl font-bold">
                                        {formData.nombre} {formData.apellidos}
                                    </h1>
                                    <div className="flex flex-wrap justify-center md:justify-start mt-2">
                                        <span className="bg-indigo-800 bg-opacity-50 px-3 py-1 rounded-full text-sm mr-2 mb-2 flex items-center">
                                            <FaGraduationCap className="mr-1" /> {formData.curso} {formData.tipo}
                                        </span>
                                        <span className="bg-indigo-800 bg-opacity-50 px-3 py-1 rounded-full text-sm mr-2 mb-2 flex items-center">
                                            <FaSchool className="mr-1" /> Clase {formData.clase}
                                        </span>
                                        <span className="bg-indigo-800 bg-opacity-50 px-3 py-1 rounded-full text-sm mr-2 mb-2 flex items-center">
                                            <FaIdCard className="mr-1" /> {formData.dni}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <form onSubmit={handleUpdate} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nombre
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.nombre || ""}
                                                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${errores.nombre ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                                disabled={!edicion}
                                            />
                                            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errores.nombre && <p className="mt-1 text-sm text-red-600">{errores.nombre}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Apellidos
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.apellidos || ""}
                                                onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                                                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${errores.apellidos ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                                disabled={!edicion}
                                            />
                                            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errores.apellidos && <p className="mt-1 text-sm text-red-600">{errores.apellidos}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Teléfono
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                value={formData.telefono || ""}
                                                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                                                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${errores.telefono ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                                disabled={!edicion}
                                            />
                                            <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errores.telefono && <p className="mt-1 text-sm text-red-600">{errores.telefono}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            DNI
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.dni || ""}
                                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-gray-100"
                                                disabled
                                            />
                                            <FaIdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Curso
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.curso || ""}
                                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-gray-100"
                                                disabled
                                            />
                                            <FaGraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Tipo
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.tipo || ""}
                                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-gray-100"
                                                disabled
                                            />
                                            <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Clase
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={formData.clase || ""}
                                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-gray-100"
                                                disabled
                                            />
                                            <FaSchool className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nueva Contraseña (dejar en blanco para no cambiar)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="password"
                                                value={formData.password || ""}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${errores.password ? 'border-red-500' : 'border-gray-300'} focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                                disabled={!edicion}
                                                placeholder="••••••••"
                                            />
                                            <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errores.password && <p className="mt-1 text-sm text-red-600">{errores.password}</p>}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-3">
                                            Foto de perfil
                                        </label>
                                        <div className="flex flex-col items-center">
                                            <label
                                                className={`relative flex items-center justify-center w-40 h-40 rounded-full border-2 border-dashed ${!edicion ? 'cursor-not-allowed' : 'cursor-pointer hover:border-indigo-600'} ${errores.foto ? 'border-red-500' : 'border-gray-300'}`}
                                                style={{ overflow: 'hidden' }}
                                            >
                                                {previewURL ? (
                                                    <img
                                                        src={previewURL}
                                                        alt="Preview"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : formData.foto ? (
                                                    <img
                                                        src={`http://localhost/Schoolmatic/backend/uploads/${formData.foto}`}
                                                        alt="Current"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center">
                                                        <FaUser className="w-10 h-10 text-gray-400" />
                                                        <span className="text-xs text-gray-500 mt-2">Haz clic para subir</span>
                                                    </div>
                                                )}
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                    className="hidden"
                                                    disabled={!edicion}
                                                />
                                                {edicion && (
                                                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                                        <FaEdit className="text-white text-xl" />
                                                    </div>
                                                )}
                                            </label>
                                            {errores.foto && <p className="mt-2 text-sm text-red-600">{errores.foto}</p>}
                                            {edicion && (
                                                <p className="mt-3 text-sm text-gray-500 text-center">
                                                    Haz clic en la imagen para cambiar tu foto de perfil
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {edicion ? (
                                    <div className="flex justify-end space-x-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={handleCancelarEdicion}
                                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                                        >
                                            <FaSave className="mr-2" /> Guardar Cambios
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex justify-end pt-4">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEdicion(true);
                                                setOriginalData(formData);
                                                setErrores({});
                                            }}
                                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center"
                                        >
                                            <FaEdit className="mr-2" /> Editar Datos
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Alumnos;