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
    console.error("MongoDB Error: Thiếu biến môi trường MONGO_URI!");
    if (!process.env.VERCEL) process.exit(1);
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Error:", error.message);
    if (!process.env.VERCEL) process.exit(1);
  }
};

module.exports = connectDB;