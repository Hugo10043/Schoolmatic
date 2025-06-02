-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 03-06-2025 a las 00:51:41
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
(1, 'Ana', 'López', 600123456, '2222222', '1º', 'ESO', 'B', 'foto_683e25ab79eb2.jpg', 1),
(2, 'javi', 'castaño ruiz', 655929476, '333333', '2º', 'Primaria', 'B', 'default.png', 2),
(3, 'test', 'test1', 666, '98p', '2º', 'Primaria', 'D', 'alumno_682b001d373bc.jpg', 3),
(4, 'test2', 'test2', 999, '23420', '4º', 'Primaria', 'C', 'default.png', 4),
(5, 'test3', 'testp', 664, '131v', '2º', 'Bachillerato', 'B', 'default.png', 5),
(6, 'test4', 'pp', 987, '91p', '1º', 'ESO', 'A', 'alumno_682b4a9ab8882.jpg', 6),
(7, 'kilo', 'kilito', 99, '88l', '1º', 'Bachillerato', 'A', 'alumno_682b4ac3b1854.png', 7),
(8, 'aaaa', 'aaaa', 5455, 'aaaaa', '4º', 'Primaria', 'B', 'alumno_683e2618b5b8b.jpg', 11),
(9, 'dqdq', 'dqdq', 131323, 'wqdqd', '1º', 'Primaria', 'A', 'alumno_683e272eb3fbe.jpg', 12),
(10, 'qqdq', 'dqdq', 2, 'qwsdq', '2º', 'ESO', 'C', 'alumno_683e28b61b79c.jpg', 15),
(11, 'ddddd', 'ddd', 32, 'wefwf', '3º', 'ESO', 'B', 'alumno_683e28c564477.jpg', 16);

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
(1, 1, 3, '2025-05-22', 'Justificada', 'IHUliuh'),
(2, 2, 3, '2025-05-22', 'Presente', ''),
(4, 5, 3, '2025-05-19', 'Ausente', ''),
(5, 6, 3, '2025-05-22', 'Ausente', ''),
(7, 4, 2, '2025-05-22', 'Presente', ''),
(8, 5, 1, '2025-05-17', 'Ausente', ''),
(48, 1, 3, '2025-05-24', 'Presente', ''),
(50, 6, 1, '2025-05-24', 'Ausente', ''),
(51, 6, 3, '2025-05-26', 'Ausente', ''),
(52, 1, 3, '2025-05-26', 'Justificada', 'Aaaaaa'),
(55, 7, 3, '2025-06-03', 'Presente', ''),
(56, 1, 3, '2025-06-02', 'Presente', '');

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
(3, 1, 3, '1', 'cagar', 6.44, '2025-06-03'),
(4, 1, 3, '2', 'cagar', 9.00, '2025-05-31'),
(8, 1, 1, '2', 'valorant', 10.00, '2025-05-30'),
(9, 1, 3, '3', 'cagar', 10.00, '2025-05-30'),
(13, 6, 3, '1', 'cagar', 10.00, '2025-05-31');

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
(1, 'arikiller', 'xoxo', '777', 'valorant', 'default.png', 8),
(2, 'pepe', 'kaka', '999', 'lengua', 'profesor_682b6d8085295.jpg', 9),
(3, 'jorge', 'vallestas', 'popo', 'cagar', 'foto_682b751316729.jpg', 10),
(4, 'bdfb', 'dbdbd', '46v', 'hh', 'profesor_683e28921f2c1.jpg', 13),
(5, 'hht', 'hgh', 'ghgh', 'ghg', 'profesor_683e289d8de94.jpg', 14),
(6, 'fefef', 'efefef', 'efefef', 'efefef', 'profesor_683e28e8ea664.jpg', 17),
(7, 'rerg', 'ege', 'gege', 'rgege', 'profesor_683e2983a905d.jpg', 18),
(8, 'qwdqd', 'qdqd', 'qdq', 'dqdqd', 'profesor_683e29d51b13f.jpg', 19);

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
(1, 'ESO', '1º', 'A'),
(3, 'ESO', '1º', 'B'),
(3, 'ESO', '3º', 'A'),
(3, 'Bachillerato', '1º', 'A'),
(2, 'Primaria', '6º', 'D'),
(2, 'Bachillerato', '2º', 'D'),
(1, 'ESO', '2º', 'A');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tutorias`
--

CREATE TABLE `tutorias` (
  `id` int(11) NOT NULL,
  `id_profesor` int(11) NOT NULL,
  `id_alumno` int(11) NOT NULL,
  `fecha` date NOT NULL,
  `hora` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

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
(1, 'ana2024', '$2y$10$M/ZPoM4S9gYrPLbNihTxHuE/he9bxv4cQCtRAIR2ov3yB8eZXAuke', 'alumno'),
(2, 'admin', '$2y$10$78i.6bQr6gTmTupFrguBcO1P1dE.h9Zzi9waXnnXwLSPK.llQsqHW', 'admin'),
(3, '98p', '$2y$10$/XSZlS0tVniTZTmymq3kl.RgI.K0FkMUNRvxcPAp.z2CrLh0gjqsS', 'profesor'),
(4, '23420', '$2y$10$5PKy82D4KyhUdakUAK.H/.mVM.FhIDfG44CPxANKl6tpWVPTjvndW', 'alumno'),
(5, '131v', '$2y$10$ABW6JP6AHq7cJvpt3Bw4W.0FiP5427/O9K5RuLnmE8z7Mp//dcf3C', 'alumno'),
(6, '91p', '$2y$10$qIhuLIiROZ3z9k7nFq7Dtu58OMqUdUlbFNXV314Hlsd9N7Wh5bEwi', 'alumno'),
(7, '88l', '$2y$10$pdwQXVZIXFqLBXmtkuVpVekKdrOuRqKQjoDIato8CrwpRKZxnJONG', 'alumno'),
(8, '777', '$2y$10$9u7Q/RyJHQBlMaWHlM5LI.u6i2bEs/Ab165TXNg1xZxd0Pg/aIVCy', 'profesor'),
(9, '999', '$2y$10$8mPUvrpNaGiK5ga6uObfme.vtx.DJtCH2co6ay5k/hyx.SCPfvO.m', 'profesor'),
(10, 'popo', '$2y$10$yACEoaAS9mFtUjGVLt5V4e07xl9jex6F2BZfQofz7GCUa8L8N9US2', 'profesor'),
(11, 'aaaaa', '$2y$10$ia53Up1bsKyekdrweqSsH.er3RoPbeVIZerYm2Hs4P1/wCkCMNei2', 'alumno'),
(12, 'wqdqd', '$2y$10$E5SJmQynqVXE2MdV03QsaukxLYHplZEjXqVsfWA.azL.db3tC9V5e', 'alumno'),
(13, '46v', '$2y$10$sCtP3SBuh8gkO43Bs7oAl.E0wUeqMaTlYFr4g1emSzzSoxGNXyxHu', 'profesor'),
(14, 'ghgh', '$2y$10$s5nI3tUa0IJ2k66xbxE.7.6vPGMVBrSQLJfAFnEovtrkIf/oig.Ey', 'profesor'),
(15, 'qwsdq', '$2y$10$7Vc/hrBtQ38zJgHLq6g9p.4aKQKIPend1ZHBRa/r6/MXOmB72S6ce', 'alumno'),
(16, 'wefwf', '$2y$10$gSgSlsz/YVXPXm1rYFYA0ubDeuAVdguLAoo/B2ziKOA8OB/IeCS7G', 'alumno'),
(17, 'efefef', '$2y$10$d2kNBs30JFv/E7xLcMaYH.3.3U1pA1PHG6jduwCO/0qo0UsDWC0y6', 'profesor'),
(18, 'gege', '$2y$10$.2COoflBqYaRCWkCb7llQurwoGDvc6CrC2P6z1CFo60ZE/dfo4gBS', 'profesor'),
(19, 'qdq', '$2y$10$oH0acVIlfs/ffnVQ9it6n.fRyyMKkMkOxxf9gMYT83OchxAt.exVG', 'profesor');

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
-- Indices de la tabla `tutorias`
--
ALTER TABLE `tutorias`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_tutoria_profesor` (`id_profesor`),
  ADD KEY `fk_tutoria_alumno` (`id_alumno`);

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
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `asistencias`
--
ALTER TABLE `asistencias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT de la tabla `notas`
--
ALTER TABLE `notas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT de la tabla `profesores`
--
ALTER TABLE `profesores`
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT de la tabla `tutorias`
--
ALTER TABLE `tutorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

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

--
-- Filtros para la tabla `tutorias`
--
ALTER TABLE `tutorias`
  ADD CONSTRAINT `fk_tutoria_alumno` FOREIGN KEY (`id_alumno`) REFERENCES `alumnos` (`id`),
  ADD CONSTRAINT `fk_tutoria_profesor` FOREIGN KEY (`id_profesor`) REFERENCES `profesores` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
