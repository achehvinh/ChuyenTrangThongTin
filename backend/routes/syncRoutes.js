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

const OFFICIAL_VILLAGES = [
  "THÔN ĐĂK RƠ WANG",
  "THÔN ĐĂK WEK",
  "THÔN ĐĂK KƠ ĐƯƠNG",
  "THÔN KON PAO KƠ LA",
  "THÔN KRONG ĐUÂN",
  "Thôn Kon Teo Đăk Lấp",
  "Thôn Đăk Xế Kơ Ne",
  "Thôn Kon Đao Yốp",
  "Thôn Tua Team",
  "Thôn Pacheng",
];

function normalizeVN(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchOfficialVillage(raw = "") {
  const n = normalizeVN(raw);
  if (!n) return null;
  for (const v of OFFICIAL_VILLAGES) {
    const nv = normalizeVN(v);
    const core = nv.replace(/^thon\s+/, "");
    if (n === nv || n === core || n.includes(core) || core.includes(n)) {
      return v;
    }
  }
  // Khớp linh hoạt cho cách viết tắt/phiên âm phổ biến
  if (n.includes("xe") && (n.includes("ne") || n.includes("ke"))) return "Thôn Đăk Xế Kơ Ne";
  if (n.includes("wang")) return "THÔN ĐĂK RƠ WANG";
  if (n.includes("wek") || n.includes("wak")) return "THÔN ĐĂK WEK";
  if (n.includes("duong")) return "THÔN ĐĂK KƠ ĐƯƠNG";
  if (n.includes("pao")) return "THÔN KON PAO KƠ LA";
  if (n.includes("krong") || n.includes("duan")) return "THÔN KRONG ĐUÂN";
  if (n.includes("teo") || n.includes("lap")) return "Thôn Kon Teo Đăk Lấp";
  if (n.includes("dao") || n.includes("yop")) return "Thôn Kon Đao Yốp";
  if (n.includes("tua") || n.includes("team")) return "Thôn Tua Team";
  if (n.includes("pacheng") || n.includes("pa cheng")) return "Thôn Pacheng";
  return null;
}

// ── PUBLIC: Bảng xếp hạng 10 Thôn tích cực nhất (Khảo sát + Cuộc thi Hiệp sĩ) ──
router.get("/village-leaderboard", async (req, res) => {
  try {
    const [surveyDocs, quizDocs] = await Promise.all([
      SurveyResponse.find({}, { respondentVillage: 1 }).lean().catch(() => []),
      QuizResult.find({}, { village: 1, thon: 1, address: 1 }).lean().catch(() => []),
    ]);

    const statsMap = new Map(
      OFFICIAL_VILLAGES.map((name) => [
        name,
        { village: name, surveyCount: 0, quizCount: 0, totalCount: 0 },
      ])
    );

    for (const s of surveyDocs) {
      const matched = matchOfficialVillage(s.respondentVillage);
      if (matched && statsMap.has(matched)) {
        const entry = statsMap.get(matched);
        entry.surveyCount += 1;
        entry.totalCount += 1;
      }
    }

    for (const q of quizDocs) {
      const matched = matchOfficialVillage(q.village || q.thon || q.address || "");
      if (matched && statsMap.has(matched)) {
        const entry = statsMap.get(matched);
        entry.quizCount += 1;
        entry.totalCount += 1;
      }
    }

    const totalSurveys = surveyDocs.length;
    const totalQuizzes = quizDocs.length;
    const ranked = Array.from(statsMap.values())
      .sort((a, b) => b.totalCount - a.totalCount || b.surveyCount - a.surveyCount)
      .map((item, idx) => ({
        ...item,
        rank: idx + 1,
      }));

    const maxTotal = Math.max(1, ranked[0]?.totalCount || 1);
    const enriched = ranked.map((item) => ({
      ...item,
      ratio: Math.round((item.totalCount / maxTotal) * 100),
      status:
        item.totalCount === 0
          ? "need_push"
          : item.rank <= 3
          ? "leading"
          : "active",
    }));

    return res.json({
      success: true,
      totalSurveys,
      totalQuizzes,
      totalParticipants: totalSurveys + totalQuizzes,
      villages: enriched,
    });
  } catch (err) {
    console.error("GET /sync/village-leaderboard error:", err);
    return res.status(500).json({ success: false, message: "Không thể tải bảng xếp hạng 10 thôn" });
  }
});

// ── ADMIN: Thông báo thực tế từ tương tác bên User (Hoàn thành khảo sát, Cuộc thi...) ──
router.get("/notifications", requireEditorOrAdmin, async (req, res) => {
  try {
    const [recentSurveys, recentQuizzes] = await Promise.all([
      SurveyResponse.find()
        .sort({ submittedAt: -1, createdAt: -1 })
        .limit(12)
        .populate("surveyId", "title")
        .lean()
        .catch(() => []),
      QuizResult.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .lean()
        .catch(() => []),
    ]);

    const surveyNotifs = recentSurveys.map((r) => {
      const name = r.respondentName || "Người dân";
      const village = r.respondentVillage ? ` (${r.respondentVillage})` : "";
      const surveyTitle = r.surveyId?.title || "Khảo sát trực tuyến";
      return {
        id: `survey-${r._id}`,
        type: "survey",
        tone: "emerald",
        title: `${name}${village} vừa hoàn thành khảo sát "${surveyTitle}"`,
        category: "Khảo sát trực tuyến",
        path: "/quan-ly-khao-sat",
        createdAt: r.submittedAt || r.createdAt || new Date(),
      };
    });

    const quizNotifs = recentQuizzes.map((q) => {
      const name = q.fullName || q.playerName || q.name || "Người dân";
      const scoreText =
        typeof q.score === "number" ? ` (${q.score} điểm)` : "";
      return {
        id: `quiz-${q._id}`,
        type: "quiz",
        tone: "violet",
        title: `${name} vừa hoàn thành Cuộc thi Hiệp sĩ số${scoreText}`,
        category: "Cuộc thi Hiệp sĩ",
        path: "/quan-ly-quiz",
        createdAt: q.createdAt || new Date(),
      };
    });

    const combined = [...surveyNotifs, ...quizNotifs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 15);

    return res.json({
      success: true,
      count: combined.length,
      data: combined,
    });
  } catch (err) {
    console.error("GET /sync/notifications error:", err);
    return res.status(500).json({ success: false, message: "Không thể tải thông báo thực tế" });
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
