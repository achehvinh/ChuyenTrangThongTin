const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const http = require("http");

// Nạp file .env khi chạy local (trên Vercel/Cloud biến môi trường được cấp trực tiếp qua process.env)
dotenv.config({ path: path.resolve(__dirname, ".env") });

const connectDB = require("./config/db");
if (!process.env.VERCEL) {
  connectDB();
}

const app = express();
const server = http.createServer(app);

// ── Socket.IO Realtime Initialization ──
const { initSocket } = require("./services/socketService");
const io = initSocket(server);

// ── Middleware (PHẢI đặt trước tất cả routes) ──
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/video', express.static(path.join(__dirname, '../client-user/public/video')));

// Đảm bảo MongoDB đã kết nối trước mọi API trên môi trường Serverless (Vercel)
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: "Máy chủ chưa kết nối được MongoDB. Vui lòng kiểm tra biến MONGO_URI trên Vercel và IP Whitelist (0.0.0.0/0) trên MongoDB Atlas.",
      detail: err.message,
    });
  }
});

// ── Routes ──
const citizenRoutes   = require("./routes/citizenRoutes");
const insuranceRoutes = require("./routes/insuranceRoutes");
const thongBaoRoutes  = require("./routes/thongBaoRoutes");
const canhBaoRoutes   = require("./routes/canhBaoRoutes");
const lichHopRoutes   = require("./routes/lichHopRoutes");
const tthcRoutes      = require("./routes/tthcRoutes");
const baiVietRoutes   = require("./routes/baiViet");
const { router: giaRouter } = require('./routes/gianongsanRoutes');
const { router: authRouter } = require("./middleware/auth");
const aiRoutes = require("./routes/aiRoutes");
const knowledgeRoutes = require('./routes/knowledgeRoutes');
const chatRoutes = require("./routes/chatRoutes");
const visitorRoutes = require("./routes/visitorRoutes");
const vanBanRoutes = require("./routes/vanBanRoutes");
const subscriberRoutes = require("./routes/subscriberRoutes");
const quizRoutes = require("./routes/quizRoutes");
const taskRoutes = require("./routes/taskRoutes");
const tthcCatalogRoutes = require("./routes/tthcCatalogRoutes");
const surveyRoutes = require("./routes/surveyRoutes");
const chuyenMucRoutes = require("./routes/chuyenMucRoutes");
const mediaRoutes = require("./routes/mediaRoutes");
const videoRoutes = require("./routes/videoRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const syncRoutes = require("./routes/syncRoutes");
const ttsRoutes = require("./routes/ttsRoutes");

app.use("/api/citizens",          citizenRoutes);
app.use("/api/insurances",        insuranceRoutes);
app.use("/api/thong-bao",         thongBaoRoutes);
app.use("/api/canh-bao",          canhBaoRoutes);
app.use("/api/lich-hop",          lichHopRoutes);
app.use("/api/v1/van-ban",        vanBanRoutes);
app.use("/api/van-ban",           vanBanRoutes);
app.use("/api/v1/tthc-catalog",   tthcCatalogRoutes);
app.use("/api/v1",                tthcRoutes);
app.use("/api/v1/gia-nong-san",   giaRouter);
app.use("/api/v1/auth",           authRouter);
app.use("/api/v1/bai-viet",       baiVietRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/visitor", visitorRoutes);
app.use("/api/v1/subscribe", subscriberRoutes);
app.use("/api/v1/subscribers", subscriberRoutes);
app.use("/api/v1/quiz", quizRoutes);
const notificationRoutes = require("./routes/notificationRoutes");

app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/v1/surveys", surveyRoutes);
app.use("/api/surveys", surveyRoutes);
app.use("/api/v1/chuyen-muc", chuyenMucRoutes);
app.use("/api/chuyen-muc", chuyenMucRoutes);
app.use("/api/v1/media", mediaRoutes);
app.use("/api/v1/videos", videoRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/v1/feedbacks", feedbackRoutes);
app.use("/api/v1/sync", syncRoutes);
app.use("/api/v1/tts", ttsRoutes);
app.use("/api/tts", ttsRoutes);
app.get("/api/users/staff", require("./controllers/taskController").getStaffList);

app.get("/api/v1", (req, res) => {
  res.json({ message: "UBND Dak Pxi Realtime API is running" });
});

app.get("/", (req, res) => {
  res.send("BHYT DAK PXI REALTIME API RUNNING");
});

// ── Start Server with Socket.IO HTTP Wrapper ──
const PORT = process.env.PORT || 5000;
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: "Có lỗi xảy ra tại hệ thống!", 
    error: process.env.NODE_ENV === 'development' ? err.message : {} 
  });
});

if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`🚀 Realtime Express & Socket.IO Server running on port ${PORT}`);
  });
}

module.exports = app;