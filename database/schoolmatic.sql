-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 26-05-2025 a las 14:03:25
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
(1, 'Ana', 'López', 600123456, '2222222', '1º', 'ESO', 'B', 'foto_682af9be8a193.jpg', 1),
(2, 'javi', 'castaño ruiz', 655929476, '333333', '2º', 'Primaria', 'B', 'default.png', 2),
(3, 'test', 'test1', 666, '98p', '2º', 'Primaria', 'D', 'alumno_682b001d373bc.jpg', 3),
(4, 'test2', 'test2', 999, '23420', '4º', 'Primaria', 'C', 'default.png', 4),
(5, 'test3', 'testp', 664, '131v', '2º', 'Bachillerato', 'B', 'default.png', 5),
(6, 'test4', 'pp', 987, '91p', '1º', 'ESO', 'A', 'alumno_682b4a9ab8882.jpg', 6),
(7, 'kilo', 'kilito', 99, '88l', '1º', 'Bachillerato', 'A', 'alumno_682b4ac3b1854.png', 7);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `asistencias`
--

CREATE TABLE `asistencias` (
  `id` int(11) NOT NULL,
  `id_alumno` int(3) NOT NULL,
  `id_profesor` int(3) NOT NULL,
  `fecha` date NOT NULL,
  `estado` enum('presente','ausente','justificada') NOT NULL,
  `comentario` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `asistencias`
--

INSERT INTO `asistencias` (`id`, `id_alumno`, `id_profesor`, `fecha`, `estado`, `comentario`) VALUES
(1, 1, 3, '2025-05-22', 'ausente', ''),
(2, 2, 3, '2025-05-22', 'presente', ''),
(4, 5, 3, '2025-05-19', 'ausente', ''),
(5, 6, 3, '2025-05-22', 'ausente', ''),
(7, 4, 2, '2025-05-22', 'presente', ''),
(8, 5, 1, '2025-05-17', 'ausente', ''),
(48, 1, 3, '2025-05-24', 'presente', ''),
(50, 6, 1, '2025-05-24', 'ausente', ''),
(51, 6, 3, '2025-05-26', 'ausente', ''),
(52, 1, 3, '2025-05-26', 'justificada', 'Me dolia el pie');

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
(3, 'jorge', 'vallestas', 'popo', 'cagar', 'foto_682b751316729.jpg', 10);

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
(2, 'Bachillerato', '2º', 'D');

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
(10, 'popo', '$2y$10$yACEoaAS9mFtUjGVLt5V4e07xl9jex6F2BZfQofz7GCUa8L8N9US2', 'profesor');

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
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `asistencias`
--
ALTER TABLE `asistencias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=53;

--
-- AUTO_INCREMENT de la tabla `profesores`
--
ALTER TABLE `profesores`
  MODIFY `id` int(3) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `tutorias`
--
ALTER TABLE `tutorias`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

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
