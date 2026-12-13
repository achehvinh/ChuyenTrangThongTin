const mongoose = require("mongoose");
const dns = require("dns");

// Chỉ cấu hình DNS public khi chạy local (tránh lỗi trên môi trường Serverless như Vercel)
if (!process.env.VERCEL) {
  try {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  } catch {
    // Bỏ qua nếu môi trường không cho phép đổi DNS
  }
}

let cachedPromise = null;

const connectDB = async () => {
  // Nếu đã kết nối sẵn (readyState === 1), trả về ngay
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGO_URI) {
    const msg = "MongoDB Error: Thiếu biến môi trường MONGO_URI!";
    console.error(msg);
    if (!process.env.VERCEL) process.exit(1);
    throw new Error(msg);
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        family: 4,
      })
      .then((conn) => {
        console.log("✅ MongoDB Connected");
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error("❌ MongoDB Error:", error.message);
        if (
          String(error.message || "").includes("whitelist") ||
          String(error.message || "").includes("Could not connect to any servers")
        ) {
          console.error(
            "👉 Hướng dẫn sửa: Vào MongoDB Atlas -> Security -> Network Access -> Add IP Address -> Chọn 'Allow Access from Anywhere' (0.0.0.0/0) -> Confirm."
          );
        }
        if (!process.env.VERCEL) process.exit(1);
        throw error;
      });
  }

  return cachedPromise;
};

module.exports = connectDB;
