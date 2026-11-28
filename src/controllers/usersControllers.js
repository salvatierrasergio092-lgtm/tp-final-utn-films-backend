import { User } from "../models/userModel.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { successResponse, errorResponse } from "../utils/index.js";
import { sendWelcomeEmail } from "../utils/mailer.js";
import { registerSchema, loginSchema } from "../validators/userValidators.js";
import dotenv from "dotenv";

dotenv.config();

const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.json(successResponse(users, "Usuarios recuperados con éxito"));
  } catch (error) {
    console.log(error);

    return res
      .status(500)
      .json(errorResponse("Error al recuperar los usuarios", error.message));
  }
};

const registerUser = async (req, res) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      const errors = validation.error.issues.map((e) => ({
        origin: e.path[0],
        message: e.message,
      }));

      return res.status(400).json(errorResponse("Error de validación", errors));
    }

    const { name, email, password } = validation.data;

    const foundUser = await User.findOne({ email });

    if (foundUser) {
      return res
        .status(409)
        .json(errorResponse("Este correo ya se encuentra en uso"));
    }

    const passwordEncrypted = await bcryptjs.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: passwordEncrypted,
    });

    try {
      await sendWelcomeEmail(newUser.email, newUser.name);
    } catch (mailError) {
      console.log(
        "No se pudo enviar el mail de bienvenida:",
        mailError.message,
      );
    }

    const userResponse = newUser.toObject();
    delete userResponse.password;

    return res
      .status(201)
      .json(successResponse(userResponse, "Usuario creado exitosamente"));
  } catch (error) {
    console.log(error);

    if (error.code === 11000) {
      return res
        .status(409)
        .json(errorResponse("Este correo ya se encuentra en uso"));
    }

    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json(errorResponse("Error de validación", error.message));
    }

    return res
      .status(500)
      .json(errorResponse("Error interno del servidor", error.message));
  }
};

const loginUser = async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      const errors = validation.error.issues.map((e) => ({
        origin: e.path[0],
        message: e.message,
      }));

      return res.status(400).json(errorResponse("Error de validación", errors));
    }

    const { email, password } = validation.data;

    const foundUser = await User.findOne({ email });

    if (!foundUser) {
      return res.status(401).json(errorResponse("Credenciales inválidas"));
    }

    const passwordValidated = await bcryptjs.compare(
      password,
      foundUser.password,
    );

    if (!passwordValidated) {
      return res.status(401).json(errorResponse("Credenciales inválidas"));
    }

    const token = jwt.sign(
      {
        id: foundUser._id,
        name: foundUser.name,
        email: foundUser.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      },
    );

    return res.json(
      successResponse(
        {
          token,
          user: {
            id: foundUser._id,
            name: foundUser.name,
            email: foundUser.email,
          },
        },
        "Login exitoso",
      ),
    );
  } catch (error) {
    return next(error);
  }
};

export { getUsers, registerUser, loginUser };
