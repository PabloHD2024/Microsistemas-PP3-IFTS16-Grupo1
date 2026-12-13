import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";

function firmarToken(usuario) {
  return jwt.sign(
    { id: usuario._id.toString(), rol: usuario.rol, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "2h" }
  );
}

export async function register(req, res, next) {
  try {
    const { nombre, email, password, rol } = req.body;
    if (!nombre || !email || !password)
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    if (password.length < 6)
      return res.status(400).json({ error: "Contraseña mínimo 6 caracteres" });

    const existe = await Usuario.findOne({ email: email.toLowerCase() });
    if (existe) return res.status(409).json({ error: "Email ya registrado" });

    const rolFinal = rol === "admin" ? "cliente" : (rol || "cliente");
    const usuario = await Usuario.create({ nombre, email, password, rol: rolFinal });

    res.status(201).json({
      id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol,
    });
  } catch (e) { next(e); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Faltan credenciales" });

    const usuario = await Usuario.buscarPorEmail(email).select("+password");
    if (!usuario) return res.status(401).json({ error: "Credenciales inválidas" });

    const ok = await usuario.compararPassword(password);
    if (!ok) return res.status(401).json({ error: "Credenciales inválidas" });

    usuario.ultimoLogin = new Date();
    await usuario.save({ validateBeforeSave: false });

    res.json({
      token: firmarToken(usuario),
      usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    });
  } catch (e) { next(e); }
}

export async function perfil(req, res) {
  const usuario = await Usuario.findById(req.headers["x-user-id"]);
  if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
  res.json(usuario);
}

export async function listarUsuarios(req, res) {
  if (req.headers["x-user-rol"] !== "admin")
    return res.status(403).json({ error: "Solo administradores" });

  const { page = 1, limit = 20 } = req.query;
  const [total, data] = await Promise.all([
    Usuario.countDocuments({ activo: true }),
    Usuario.find({ activo: true })
      .skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 }),
  ]);
  res.json({ total, page: Number(page), data });
}

export async function desactivarUsuario(req, res) {
  if (req.headers["x-user-rol"] !== "admin")
    return res.status(403).json({ error: "Solo administradores" });

  const usuario = await Usuario.findByIdAndUpdate(
    req.params.id, { activo: false }, { new: true }
  );
  if (!usuario) return res.status(404).json({ error: "Usuario no encontrado" });
  res.json({ mensaje: "Usuario desactivado", usuario });
}
