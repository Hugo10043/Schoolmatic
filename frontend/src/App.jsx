import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './App.css';
import logo from './assets/logo.png';

import Login from './pages/Login';
import Inicio from './pages/Inicio';
import Alumnos from './pages/Alumnos';
import Profesores from './pages/Profesores';
import Calendario from './pages/Calendario';
import Asistencia from './pages/Asistencia';
import Notas from './pages/Notas';
import BoletinNotas from './pages/BoletinNotas';
import Resumen from './pages/ResumenNotas';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const rol = localStorage.getItem("rol");

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    localStorage.removeItem("rol");
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        {isAuthenticated && (
          <header className="bg-green-700 text-white p-4 shadow-md shrink-0">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex items-center mb-4 md:mb-0">
                <img src={logo} alt="Logo" className="h-20 w-20 rounded-full mr-4 object-cover shadow-lg" />
                <h1 className="text-3xl font-bold tracking-wide">Schoolmatic</h1>
              </div>

              <nav className="flex flex-col md:flex-row gap-4 items-center">
                <Link
                  to="/inicio"
                  className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                >
                  Inicio
                </Link>
                {rol != "profesor" && (
                <Link
                  to="/alumnos"
                  className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                >
                {rol == "admin" ? "Alumnos" : "Mis datos"}
                </Link>
                )}
                {rol != "alumno" && (
                <Link
                  to="/profesores"
                  className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                >
                  {rol == "admin" ? "Profesores" : "Mis datos"}
                </Link>
                )}
                <Link
                  to="/asistencia"
                  className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                >
                  {rol === "alumno" ? "Asistencias": rol === "profesor" ? "Faltas de asistencia" : "Asignación clases"}
                </Link>
                {rol != "alumno" && rol !="admin" && (
                <Link
                  to="/notas"
                  className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                >
                  Evaluaciones
                </Link>
                )}
                {rol != "profesor" && rol != "admin" && (
                  <Link
                    to="/boletin"
                    className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                  >
                    Notas
                  </Link>
                )}
                {rol != "alumno" && rol != "profesor" && (
                  <Link
                    to="/resumen"
                    className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                  >
                    Resumen calificaciones
                  </Link>
                )}
                <Link
                  to="/calendario"
                  className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
                >
                  Calendario
                </Link>
                <button
                  onClick={handleLogout}
                  className=" bg-red-500 text-white font-semibold px-4 py-2 rounded-xl shadow hover:bg-red-400 transition"
                >
                  Cerrar sesión
                </button>
              </nav>
            </div>
          </header>
        )}

        <main className="flex-grow p-4 bg-green-50">
          <Routes>
            <Route
              path="/"
              element={
                isAuthenticated ? (
                  <Navigate to="/inicio" />
                ) : (
                  <Login onLogin={() => setIsAuthenticated(true)} />
                )
              }
            />
            <Route
              path="/inicio"
              element={isAuthenticated ? <Inicio /> : <Navigate to="/" />}
            />
            <Route
              path="/alumnos"
              element={isAuthenticated ? <Alumnos /> : <Navigate to="/" />}
            />
            <Route
              path="/profesores"
              element={isAuthenticated ? <Profesores /> : <Navigate to="/" />}
            />
            <Route
              path="/calendario"
              element={isAuthenticated ? <Calendario /> : <Navigate to="/" />}
            />
            <Route
              path="/asistencia"
              element={isAuthenticated ? <Asistencia /> : <Navigate to="/" />}
            />
            <Route
              path="/notas"
              element={isAuthenticated ? <Notas /> : <Navigate to="/" />}
            />
            <Route
              path="/boletin"
              element={isAuthenticated ? <BoletinNotas /> : <Navigate to="/" />}
            />
            <Route
              path="/resumen"
              element={isAuthenticated ? <Resumen /> : <Navigate to="/" />}
            />
          </Routes>
        </main>

        {isAuthenticated && (
          <footer className="bg-green-700 text-white p-4 text-center shrink-0">
            <p>&copy; 2025 Schoolmatic. Todos los derechos reservados.</p>
            <p>Desarrollado por Hugo Bravo Cuesta</p>
          </footer>
        )}
      </div>
    </Router>
  );
}

export default App;