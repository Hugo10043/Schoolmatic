import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import logo from './assets/logo.png';

import Inicio from './pages/Inicio';
import Alumnos from './pages/Alumnos';
import Profesores from './pages/Profesores';

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <header className="bg-green-700 text-white p-4 shadow-md shrink-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center mb-4 md:mb-0">
            <img src={logo} alt="Logo" className="h-20 w-20 rounded-full mr-4 object-cover shadow-lg" />
            <h1 className="text-3xl font-bold tracking-wide">Schoolmatic</h1>
          </div>

          <nav className="flex flex-col md:flex-row gap-4 items-center">
            <Link
              to="/"
              className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
            >
              Inicio
            </Link>
            <Link
              to="/alumnos"
              className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
            >
              Alumnos
            </Link>
            <Link
              to="/profesores"
              className="bg-white text-green-700 font-semibold px-4 py-2 rounded-xl shadow hover:bg-green-100 transition"
            >
              Profesores
            </Link>
          </nav>
        </div>
      </header>


        <main className="flex-grow p-4 bg-green-50">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/alumnos" element={<Alumnos />} />
            <Route path="/profesores" element={<Profesores />} />
          </Routes>
        </main>

        <footer className="bg-green-700 text-white p-4 text-center shrink-0">
        <p>&copy; 2025 Schoolmatic. Todos los derechos reservados.</p>
        <p>Desarrollado por Hugo Bravo Cuesta</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
