# React + Vite

# Schoolmatic

Schoolmatic es una plataforma integral para la gestión educativa, diseñada para instituciones que buscan digitalizar y optimizar la administración de alumnos, profesores, asistencia y calificaciones.

## Estructura del Proyecto

```
backend/
  api/
    apiAlumno.php
    apiAsistencia.php
    apiAuth.php
    apiNotas.php
    apiProfesor.php
    funciones.php
  config/
    conectar.php
    config.php
  uploads/
    # Archivos de imágenes de usuarios
database/
  schoolmatic.sql
frontend/
  src/
    # Código fuente React
  public/
    # Recursos públicos
  index.html
  package.json
```

## Tecnologías Utilizadas

- **Frontend:** React + Vite, TailwindCSS, Chart.js, React Hot Toast
- **Backend:** PHP (API REST), MySQL
- **Base de datos:** MySQL

## Funcionalidades Principales

### Alumnos
- Registro, edición y eliminación de alumnos.
- Visualización de información personal, asistencia y calificaciones.
- Subida y gestión de foto de perfil.

### Profesores
- Gestión de profesores y materias asignadas.
- Registro y edición de datos personales y académicos.
- Asignación de clases y materias.

### Asistencia
- Registro de asistencia diaria por parte de los profesores.
- Visualización y justificación de faltas por parte de los alumnos.
- Reportes de asistencia.

### Calificaciones
- Registro y edición de notas por trimestre y materia.
- Visualización de boletines y promedios por alumno.
- Resúmenes gráficos y estadísticos para administradores y profesores.

### Autenticación y Roles
- Login seguro con JWT.
- Roles: Administrador, Profesor, Alumno.
- Acceso restringido según permisos.

## Instalación y Puesta en Marcha

1. **Clona el repositorio y configura la base de datos:**
   - Importa `database/schoolmatic.sql` en tu servidor MySQL.

2. **Configura el backend:**
   - Ajusta los datos de conexión en `backend/config/config.php`.

3. **Instala dependencias del frontend:**
   ```sh
   cd frontend
   npm install
   ```

4. **Inicia el frontend:**
   ```sh
   npm run dev
   ```

5. **Asegúrate de que el backend esté accesible desde `http://localhost/Schoolmatic/backend/api/`**
Re

## Créditos

Desarrollado por Hugo Bravo Cuesta.

---