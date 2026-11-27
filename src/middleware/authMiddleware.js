import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const authMiddleware = (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header) {
      return res.status(401).json({
        success: false,
        error: "Token requerido",
        message: "Debes iniciar sesión para acceder a este recurso",
      });
    }

    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        error: "Formato de token inválido",
        message: "El encabezado debe tener el formato Bearer <token>",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        error: "Token inválido",
        message: "El token proporcionado no es válido",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: "Token vencido",
        message: "Tu sesión ha expirado, vuelve a iniciar sesión",
      });
    }

    return res.status(500).json({
      success: false,
      error: "Error de autenticación",
      message: "Error interno del servidor",
    });
  }
};

export { authMiddleware };
