// App.jsx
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

// Importamos los iconos necesarios
import {
  FaHome,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaClipboardList,
  FaBook,
  FaFileAlt,
  FaChartBar,
  FaCalendarAlt,
  FaSignOutAlt
} from 'react-icons/fa';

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
      <div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {isAuthenticated && (
          <header className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-4 shadow-lg shrink-0">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
              {/* Logo y título */}
              <div className="flex items-center mb-4 md:mb-0">
                <img
                  src={logo}
                  alt="Logo"
                  className="h-14 w-14 rounded-full mr-3 object-cover border-4 border-indigo-100 shadow-lg"
                />
                <h1 className="text-2xl font-bold tracking-wide select-none">Schoolmatic</h1>
              </div>

              {/* Navegación */}
              <nav className="flex flex-wrap gap-3 justify-center md:justify-end flex-grow">
                <Link
                  to="/inicio"
                  className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                >
                  <FaHome className="mr-2" />
                  Inicio
                </Link>

                {rol !== "profesor" && (
                  <Link
                    to="/alumnos"
                    className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                  >
                    <FaUserGraduate className="mr-2" />
                    {rol === "admin" ? "Alumnos" : "Mis datos"}
                  </Link>
                )}

                {rol !== "alumno" && (
                  <Link
                    to="/profesores"
                    className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                  >
                    <FaChalkboardTeacher className="mr-2" />
                    {rol === "admin" ? "Profesores" : "Mis datos"}
                  </Link>
                )}

                <Link
                  to="/asistencia"
                  className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                >
                  <FaClipboardList className="mr-2" />
                  {rol === "alumno"
                    ? "Asistencias"
                    : rol === "profesor"
                      ? "Faltas de asistencia"
                      : "Asignación clases"}
                </Link>

                {rol !== "alumno" && rol !== "admin" && (
                  <Link
                    to="/notas"
                    className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                  >
                    <FaBook className="mr-2" />
                    Evaluaciones
                  </Link>
                )}

                {rol !== "profesor" && rol !== "admin" && (
                  <Link
                    to="/boletin"
                    className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                  >
                    <FaFileAlt className="mr-2" />
                    Notas
                  </Link>
                )}

                {rol !== "alumno" && rol !== "profesor" && (
                  <Link
                    to="/resumen"
                    className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                  >
                    <FaChartBar className="mr-2" />
                    Resumen calificaciones
                  </Link>
                )}

                <Link
                  to="/calendario"
                  className="flex items-center bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                >
                  <FaCalendarAlt className="mr-2" />
                  Calendario
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-xl shadow hover:shadow-lg transition-all duration-200"
                >
                  <FaSignOutAlt className="mr-2" />
                  Cerrar sesión
                </button>
              </nav>
            </div>
        </header>
        )}

        <main className="flex-grow p-4 md:p-6 bg-gradient-to-b from-blue-50 to-indigo-50">
          <div className="max-w-screen-2xl mx-auto">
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
          </div>
        </main>

        {isAuthenticated && (
          <footer className="bg-gradient-to-r from-indigo-700 to-purple-800 text-white p-4 text-center shrink-0">
            <div className="max-w-7xl mx-auto">
              <p className="font-medium">&copy; 2025 Schoolmatic. Todos los derechos reservados.</p>
              <p className="text-sm text-indigo-200 mt-1">Desarrollado por Hugo Bravo Cuesta</p>
            </div>
          </footer>
        )}
      </div>
    </Router>
  );
}

export default App;