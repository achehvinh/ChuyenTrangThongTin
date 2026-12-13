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

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MongoDB Error: Thiếu biến môi trường MONGO_URI trong file backend/.env!");
    if (!process.env.VERCEL) process.exit(1);
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Error:", error.message);
    if (
      String(error.message || "").includes("whitelist") ||
      String(error.message || "").includes("Could not connect to any servers")
    ) {
      console.error(
        "👉 Hướng dẫn sửa: Vào MongoDB Atlas -> Security -> Network Access -> Add IP Address -> Chọn 'Allow Access from Anywhere' (0.0.0.0/0) -> Confirm, chờ 30 giây rồi chạy lại `npm start`."
      );
    }
    if (!process.env.VERCEL) process.exit(1);
  }
};

module.exports = connectDB;