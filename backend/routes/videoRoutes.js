const express = require("express");
const VideoItem = require("../models/VideoItem");
const { requireEditorOrAdmin, recordActivity } = require("../middleware/rbac");
const { broadcastSync } = require("../services/syncBus");

const router = express.Router();

// 6 Video mặc định khớp 100% với client-user/src/components/HomeVideoShowcase.jsx
const DEFAULT_VIDEOS = [
  {
    title: "Giới thiệu Chuyên trang Văn hóa – Xã hội xã Đăk Pxi",
    desc: "Gần dân – Hiểu dân – Vì dân. Chung tay xây dựng xã Đăk Pxi chuyển đổi số, văn minh và phát triển bền vững.",
    tag: "Nổi bật",
    src: "/video/hero.mp4",
    poster: "/huong-dan/suckhoe_step2.jpg",
    duration: "0:43",
    order: 1,
    featured: true,
    active: true,
  },
  {
    title: "Hướng dẫn tra cứu & sử dụng Bảo hiểm y tế trực tuyến",
    desc: "Các bước kiểm tra giá trị thẻ BHYT, thời hạn sử dụng và quyền lợi khám chữa bệnh ngay trên điện thoại.",
    tag: "BHYT",
    src: "/video/huongdan-bhyt.mp4",
    poster: "/huong-dan/suckhoe_step2.jpg",
    duration: "1:15",
    order: 2,
    featured: true,
    active: true,
  },
  {
    title: "Hướng dẫn thủ tục đăng ký khai sinh trực tuyến",
    desc: "Quy trình chuẩn bị giấy tờ và nộp hồ sơ đăng ký khai sinh nhanh chóng, không cần đi lại nhiều lần.",
    tag: "Thủ tục",
    src: "/video/huongdan-khai-sinh.mp4",
    poster: "/huong-dan/suckhoe_step2.jpg",
    duration: "1:30",
    order: 3,
    featured: true,
    active: true,
  },
  {
    title: "Hướng dẫn thủ tục đăng ký kết hôn tại xã",
    desc: "Chi tiết thành phần hồ sơ, trình tự thực hiện và lưu ý khi đăng ký kết hôn trực tuyến.",
    tag: "Thủ tục",
    src: "/video/huongdan-ket-hon.mp4",
    poster: "/huong-dan/suckhoe_step2.jpg",
    duration: "1:20",
    order: 4,
    featured: true,
    active: true,
  },
  {
    title: "Hướng dẫn thủ tục đất đai – Cấp đổi Sổ đỏ",
    desc: "Thông tin cần biết về hồ sơ, quy trình tiếp nhận và trả kết quả thủ tục hành chính lĩnh vực đất đai.",
    tag: "Đất đai",
    src: "/video/huongdan-so-do.mp4",
    poster: "/huong-dan/suckhoe_step2.jpg",
    duration: "1:45",
    order: 5,
    featured: true,
    active: true,
  },
  {
    title: "Tuyên truyền kỹ năng phòng chống đuối nước",
    desc: "Kỹ năng nhận biết nguy cơ và xử lý an toàn để bảo vệ trẻ em, học sinh và bà con mùa mưa lũ.",
    tag: "Tuyên truyền",
    src: "/video/duoi_nuoc1.mp4",
    poster: "/huong-dan/suckhoe_step2.jpg",
    duration: "1:10",
    order: 6,
    featured: true,
    active: true,
  },
];

async function ensureSeeded() {
  const count = await VideoItem.countDocuments();
  if (count === 0) {
    await VideoItem.insertMany(DEFAULT_VIDEOS);
  }
}

// ── PUBLIC: User Portal lấy danh sách video đang hiển thị ──
router.get("/public", async (req, res) => {
  try {
    await ensureSeeded();
    const filter = { active: true };
    if (req.query.featured === "true") {
      filter.featured = true;
    }
    const items = await VideoItem.find(filter).sort({ order: 1, createdAt: -1 });
    return res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    console.error("GET /videos/public error:", err);
    return res.status(500).json({ success: false, message: "Không thể tải danh sách video" });
  }
});

// ── PUBLIC: Ghi nhận lượt xem thực tế (USER → ADMIN) ──
router.post("/public/:id/view", async (req, res) => {
  try {
    const updated = await VideoItem.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Không tìm thấy video" });
    return res.json({ success: true, views: updated.views });
  } catch {
    return res.status(400).json({ success: false, message: "Mã video không hợp lệ" });
  }
});

// ── ADMIN: Lấy toàn bộ video (bao gồm đang tạm ẩn) ──
router.get("/admin", requireEditorOrAdmin, async (req, res) => {
  try {
    await ensureSeeded();
    const items = await VideoItem.find().sort({ order: 1, createdAt: -1 });
    return res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    console.error("GET /videos/admin error:", err);
    return res.status(500).json({ success: false, message: "Lỗi tải danh sách video" });
  }
});

