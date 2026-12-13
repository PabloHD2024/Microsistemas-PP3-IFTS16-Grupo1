import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String, required: true, unique: true, lowercase: true, trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    rol: { type: String, enum: ["cliente", "admin"], default: "cliente" },
    activo: { type: Boolean, default: true },
    ultimoLogin: { type: Date, default: null },
  },
  { timestamps: true }
);

usuarioSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

usuarioSchema.methods.compararPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

usuarioSchema.statics.buscarPorEmail = function (email) {
  return this.findOne({ email: email.toLowerCase(), activo: true });
};

usuarioSchema.set("toJSON", {
  transform: (_, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Usuario", usuarioSchema);
