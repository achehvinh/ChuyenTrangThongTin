const express = require("express");
const Survey = require("../models/Survey");
const SurveyResponse = require("../models/SurveyResponse");
const ChuyenMuc = require("../models/ChuyenMuc");
const MediaItem = require("../models/MediaItem");
const VideoItem = require("../models/VideoItem");
const ThuTucHanhChinh = require("../models/ThuTucHanhChinh");
const QuizResult = require("../models/QuizResult");
const ActivityLog = require("../models/ActivityLog");
const PageHit = require("../models/PageHit");
const { requireEditorOrAdmin } = require("../middleware/rbac");
const { getSyncVersions } = require("../services/syncBus");

const router = express.Router();

// ── PUBLIC: Lấy phiên bản đồng bộ mới nhất cho Realtime Polling ──
router.get("/version", (req, res) => {
  return res.json({
    success: true,
    versions: getSyncVersions(),
    serverTime: Date.now(),
  });
});

// ── ADMIN: Dashboard thống kê tổng hợp 100% từ dữ liệu thật trong MongoDB ──
router.get("/dashboard", requireEditorOrAdmin, async (req, res) => {
  try {
    const [
      totalSurveys,
      activeSurveys,
      totalSurveyResponses,
      totalTopics,
      activeTopics,
      totalMedia,
      activeMedia,
      mediaViewsAgg,
      totalVideos,
      activeVideos,
      featuredVideos,
      videoViewsAgg,
      totalTthc,
      toanTrinhTthc,
      totalQuizEntries,
      totalPageHits,
    ] = await Promise.all([
      Survey.countDocuments().catch(() => 0),
      Survey.countDocuments({ status: "active" }).catch(() => 0),
      SurveyResponse.countDocuments().catch(() => 0),
      ChuyenMuc.countDocuments().catch(() => 0),
      ChuyenMuc.countDocuments({ active: true }).catch(() => 0),
      MediaItem.countDocuments().catch(() => 0),
      MediaItem.countDocuments({ active: true }).catch(() => 0),
      MediaItem.aggregate([{ $group: { _id: null, total: { $sum: "$views" } } }]).catch(() => []),
      VideoItem.countDocuments().catch(() => 0),
      VideoItem.countDocuments({ active: true }).catch(() => 0),
      VideoItem.countDocuments({ active: true, featured: true }).catch(() => 0),
      VideoItem.aggregate([{ $group: { _id: null, total: { $sum: "$views" } } }]).catch(() => []),
      ThuTucHanhChinh.countDocuments({ is_deleted: { $ne: true } }).catch(() => 0),
      ThuTucHanhChinh.countDocuments({ is_deleted: { $ne: true }, online_type: "toan-trinh" }).catch(() => 0),
      QuizResult.countDocuments().catch(() => 0),
      PageHit.countDocuments().catch(() => 0),
    ]);

    const totalMediaViews = mediaViewsAgg?.[0]?.total || 0;
    const totalVideoViews = videoViewsAgg?.[0]?.total || 0;
    const motPhanTthc = Math.max(0, totalTthc - toanTrinhTthc);

    // Biểu đồ tương tác thực tế 7 ngày gần nhất (User → Admin)
    const today = new Date();
    const startWindow = new Date(today);
    startWindow.setDate(today.getDate() - 6);
    startWindow.setHours(0, 0, 0, 0);

    const [surveyDaily, quizDaily, hitDaily] = await Promise.all([
      SurveyResponse.aggregate([
        { $match: { submittedAt: { $gte: startWindow } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$submittedAt", timezone: "+07:00" } },
            count: { $sum: 1 },
          },
        },
      ]).catch(() => []),
      QuizResult.aggregate([
        { $match: { createdAt: { $gte: startWindow } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "+07:00" } },
            count: { $sum: 1 },
          },
        },
      ]).catch(() => []),
      PageHit.aggregate([
        { $match: { createdAt: { $gte: startWindow } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "+07:00" } },
            count: { $sum: 1 },
          },
        },
      ]).catch(() => []),
    ]);

    const sMap = new Map(surveyDaily.map((d) => [d._id, d.count]));
    const qMap = new Map(quizDaily.map((d) => [d._id, d.count]));
    const hMap = new Map(hitDaily.map((d) => [d._id, d.count]));

    const timeline = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startWindow);
      d.setDate(startWindow.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
      timeline.push({
        label,
        surveys: sMap.get(iso) || 0,
        quizzes: qMap.get(iso) || 0,
        visits: hMap.get(iso) || 0,
      });
    }

    return res.json({
      success: true,
      versions: getSyncVersions(),
      serverTime: Date.now(),
      metrics: {
        totalSurveys,
        activeSurveys,
        totalSurveyResponses,
        totalTopics,
        activeTopics,
        totalMedia,
        activeMedia,
        totalMediaViews,
        totalVideos,
        activeVideos,
        featuredVideos,
        totalVideoViews,
        totalTthc,
        toanTrinhTthc,
        motPhanTthc,
        totalQuizEntries,
        totalPageHits,
      },
      timeline,
    });
  } catch (err) {
    console.error("Sync dashboard error:", err);
    return res.status(500).json({ success: false, message: "Lỗi tải dữ liệu tổng hợp Dashboard" });
  }
});

// ── ADMIN: Lịch sử thao tác toàn hệ thống ──
router.get("/activity-logs", requireEditorOrAdmin, async (req, res) => {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    return res.json({ success: true, data: logs });
  } catch {
    return res.status(500).json({ success: false, message: "Không thể tải lịch sử thao tác" });
  }
});

module.exports = router;
