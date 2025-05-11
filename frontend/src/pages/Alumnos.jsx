import { useEffect, useState } from 'react';

function Alumnos() {
    const [alumnos, setAlumnos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

      // Estado para el formulario
  const [nuevoAlumno, setNuevoAlumno] = useState({
    nombre: "",
    apellidos: "",
    telefono: "",
    dni: "",
    curso: "",
    tipo: "",
    clase: "",
    foto: "mifoto.png", // valor por defecto
  });

    useEffect(() => {
        fetch('http://localhost/Schoolmatic/backend/api/apiAlumno.php')
            .then((res) => {
                if (!res.ok) throw new Error('Error al obtener los alumnos');
                return res.json();
            })
            .then((data) => {
                setAlumnos(data.datos);
                setCargando(false);
            })
            .catch((err) => {
                setError(err.message);
                setCargando(false);
            });
    }, []);

    const handleInputChange = (e) => {
        setNuevoAlumno({ ...nuevoAlumno, [e.target.name]: e.target.value });
      };

    const handleAgregarAlumno = (e) => {
        e.preventDefault();

        fetch("http://localhost/Schoolmatic/backend/api/apiAlumno.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nuevoAlumno),
        })
            .then((res) => {
                if (!res.ok) {
                    return res.json().then(err => { throw new Error(err.error || "Error al agregar alumno") });
                }
                return res.json();
            })
            .then((data) => {
                alert("Alumno agregado correctamente");
                // Recargar la lista
                setAlumnos((prev) => [...prev, { ...nuevoAlumno, id: data.id || Date.now() }]);
                // Limpiar el formulario
                setNuevoAlumno({
                    nombre: "",
                    apellidos: "",
                    telefono: "",
                    dni: "",
                    curso: "",
                    tipo: "",
                    clase: "",
                    foto: "mifoto.png",
                });
            })
            .catch((err) => alert(err.message)); // Muestra el mensaje específico del backend
    };

    if (cargando) return <p className="text-center mt-4">Cargando alumnos...</p>;
    if (error) return <p className="text-center text-red-500">{error}</p>;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-green-800">Listado de Alumnos</h2>

            {cargando ? (
                <p className="text-gray-500">Cargando...</p>
            ) : error ? (
                <p className="text-red-600">Error: {error}</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {alumnos.map((alumno) => (
                        <div
                            key={alumno.id}
                            className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition"
                        >
                            <img
                                src={`http://localhost/tu-api/fotos/${alumno.foto}`}
                                alt={alumno.nombre}
                                className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-4 border-green-300"
                            />
                            <h3 className="text-xl font-semibold text-center text-green-800">
                                {alumno.nombre} {alumno.apellidos}
                            </h3>
                            <p className="text-center text-gray-600">{alumno.curso} {alumno.tipo} - Clase {alumno.clase}</p>
                            <p className="text-center text-gray-500 mt-2">📞 {alumno.telefono}</p>
                            <p className="text-center text-gray-400">DNI: {alumno.dni}</p>
                        </div>
                    ))}
                </div>
            )}
            <div className="bg-white rounded-2xl shadow-lg p-8 mt-10 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-6 text-green-800 text-center">Añadir Nuevo Alumno</h2>

                <form onSubmit={handleAgregarAlumno} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col">
                        <label htmlFor="nombre" className="mb-1 text-sm font-medium text-gray-700">Nombre</label>
                        <input
                            id="nombre"
                            name="nombre"
                            value={nuevoAlumno.nombre}
                            onChange={handleInputChange}
                            placeholder="Nombre"
                            required
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="apellidos" className="mb-1 text-sm font-medium text-gray-700">Apellidos</label>
                        <input
                            id="apellidos"
                            name="apellidos"
                            value={nuevoAlumno.apellidos}
                            onChange={handleInputChange}
                            placeholder="Apellidos"
                            required
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="telefono" className="mb-1 text-sm font-medium text-gray-700">Teléfono</label>
                        <input
                            id="telefono"
                            name="telefono"
                            type="tel"
                            value={nuevoAlumno.telefono}
                            onChange={handleInputChange}
                            placeholder="Teléfono"
                            required
                            pattern="[0-9]*"
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="dni" className="mb-1 text-sm font-medium text-gray-700">DNI</label>
                        <input
                            id="dni"
                            name="dni"
                            value={nuevoAlumno.dni}
                            onChange={handleInputChange}
                            placeholder="DNI"
                            required
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="curso" className="mb-1 text-sm font-medium text-gray-700">Curso</label>
                        <input
                            id="curso"
                            name="curso"
                            value={nuevoAlumno.curso}
                            onChange={handleInputChange}
                            placeholder="Curso"
                            required
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="tipo" className="mb-1 text-sm font-medium text-gray-700">Tipo</label>
                        <input
                            id="tipo"
                            name="tipo"
                            value={nuevoAlumno.tipo}
                            onChange={handleInputChange}
                            placeholder="Tipo (ESO, Primaria...)"
                            required
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="clase" className="mb-1 text-sm font-medium text-gray-700">Clase</label>
                        <input
                            id="clase"
                            name="clase"
                            value={nuevoAlumno.clase}
                            onChange={handleInputChange}
                            placeholder="Clase (A, B, C...)"
                            required
                            className="p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                        />
                    </div>

                    <div className="flex flex-col justify-end">
                        <button
                            type="submit"
                            className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition duration-200"
                        >
                            Agregar Alumno
                        </button>
                    </div>
                </form>
            </div>


        </div>
    );
      
}

export default Alumnos;
