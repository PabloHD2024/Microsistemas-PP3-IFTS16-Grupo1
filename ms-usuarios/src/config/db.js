import mongoose from "mongoose";

export async function connectDB(uri = process.env.MONGO_URI) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`✅ MongoDB conectado (${mongoose.connection.name})`);
  } catch (error) {
    console.error("❌ Error MongoDB:", error.message);
    if (process.env.NODE_ENV !== "test") process.exit(1);
    throw error;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
