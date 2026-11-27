import { Router } from "express";
import {
  getUsers,
  registerUser,
  loginUser,
} from "../controllers/usersControllers.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const usersRouter = Router();

usersRouter.get("/", authMiddleware, getUsers);
usersRouter.post("/register", registerUser);
usersRouter.post("/login", loginUser);

export { usersRouter };