// ── ADMIN: Thêm video mới ──
router.post("/admin", requireEditorOrAdmin, async (req, res) => {
  try {
    const { title, desc, tag, src, poster, duration, order, featured, active } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập tiêu đề video" });
    }
    if (!src || !String(src).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập đường dẫn video (.mp4 hoặc YouTube)" });
    }

    let nextOrder = Number(order);
    if (!Number.isFinite(nextOrder) || nextOrder <= 0) {
      const last = await VideoItem.findOne().sort({ order: -1 }).lean();
      nextOrder = (last?.order || 0) + 1;
    }

    const created = await VideoItem.create({
      title: String(title).trim(),
      desc: String(desc || "").trim(),
      tag: String(tag || "Tuyên truyền").trim(),
      src: String(src).trim(),
      poster: String(poster || "/huong-dan/suckhoe_step2.jpg").trim(),
      duration: String(duration || "").trim(),
      order: nextOrder,
      featured: featured !== false,
      active: active !== false,
      createdBy: req.authUser?.username || "admin",
    });

    broadcastSync("videos", "create", { id: created._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "CREATE",
      entity: "videos",
      targetTitle: created.title,
      description: `Thêm video mới "${created.title}" (${created.tag})`,
    });

    return res.status(201).json({
      success: true,
      message: "Đã thêm video và đồng bộ trực tiếp sang trang Người dân!",
      data: created,
    });
  } catch (err) {
    console.error("POST /videos/admin error:", err);
    return res.status(500).json({ success: false, message: "Lỗi khi thêm video mới" });
  }
});

// ── ADMIN: Cập nhật thông tin video ──
router.put("/admin/:id", requireEditorOrAdmin, async (req, res) => {
  try {
    const { title, desc, tag, src, poster, duration, order, featured, active } = req.body || {};
    const update = {};
    if (typeof title === "string" && title.trim()) update.title = title.trim();
    if (typeof desc === "string") update.desc = desc.trim();
    if (typeof tag === "string" && tag.trim()) update.tag = tag.trim();
    if (typeof src === "string" && src.trim()) update.src = src.trim();
    if (typeof poster === "string") update.poster = poster.trim() || "/huong-dan/suckhoe_step2.jpg";
    if (typeof duration === "string") update.duration = duration.trim();
    if (Number.isFinite(Number(order)) && Number(order) > 0) update.order = Number(order);
    if (typeof featured === "boolean") update.featured = featured;
    if (typeof active === "boolean") update.active = active;

    const updated = await VideoItem.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Không tìm thấy video" });
    }

    broadcastSync("videos", "update", { id: updated._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "UPDATE",
      entity: "videos",
      targetTitle: updated.title,
      description: `Cập nhật video "${updated.title}" đồng bộ sang trang Người dân`,
    });

    return res.json({
      success: true,
      message: "Đã cập nhật video và đồng bộ sang trang Người dân!",
      data: updated,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi cập nhật video" });
  }
});

// ── ADMIN: Tạm ẩn / Kích hoạt hiển thị video ──
router.patch("/admin/:id/toggle", requireEditorOrAdmin, async (req, res) => {
  try {
    const item = await VideoItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Không tìm thấy video" });
    item.active = !item.active;
    await item.save();

    broadcastSync("videos", "toggle", { id: item._id, active: item.active });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: item.active ? "PUBLISH" : "HIDE",
      entity: "videos",
      targetTitle: item.title,
      description: item.active
        ? `Kích hoạt hiển thị video "${item.title}" trên trang Người dân`
        : `Tạm ẩn video "${item.title}" khỏi trang Người dân`,
    });

    return res.json({
      success: true,
      message: item.active
        ? `Đã kích hoạt hiển thị video "${item.title}" trên trang Người dân`
        : `Đã tạm ẩn video "${item.title}" khỏi trang Người dân`,
      data: item,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi cập nhật trạng thái video" });
  }
});

// ── ADMIN: Xóa video ──
router.delete("/admin/:id", requireEditorOrAdmin, async (req, res) => {
  try {
    const deleted = await VideoItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Không tìm thấy video" });

    broadcastSync("videos", "delete", { id: deleted._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "DELETE",
      entity: "videos",
      targetTitle: deleted.title,
      description: `Đã xóa video "${deleted.title}" khỏi hệ thống`,
    });

    return res.json({
      success: true,
      message: "Đã xóa video và đồng bộ sang trang Người dân!",
    });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi xóa video" });
  }
});

module.exports = router;
