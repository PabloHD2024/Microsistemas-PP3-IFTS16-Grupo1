import { Router } from "express";
import {
  register, login, perfil, listarUsuarios, desactivarUsuario,
} from "../controllers/authController.js";

const router = Router();
router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/auth/perfil", perfil);
router.get("/usuarios", listarUsuarios);
router.delete("/usuarios/:id", desactivarUsuario);

export default router;
