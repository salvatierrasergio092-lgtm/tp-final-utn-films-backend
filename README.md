# API REST - Gestión de Películas

Este es el proyecto para el trabajo práctico final de backend. Es una API REST hecha con Node.js, Express y MongoDB para administrar un catálogo de películas, con registro e inicio de sesión de usuarios y protección de rutas mediante JWT.

## Tecnologías que utilicé

- Node.js y Express
- MongoDB Atlas y Mongoose
- JSON Web Token (JWT) y bcryptjs
- Zod para validar los datos de entrada
- Dotenv y CORS
- Nodemailer

## Instalación y puesta en marcha

1. Clonar el repositorio e ingresar a la carpeta del proyecto:

   git clone <URL_DEL_REPOSITORIO>
   cd tp-final-utn-films-backend

2. Instalar las dependencias:

   npm install

3. Configurar las variables de entorno creando un archivo `.env` en la raíz a partir de `.env.example`:

   PORT=3000
   URI_DB=
   JWT_SECRET=
   FRONTEND_URL=
   GMAIL_USER=
   GMAIL_PASS=

4. Levantar el servidor en modo desarrollo:

   npm run dev

   O en modo normal:

   npm start

## Endpoints

### Estado

- `GET /` — Comprueba que el servidor esté funcionando.

### Usuarios

- `POST /users/register` — Registro de usuario (`name`, `email`, `password`).
- `POST /users/login` — Inicio de sesión y generación del token JWT.
- `GET /users` — Listado de usuarios registrados (requiere token).

### Películas (requieren `Authorization: Bearer <token>`)

- `GET /films` — Devuelve todas las películas cargadas.
- `GET /films/search` — Permite filtrar por `title`, `genre`, `year`, `yearFrom`, `yearTo`, `results` y `offset`.
- `GET /films/:id` — Busca una película por su ID.
- `POST /films` — Crea una nueva película (`title`, `year`, `genre`, `director`, `synopsis`, `posterUrl`).
- `PATCH /films/:id` — Modifica los datos de una película existente.
- `DELETE /films/:id` — Elimina una película por su ID.

## Envío de correo de bienvenida (Nodemailer)

Para mejorar la experiencia de registro, implementé el envío automático de un correo de bienvenida cuando un usuario crea su cuenta (`POST /api/users/register`), utilizando **Nodemailer** (`src/utils/mailer.js`) conectado con una cuenta de Gmail mediante contraseña de aplicación (`GMAIL_USER` y `GMAIL_PASS`).

### Cómo funciona y comportamiento en Render

- **Envío en segundo plano:** Una vez que el usuario se guarda en MongoDB, disparo el envío del correo de forma asíncrona sin bloquear la respuesta al cliente. De esta forma, el frontend recibe la confirmación (`201 Created`) al instante sin tener que esperar al servidor de correo.
- **Manejo de errores:** Le agregué un `.catch()` para capturar cualquier fallo en el envío y mostrarlo por consola sin que rompa la creación de la cuenta.
- **Aclaración sobre el despliegue en Render:** En local (entorno de desarrollo) el correo llega normalmente. En producción, como el plan gratuito de Render bloquea los puertos SMTP salientes (`465` y `587`), el servidor registra un `Connection timeout` controlado en los logs, pero el registro y el inicio de sesión siguen funcionando con normalidad.
