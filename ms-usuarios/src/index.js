import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import { gatewayOnly } from "./middlewares/gatewayOnly.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) =>
  res.json({ status: "ok", service: "ms-usuarios", uptime: process.uptime() })
);

app.use(gatewayOnly);
app.use("/", authRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`🚀 ms-usuarios en puerto ${PORT}`));
});
