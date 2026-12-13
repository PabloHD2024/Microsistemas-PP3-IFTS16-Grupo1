export function errorHandler(err, req, res, _next) {
  console.error("[ms-usuarios]", err);
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "Error de validación",
      detalles: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err.code === 11000) {
    return res.status(409).json({
      error: "Recurso duplicado",
      campo: Object.keys(err.keyValue)[0],
    });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: "ID inválido" });
  }
  res.status(500).json({ error: "Error interno del servidor" });
}

export function notFound(req, res) {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}
