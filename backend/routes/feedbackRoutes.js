const express = require("express");
const Feedback = require("../models/Feedback");
const { requireEditorOrAdmin, recordActivity } = require("../middleware/rbac");
const { broadcastSync } = require("../services/syncBus");

const router = express.Router();

// ── PUBLIC: Người dân gửi góp ý / phản ánh (USER → ADMIN) ──
router.post("/public", async (req, res) => {
  try {
    const { senderName, phone, village, topic, content } = req.body || {};
    if (!content || !String(content).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập nội dung góp ý hoặc phản ánh." });
    }

    const created = await Feedback.create({
      senderName: String(senderName || "").trim().slice(0, 120) || "Người dân ẩn danh",
      phone: String(phone || "").trim().slice(0, 30),
      village: String(village || "").trim().slice(0, 120),
      topic: String(topic || "Góp ý chung").trim().slice(0, 120),
      content: String(content).trim().slice(0, 2500),
      status: "pending",
    });

    broadcastSync("feedbacks", "create", { id: created._id });
    await recordActivity({
      actorName: created.senderName,
      actorRole: "user",
      action: "SUBMIT_FEEDBACK",
      entity: "feedbacks",
      targetTitle: created.topic,
      description: `${created.senderName} gửi góp ý mục "${created.topic}"`,
    });

    return res.status(201).json({
      success: true,
      message: "Cảm ơn bà con! Góp ý của bạn đã được gửi trực tiếp tới bộ phận quản trị.",
      data: { _id: created._id, topic: created.topic, createdAt: created.createdAt },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Không thể gửi góp ý lúc này." });
  }
});

// ── PUBLIC: Lấy danh sách câu hỏi đã được giải đáp công khai (ẩn SĐT cá nhân) ──
router.get("/public", async (req, res) => {
  try {
    const resolved = await Feedback.find({ status: "resolved" })
      .sort({ repliedAt: -1, createdAt: -1 })
      .limit(20)
      .select("senderName village topic content adminReply repliedAt createdAt");
    return res.json({ success: true, data: resolved });
  } catch {
    return res.status(500).json({ success: false, message: "Không thể tải danh sách hỏi đáp" });
  }
});

// ── ADMIN: Xem toàn bộ phản hồi ──
router.get("/admin", requireEditorOrAdmin, async (req, res) => {
  try {
    const items = await Feedback.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi tải danh sách phản hồi" });
  }
});

// ── ADMIN: Trả lời phản hồi ──
router.patch("/admin/:id/reply", requireEditorOrAdmin, async (req, res) => {
  try {
    const { adminReply } = req.body || {};
    if (!adminReply || !String(adminReply).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập nội dung phản hồi." });
    }
    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      {
        adminReply: String(adminReply).trim(),
        status: "resolved",
        repliedBy: req.authUser?.fullName || req.authUser?.username || "Quản trị viên",
        repliedAt: new Date(),
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Không tìm thấy phản hồi" });

    broadcastSync("feedbacks", "reply", { id: updated._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "REPLY_FEEDBACK",
      entity: "feedbacks",
      targetTitle: updated.topic,
      description: `Đã trả lời góp ý của ${updated.senderName}`,
    });

    return res.json({ success: true, message: "Đã gửi phản hồi công khai thành công!", data: updated });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi lưu phản hồi" });
  }
});

// ── ADMIN: Xóa phản hồi ──
router.delete("/admin/:id", requireEditorOrAdmin, async (req, res) => {
  try {
    const deleted = await Feedback.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Không tìm thấy phản hồi" });
    broadcastSync("feedbacks", "delete", { id: deleted._id });
    return res.json({ success: true, message: "Đã xóa phản hồi" });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi xóa phản hồi" });
  }
});

module.exports = router;
