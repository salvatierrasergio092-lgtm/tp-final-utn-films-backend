import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { filmsRouter } from "./routes/filmsRouter.js";
import { usersRouter } from "./routes/usersRouter.js";
import { connectMongoDb } from "./config/connectMongoDb.js";
import { authMiddleware } from "./middleware/authMiddleware.js";

dotenv.config();

const PORT = process.env.PORT || 3000;
const URI_DB = process.env.URI_DB;
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_PASS = process.env.GMAIL_PASS;
const FRONTEND_URL = process.env.FRONTEND_URL;

const transporter =
  GMAIL_USER && GMAIL_PASS
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: GMAIL_USER,
          pass: GMAIL_PASS,
        },
      })
    : null;

const sendErrorEmail = async (err, req) => {
  if (!transporter) return;

  await transporter.sendMail({
    from: `"Alertas API" <${GMAIL_USER}>`,
    to: GMAIL_USER,
    subject: `Error en la API: ${err.message}`,
    html: `
      <h2>Se detectó un error</h2>
      <p><b>Fecha:</b> ${new Date().toLocaleString("es-AR")}</p>
      <p><b>Ruta:</b> ${req.method} ${req.originalUrl}</p>
      <p><b>Mensaje:</b> ${err.message}</p>
      <pre>${err.stack}</pre>
    `,
  });
};

const errorMailMiddleware = (err, req, res, next) => {
  console.error(err);

  sendErrorEmail(err, req).catch((mailError) => {
    console.error("No se pudo enviar el email de error:", mailError.message);
  });

  if (res.headersSent) return next(err);

  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Error interno del servidor",
    message: "Ocurrió un error inesperado en el servidor",
  });
};

const app = express();

const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:5173",
  FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }
      return callback(new Error("Origen no permitido por CORS"));
    },
  }),
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    data: { status: "operational" },
    message: "API UTN Films funcionando correctamente",
  });
});

app.use("/films", authMiddleware, filmsRouter);
app.use("/users", usersRouter);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Ruta no encontrada",
    message: `No existe el endpoint ${req.method} ${req.originalUrl}`,
  });
});

app.use(errorMailMiddleware);

app.listen(PORT, () => {
  connectMongoDb(URI_DB);
  console.log(`Servidor activo en el puerto ${PORT}`);
});
