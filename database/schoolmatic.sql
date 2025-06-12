-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 12-06-2025 a las 13:53:02
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `schoolmatic`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `alumnos`
--

CREATE TABLE `alumnos` (
  `id` int(3) NOT NULL,
  `nombre` varchar(20) NOT NULL,
  `apellidos` varchar(50) NOT NULL,
  `telefono` int(9) NOT NULL,
  `dni` varchar(9) NOT NULL,
  `curso` varchar(2) NOT NULL,
  `tipo` varchar(15) NOT NULL,
  `clase` varchar(1) NOT NULL,
  `foto` varchar(300) NOT NULL,
  `usuario_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `alumnos`
--

INSERT INTO `alumnos` (`id`, `nombre`, `apellidos`, `telefono`, `dni`, `curso`, `tipo`, `clase`, `foto`, `usuario_id`) VALUES
(1, 'Sofía', 'García López', 611111111, '12345678A', '1º', 'Primaria', 'A', 'default.png', 2),
(2, 'Martín', 'Rodríguez Pérez', 622222222, '87654321B', '1º', 'Primaria', 'A', 'default.png', 3),
(3, 'Lucía', 'Fernández Gómez', 633333333, '23456789C', '1º', 'Primaria', 'B', 'default.png', 4),
(4, 'Hugo', 'Martínez Ruiz', 644444444, '98765432D', '1º', 'Primaria', 'B', 'default.png', 5),
(5, 'Valeria', 'López Sánchez', 655555555, '34567890E', '2º', 'Primaria', 'A', 'default.png', 6),
(6, 'Daniel', 'González Martín', 666666666, '09876543F', '2º', 'Primaria', 'A', 'default.png', 7),
(7, 'Emma', 'Hernández Jiménez', 677777777, '45678901G', '2º', 'Primaria', 'B', 'default.png', 8),
(8, 'Adrián', 'Pérez Díaz', 688888888, '10987654H', '2º', 'Primaria', 'B', 'default.png', 9),
(9, 'Mia', 'Sanz Moreno', 699999999, '56789012I', '3º', 'Primaria', 'A', 'default.png', 10),
(10, 'Enzo', 'Romero Álvarez', 600000001, '21098765J', '3º', 'Primaria', 'A', 'default.png', 11),
(11, 'Olivia', 'Torres Blanco', 611111112, '67890123K', '3º', 'Primaria', 'B', 'default.png', 12),
(12, 'Thiago', 'Díaz Navarro', 622222223, '32109876L', '3º', 'Primaria', 'B', 'default.png', 13),
(13, 'Camila', 'Vargas Molina', 633333334, '78901234M', '4º', 'Primaria', 'A', 'default.png', 14),
(14, 'Liam', 'Ortega Delgado', 644444445, '43210987N', '4º', 'Primaria', 'A', 'default.png', 15),
(15, 'Valentina', 'Castro Ramírez', 655555556, '89012345O', '4º', 'Primaria', 'B', 'default.png', 16),
(16, 'Mateo', 'Santos Iglesias', 666666667, '54321098P', '4º', 'Primaria', 'B', 'default.png', 17),
(17, 'Julia', 'Molina Vega', 677777778, '90123456Q', '1º', 'ESO', 'A', 'default.png', 18),
(18, 'Leo', 'Gil Serrano', 688888889, '65432109R', '1º', 'ESO', 'A', 'default.png', 19),
(19, 'Paula', 'Carmona Marín', 699999990, '01234567S', '1º', 'ESO', 'B', 'default.png', 20),
(20, 'Alejandro', 'Reyes Cabrera', 600000002, '76543210T', '1º', 'ESO', 'B', 'default.png', 21),
(21, 'Alba', 'Flores Fuentes', 611111113, '12345098U', '2º', 'ESO', 'A', 'default.png', 22),
(22, 'David', 'Méndez León', 622222224, '87654329V', '2º', 'ESO', 'A', 'default.png', 23),
(23, 'Carla', 'Caballero Peña', 633333335, '23456098W', '2º', 'ESO', 'B', 'default.png', 24),
(24, 'Pablo', 'Núñez Calvo', 644444446, '98765438X', '2º', 'ESO', 'B', 'default.png', 25),
(25, 'Marina', 'Prieto Crespo', 655555557, '34567098Y', '3º', 'ESO', 'A', 'default.png', 26),
(26, 'Diego', 'Vega Campos', 666666668, '09876345Z', '3º', 'ESO', 'A', 'default.png', 27),
(27, 'Sara', 'Herrera Méndez', 677777779, '45678098A', '3º', 'ESO', 'B', 'default.png', 28),
(28, 'Nicolás', 'Lorenzo Pascual', 688888890, '10987653B', '3º', 'ESO', 'B', 'default.png', 29),
(29, 'Elena', 'Santiago Vidal', 699999991, '56789098C', '4º', 'ESO', 'A', 'default.png', 30),
(30, 'Javier', 'Benítez Marcos', 600000003, '21098762D', '4º', 'ESO', 'A', 'default.png', 31),
(31, 'Claudia', 'Ibrahim Suárez', 611111114, '67890198E', '4º', 'ESO', 'B', 'default.png', 32),
(32, 'Marcos', 'Rivas Aguilar', 622222225, '32109879F', '4º', 'ESO', 'B', 'default.png', 33),
(33, 'Vega', 'Mora Sanz', 633333336, '78901298G', '1º', 'Bachillerato', 'A', 'default.png', 34),
(34, 'Gabriel', 'Vicente Pardo', 644444447, '43210986H', '1º', 'Bachillerato', 'A', 'default.png', 35),
(35, 'Lara', 'Soto Rojas', 655555558, '89012398I', '1º', 'Bachillerato', 'B', 'default.png', 36),
(36, 'Adam', 'Luna Medina', 666666669, '54321097J', '1º', 'Bachillerato', 'B', 'default.png', 37),
(37, 'Nora', 'Rey Soler', 677777780, '90123498K', '2º', 'Bachillerato', 'A', 'default.png', 38),
(38, 'Eric', 'Bravo Cortés', 688888891, '65432108L', '2º', 'Bachillerato', 'A', 'default.png', 39),
(39, 'Lola', 'Gallardo Palma', 699999992, '01234598M', '2º', 'Bachillerato', 'B', 'default.png', 40),
(40, 'Omar', 'Rojas Ortega', 600000004, '76543219N', '2º', 'Bachillerato', 'B', 'default.png', 41),
(41, 'Aitana', 'Silva Ferrer', 611111115, '12345987O', '1º', 'Bachillerato', 'A', 'default.png', 42),
(42, 'Ian', 'Campos Cruz', 622222226, '87654328P', '1º', 'Bachillerato', 'A', 'default.png', 43),
(43, 'Celia', 'Santana Vega', 633333337, '23456987Q', '1º', 'Bachillerato', 'B', 'default.png', 44),
(44, 'Amir', 'Pastor Santiago', 644444448, '98765437R', '1º', 'Bachillerato', 'B', 'default.png', 45),
(45, 'Nadia', 'Montero Duran', 655555559, '34567987S', '2º', 'Bachillerato', 'A', 'default.png', 46),
(46, 'Nil', 'Hidalgo Guzmán', 666666670, '09876532T', '2º', 'Bachillerato', 'A', 'default.png', 47),
(47, 'Ariadna', 'Lozano Ibáñez', 677777781, '45678987U', '2º', 'Bachillerato', 'B', 'default.png', 48),
(48, 'Youssef', 'Márquez Ruiz', 688888892, '10987652V', '2º', 'Bachillerato', 'B', 'default.png', 49);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `asistencias`
--

CREATE TABLE `asistencias` (
  `id` int(11) NOT NULL,
  `id_alumno` int(3) NOT NULL,
  `id_profesor` int(3) NOT NULL,
  `fecha` date NOT NULL,
  `estado` enum('Presente','Ausente','Justificada') NOT NULL,
  `comentario` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `asistencias`
--

INSERT INTO `asistencias` (`id`, `id_alumno`, `id_profesor`, `fecha`, `estado`, `comentario`) VALUES
(1, 1, 1, '2025-01-10', 'Presente', ''),
(2, 1, 1, '2025-01-17', 'Ausente', 'Gripe'),
(3, 1, 1, '2025-02-05', 'Presente', ''),
(4, 1, 1, '2025-03-12', 'Justificada', 'Visita médica'),
(5, 1, 1, '2025-04-15', 'Presente', ''),
(6, 2, 1, '2025-01-10', 'Presente', ''),
(7, 2, 1, '2025-01-17', 'Presente', ''),
(8, 2, 1, '2025-02-05', 'Ausente', 'Fiebre'),
(9, 2, 1, '2025-03-12', 'Presente', ''),
(10, 2, 1, '2025-04-15', 'Justificada', 'Problemas familiares'),
(11, 5, 2, '2025-01-10', 'Ausente', 'Resfriado'),
(12, 5, 2, '2025-01-17', 'Presente', ''),
(13, 5, 2, '2025-02-05', 'Presente', ''),
(14, 5, 2, '2025-03-12', 'Presente', ''),
(15, 5, 2, '2025-04-15', 'Ausente', 'Dolor de garganta'),
(16, 6, 2, '2025-01-10', 'Presente', ''),
(17, 6, 2, '2025-01-17', 'Ausente', 'Vómitos'),
(18, 6, 2, '2025-02-05', 'Justificada', 'Consulta dentista'),
(19, 6, 2, '2025-03-12', 'Presente', ''),
(20, 6, 2, '2025-04-15', 'Presente', ''),
(21, 18, 7, '2025-01-10', 'Presente', ''),
(22, 18, 7, '2025-01-17', 'Presente', ''),
(23, 18, 7, '2025-02-05', 'Ausente', 'Migraña'),
(24, 18, 7, '2025-03-12', 'Justificada', 'Competición deportiva'),
(25, 18, 7, '2025-04-15', 'Presente', ''),
(26, 19, 7, '2025-01-10', 'Ausente', 'Faringitis'),
(27, 19, 7, '2025-01-17', 'Presente', ''),
(28, 19, 7, '2025-02-05', 'Presente', ''),
(29, 19, 7, '2025-03-12', 'Ausente', 'Conjuntivitis'),
(30, 19, 7, '2025-04-15', 'Presente', ''),
(31, 22, 8, '2025-01-10', 'Presente', ''),
(32, 22, 8, '2025-01-17', 'Justificada', 'Trámite documentación'),
(33, 22, 8, '2025-02-05', 'Presente', ''),
(34, 22, 8, '2025-03-12', 'Presente', ''),
(35, 22, 8, '2025-04-15', 'Ausente', 'Esguince tobillo'),
(36, 23, 8, '2025-01-10', 'Presente', ''),
(37, 23, 8, '2025-01-17', 'Presente', ''),
(38, 23, 8, '2025-02-05', 'Ausente', 'Alergia primaveral'),
(39, 23, 8, '2025-03-12', 'Presente', ''),
(40, 23, 8, '2025-04-15', 'Presente', ''),
(41, 34, 13, '2025-01-10', 'Presente', ''),
(42, 34, 13, '2025-01-17', 'Ausente', 'Examen médico'),
(43, 34, 13, '2025-02-05', 'Presente', ''),
(44, 34, 13, '2025-03-12', 'Presente', ''),
(45, 34, 13, '2025-04-15', 'Justificada', 'Viaje familiar'),
(46, 35, 13, '2025-01-10', 'Ausente', 'Gastroenteritis'),
(47, 35, 13, '2025-01-17', 'Presente', ''),
(48, 35, 13, '2025-02-05', 'Presente', ''),
(49, 35, 13, '2025-03-12', 'Ausente', 'Congreso juvenil'),
(50, 35, 13, '2025-04-15', 'Presente', ''),
(51, 38, 14, '2025-01-10', 'Presente', ''),
(52, 38, 14, '2025-01-17', 'Presente', ''),
(53, 38, 14, '2025-02-05', 'Justificada', 'Preparación selectividad'),
(54, 38, 14, '2025-03-12', 'Ausente', 'Bronquitis'),
(55, 38, 14, '2025-04-15', 'Presente', ''),
(56, 39, 14, '2025-01-10', 'Presente', ''),
(57, 39, 14, '2025-01-17', 'Ausente', 'Operación familiar'),
(58, 39, 14, '2025-02-05', 'Presente', ''),
(59, 39, 14, '2025-03-12', 'Presente', ''),
(60, 39, 14, '2025-04-15', 'Ausente', 'Fiebre alta');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notas`
--

CREATE TABLE `notas` (
  `id` int(11) NOT NULL,
  `id_alumno` int(3) NOT NULL,
  `id_profesor` int(3) NOT NULL,
  `trimestre` enum('1','2','3') NOT NULL,
  `materia` varchar(30) NOT NULL,
  `nota` decimal(4,2) NOT NULL,
  `fecha_registro` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `notas`
--

INSERT INTO `notas` (`id`, `id_alumno`, `id_profesor`, `trimestre`, `materia`, `nota`, `fecha_registro`) VALUES
(1, 1, 1, '1', 'Matemáticas', 7.50, '2025-01-15'),
(2, 1, 1, '2', 'Matemáticas', 8.00, '2025-03-20'),
(3, 1, 1, '3', 'Matemáticas', 8.50, '2025-06-10'),
(4, 1, 5, '1', 'Inglés', 8.00, '2025-01-15'),
(5, 1, 5, '2', 'Inglés', 8.50, '2025-03-20'),
(6, 1, 5, '3', 'Inglés', 9.00, '2025-06-10'),
(7, 2, 1, '1', 'Matemáticas', 6.50, '2025-01-15'),
(8, 2, 1, '2', 'Matemáticas', 7.00, '2025-03-20'),
(9, 2, 1, '3', 'Matemáticas', 7.50, '2025-06-10'),
(10, 2, 5, '1', 'Inglés', 7.50, '2025-01-15'),
(11, 2, 5, '2', 'Inglés', 8.00, '2025-03-20'),
(12, 2, 5, '3', 'Inglés', 8.50, '2025-06-10'),
(13, 5, 2, '1', 'Lengua', 8.00, '2025-01-15'),
(14, 5, 2, '2', 'Lengua', 8.50, '2025-03-20'),
(15, 5, 2, '3', 'Lengua', 9.00, '2025-06-10'),
(16, 5, 6, '1', 'Educación Física', 9.50, '2025-01-15'),
(17, 5, 6, '2', 'Educación Física', 9.00, '2025-03-20'),
(18, 5, 6, '3', 'Educación Física', 10.00, '2025-06-10'),
(19, 6, 2, '1', 'Lengua', 7.00, '2025-01-15'),
(20, 6, 2, '2', 'Lengua', 7.50, '2025-03-20'),
(21, 6, 2, '3', 'Lengua', 8.00, '2025-06-10'),
(22, 6, 6, '1', 'Educación Física', 8.50, '2025-01-15'),
(23, 6, 6, '2', 'Educación Física', 9.00, '2025-03-20'),
(24, 6, 6, '3', 'Educación Física', 9.50, '2025-06-10'),
(25, 18, 7, '1', 'Matemáticas', 8.50, '2025-01-15'),
(26, 18, 7, '2', 'Matemáticas', 9.00, '2025-03-20'),
(27, 18, 7, '3', 'Matemáticas', 9.50, '2025-06-10'),
(28, 18, 11, '1', 'Biología', 8.00, '2025-01-15'),
(29, 18, 11, '2', 'Biología', 8.50, '2025-03-20'),
(30, 18, 11, '3', 'Biología', 9.00, '2025-06-10'),
(31, 19, 7, '1', 'Matemáticas', 6.50, '2025-01-15'),
(32, 19, 7, '2', 'Matemáticas', 7.00, '2025-03-20'),
(33, 19, 7, '3', 'Matemáticas', 7.50, '2025-06-10'),
(34, 19, 11, '1', 'Biología', 7.00, '2025-01-15'),
(35, 19, 11, '2', 'Biología', 7.50, '2025-03-20'),
(36, 19, 11, '3', 'Biología', 8.00, '2025-06-10'),
(37, 22, 8, '1', 'Historia', 8.00, '2025-01-15'),
(38, 22, 8, '2', 'Historia', 8.50, '2025-03-20'),
(39, 22, 8, '3', 'Historia', 9.00, '2025-06-10'),
(40, 22, 12, '1', 'Tecnología', 8.50, '2025-01-15'),
(41, 22, 12, '2', 'Tecnología', 9.00, '2025-03-20'),
(42, 22, 12, '3', 'Tecnología', 9.50, '2025-06-10'),
(43, 23, 8, '1', 'Historia', 7.00, '2025-01-15'),
(44, 23, 8, '2', 'Historia', 7.50, '2025-03-20'),
(45, 23, 8, '3', 'Historia', 8.00, '2025-06-10'),
(46, 23, 12, '1', 'Tecnología', 7.50, '2025-01-15'),
(47, 23, 12, '2', 'Tecnología', 8.00, '2025-03-20'),
(48, 23, 12, '3', 'Tecnología', 8.50, '2025-06-10'),
(49, 34, 13, '1', 'Física', 8.00, '2025-01-15'),
(50, 34, 13, '2', 'Física', 8.50, '2025-03-20'),
(51, 34, 13, '3', 'Física', 9.00, '2025-06-10'),
(52, 34, 15, '1', 'Filosofía', 8.50, '2025-01-15'),
(53, 34, 15, '2', 'Filosofía', 9.00, '2025-03-20'),
(54, 34, 15, '3', 'Filosofía', 9.50, '2025-06-10'),
(55, 35, 13, '1', 'Física', 6.50, '2025-01-15'),
(56, 35, 13, '2', 'Física', 7.00, '2025-03-20'),
(57, 35, 13, '3', 'Física', 7.50, '2025-06-10'),
(58, 35, 15, '1', 'Filosofía', 7.00, '2025-01-15'),
(59, 35, 15, '2', 'Filosofía', 7.50, '2025-03-20'),
(60, 35, 15, '3', 'Filosofía', 8.00, '2025-06-10'),
(61, 38, 14, '1', 'Economía', 8.50, '2025-01-15'),
(62, 38, 14, '2', 'Economía', 9.00, '2025-03-20'),
(63, 38, 14, '3', 'Economía', 9.50, '2025-06-10'),
(64, 38, 19, '1', 'Informática', 9.00, '2025-01-15'),
(65, 38, 19, '2', 'Informática', 9.50, '2025-03-20'),
(66, 38, 19, '3', 'Informática', 10.00, '2025-06-10'),
(67, 39, 14, '1', 'Economía', 7.50, '2025-01-15'),
(68, 39, 14, '2', 'Economía', 8.00, '2025-03-20'),
(69, 39, 14, '3', 'Economía', 8.50, '2025-06-10'),
(70, 39, 19, '1', 'Informática', 8.00, '2025-01-15'),
(71, 39, 19, '2', 'Informática', 8.50, '2025-03-20'),
(72, 39, 19, '3', 'Informática', 9.00, '2025-06-10');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `profesores`
--

CREATE TABLE `profesores` (
  `id` int(3) NOT NULL,
  `nombre` varchar(20) NOT NULL,
  `apellidos` varchar(50) NOT NULL,
  `dni` varchar(9) NOT NULL,
  `materia` varchar(30) NOT NULL,
  `foto` varchar(300) NOT NULL,
  `usuario_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `profesores`
--

INSERT INTO `profesores` (`id`, `nombre`, `apellidos`, `dni`, `materia`, `foto`, `usuario_id`) VALUES
(1, 'Laura', 'Gómez Martínez', '11223344A', 'Matemáticas', 'default.png', 50),
(2, 'Carlos', 'Ruiz Hernández', '22334455B', 'Lengua y Literatura', 'default.png', 51),
(3, 'Marta', 'Díaz Fernández', '33445566C', 'Ciencias Naturales', 'default.png', 52),
(4, 'Javier', 'Sánchez López', '44556677D', 'Historia', 'default.png', 53),
(5, 'Elena', 'Pérez González', '55667788E', 'Inglés', 'default.png', 54),
(6, 'Pedro', 'Martín Jiménez', '66778899F', 'Educación Física', 'default.png', 55),
(7, 'Sara', 'Romero Moreno', '77889900G', 'Tecnología', 'default.png', 56),
(8, 'David', 'Álvarez Gutiérrez', '88990011H', 'Música', 'default.png', 57),
(9, 'Ana', 'Torres Navarro', '99001122I', 'Plástica', 'default.png', 58),
(10, 'Francisco', 'Gil Serrano', '00112233J', 'Física y Química', 'default.png', 59),
(11, 'Carmen', 'Vargas Molina', '11223344K', 'Biología', 'default.png', 60),
(12, 'Alberto', 'Castro Ramírez', '22334455L', 'Francés', 'default.png', 61),
(13, 'Isabel', 'Ortega Delgado', '33445566M', 'Latín', 'default.png', 62),
(14, 'Ricardo', 'Méndez León', '44556677N', 'Griego', 'default.png', 63),
(15, 'Beatriz', 'Flores Fuentes', '55667788O', 'Filosofía', 'default.png', 64),
(16, 'Manuel', 'Caballero Peña', '66778899P', 'Economía', 'default.png', 65),
(17, 'Teresa', 'Núñez Calvo', '77889900Q', 'Dibujo Técnico', 'default.png', 66),
(18, 'Alejandro', 'Prieto Crespo', '88990011R', 'Informática', 'default.png', 67),
(19, 'Eva', 'Vega Campos', '99001122S', 'Psicología', 'default.png', 68),
(20, 'Jorge', 'Herrera Méndez', '00112233T', 'Religión', 'default.png', 69);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `profesor_clases`
--

CREATE TABLE `profesor_clases` (
  `id_profesor` int(3) NOT NULL,
  `tipo_curso` varchar(15) NOT NULL,
  `curso` varchar(2) NOT NULL,
  `clase` varchar(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `profesor_clases`
--

INSERT INTO `profesor_clases` (`id_profesor`, `tipo_curso`, `curso`, `clase`) VALUES
(1, 'Primaria', '1º', 'A'),
(1, 'Primaria', '1º', 'B'),
(2, 'Primaria', '2º', 'A'),
(2, 'Primaria', '2º', 'B'),
(3, 'Primaria', '3º', 'A'),
(3, 'Primaria', '3º', 'B'),
(4, 'Primaria', '4º', 'A'),
(4, 'Primaria', '4º', 'B'),
(5, 'Primaria', '1º', 'A'),
(5, 'Primaria', '2º', 'B'),
(6, 'Primaria', '3º', 'A'),
(6, 'Primaria', '4º', 'B'),
(7, 'ESO', '1º', 'A'),
(7, 'ESO', '1º', 'B'),
(8, 'ESO', '2º', 'A'),
(8, 'ESO', '2º', 'B'),
(9, 'ESO', '3º', 'A'),
(9, 'ESO', '3º', 'B'),
(10, 'ESO', '4º', 'A'),
(10, 'ESO', '4º', 'B'),
(11, 'ESO', '1º', 'A'),
(11, 'ESO', '3º', 'B'),
(12, 'ESO', '2º', 'A'),
(12, 'ESO', '4º', 'B'),
(13, 'Bachillerato', '1º', 'A'),
(13, 'Bachillerato', '1º', 'B'),
(14, 'Bachillerato', '2º', 'A'),
(14, 'Bachillerato', '2º', 'B'),
(15, 'Bachillerato', '1º', 'A'),
(15, 'Bachillerato', '2º', 'A'),
(16, 'Bachillerato', '1º', 'B'),
(16, 'Bachillerato', '2º', 'B'),
(17, 'Bachillerato', '1º', 'A'),
(17, 'Bachillerato', '2º', 'B'),
(18, 'Bachillerato', '1º', 'B'),
(18, 'Bachillerato', '2º', 'A'),
(19, 'Bachillerato', '1º', 'A'),
(19, 'Bachillerato', '2º', 'A'),
(20, 'Bachillerato', '1º', 'B'),
(20, 'Bachillerato', '2º', 'B');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('alumno','profesor','admin') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `usuario`, `password_hash`, `rol`) VALUES
(1, 'admin', '$2y$10$78i.6bQr6gTmTupFrguBcO1P1dE.h9Zzi9waXnnXwLSPK.llQsqHW', 'admin'),
(2, 'alum1', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(3, 'alum2', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(4, 'alum3', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(5, 'alum4', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(6, 'alum5', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(7, 'alum6', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(8, 'alum7', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(9, 'alum8', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(10, 'alum9', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(11, 'alum10', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(12, 'alum11', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(13, 'alum12', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(14, 'alum13', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(15, 'alum14', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(16, 'alum15', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(17, 'alum16', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(18, 'alum17', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(19, 'alum18', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(20, 'alum19', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(21, 'alum20', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(22, 'alum21', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(23, 'alum22', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(24, 'alum23', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(25, 'alum24', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(26, 'alum25', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(27, 'alum26', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(28, 'alum27', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(29, 'alum28', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(30, 'alum29', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(31, 'alum30', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(32, 'alum31', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(33, 'alum32', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(34, 'alum33', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(35, 'alum34', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(36, 'alum35', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(37, 'alum36', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(38, 'alum37', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(39, 'alum38', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(40, 'alum39', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(41, 'alum40', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(42, 'alum41', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(43, 'alum42', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(44, 'alum43', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(45, 'alum44', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(46, 'alum45', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(47, 'alum46', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(48, 'alum47', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(49, 'alum48', '$2y$10$EcNjGFhlR2J1RBuFfnA1.OLIt0pLxvGKDC09GayJMpW87G0rBU15q', 'alumno'),
(50, 'profe1', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(51, 'profe2', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(52, 'profe3', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(53, 'profe4', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(54, 'profe5', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(55, 'profe6', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(56, 'profe7', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(57, 'profe8', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(58, 'profe9', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(59, 'profe10', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(60, 'profe11', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(61, 'profe12', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(62, 'profe13', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(63, 'profe14', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(64, 'profe15', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(65, 'profe16', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(66, 'profe17', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(67, 'profe18', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(68, 'profe19', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor'),
(69, 'profe20', '$2y$10$9qTPOY9/.DasSpu3roshReqeEasGu.nA/UrfEqhHr2.7BzbiSfY1S', 'profesor');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `alumnos`
--
ALTER TABLE `alumnos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `dni` (`dni`),
  ADD UNIQUE KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `asistencias`
--
ALTER TABLE `asistencias`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `idx_unique_asistencia` (`id_alumno`,`fecha`),
  ADD KEY `id_profesor` (`id_profesor`);

--
-- Indices de la tabla `notas`
--
ALTER TABLE `notas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `idx_unique_nota` (`id_alumno`,`id_profesor`,`trimestre`,`materia`),
  ADD KEY `id_profesor` (`id_profesor`);

--
-- Indices de la tabla `profesores`
--
ALTER TABLE `profesores`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `dni` (`dni`),
  ADD UNIQUE KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `profesor_clases`
--
ALTER TABLE `profesor_clases`
  ADD KEY `id_profesor` (`id_profesor`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario` (`usuario`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `alumnos`
--
ALTER TABLE `alumnos`
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT de la tabla `asistencias`
--
ALTER TABLE `asistencias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT de la tabla `notas`
--
ALTER TABLE `notas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=73;

--
-- AUTO_INCREMENT de la tabla `profesores`
--
ALTER TABLE `profesores`
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=70;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `alumnos`
--
ALTER TABLE `alumnos`
  ADD CONSTRAINT `alumnos_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `asistencias`
--
ALTER TABLE `asistencias`
  ADD CONSTRAINT `asistencias_ibfk_1` FOREIGN KEY (`id_alumno`) REFERENCES `alumnos` (`id`),
  ADD CONSTRAINT `asistencias_ibfk_2` FOREIGN KEY (`id_profesor`) REFERENCES `profesores` (`id`);

--
-- Filtros para la tabla `notas`
--
ALTER TABLE `notas`
  ADD CONSTRAINT `notas_ibfk_1` FOREIGN KEY (`id_alumno`) REFERENCES `alumnos` (`id`),
  ADD CONSTRAINT `notas_ibfk_2` FOREIGN KEY (`id_profesor`) REFERENCES `profesores` (`id`);

--
-- Filtros para la tabla `profesores`
--
ALTER TABLE `profesores`
  ADD CONSTRAINT `profesores_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `profesor_clases`
--
ALTER TABLE `profesor_clases`
  ADD CONSTRAINT `profesor_clases_ibfk_1` FOREIGN KEY (`id_profesor`) REFERENCES `profesores` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
