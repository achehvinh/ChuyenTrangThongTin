const express = require("express");
const ChuyenMuc = require("../models/ChuyenMuc");
const { requireEditorOrAdmin, recordActivity } = require("../middleware/rbac");
const { broadcastSync } = require("../services/syncBus");

const router = express.Router();

// Danh sách 8 chuyên mục chuẩn đồng bộ 100% với client-user/src/data.js (FEATURES)
const DEFAULT_CHUYEN_MUC = [
  {
    key: "bau-cu",
    title: "Tuyên truyền Bầu cử",
    desc: "Thông tin, hướng dẫn cử tri thực hiện quyền và nghĩa vụ bầu cử Đại biểu Quốc hội & HĐND các cấp.",
    path: "/bau-cu",
    image: "/huong-dan/anh-bau-cu-2.png",
    icon: "🗳️",
    active: true,
    order: 1,
  },
  {
    key: "thien-tai",
    title: "Phòng chống Thiên tai",
    desc: "Hướng dẫn phòng tránh và ứng phó với các loại thiên tai thường gặp.",
    path: "/thien-tai",
    image: "/huong-dan/phongchongthien-tai.png",
    icon: "⛈️",
    active: true,
    order: 2,
  },
  {
    key: "duoi-nuoc",
    title: "Phòng chống đuối nước",
    desc: "Tuyên truyền kỹ năng phòng tránh đuối nước cho trẻ em.",
    path: "/duoi-nuoc",
    image: "/huong-dan/phongchongduoinuoc.png",
    icon: "🛟",
    active: true,
    order: 3,
  },
  {
    key: "chay-rung",
    title: "Phòng chống cháy rừng",
    desc: "Hướng dẫn bảo vệ rừng và phòng chống cháy mùa khô.",
    path: "/chay-rung",
    image: "/huong-dan/phongchongchayrung.png",
    icon: "🌲",
    active: true,
    order: 4,
  },
  {
    key: "te-nan",
    title: "Phòng chống tệ nạn xã hội",
    desc: "Nâng cao nhận thức về ma túy, cờ bạc và tệ nạn xã hội.",
    path: "/te-nan",
    image: "/huong-dan/anh-te-nan.jpg",
    icon: "🛡️",
    active: true,
    order: 5,
  },
  {
    key: "huong-dan-vneid",
    title: "Hướng dẫn VNeID",
    desc: "Cách đăng ký, kích hoạt và sử dụng tài khoản VNeID.",
    path: "/huong-dan-vneid",
    image: "/huong-dan/huong-dan-vneid.jpg",
    icon: "📲",
    active: true,
    order: 6,
  },
  {
    key: "an-toan-giao-thong",
    title: "Tuyên truyền An toàn Giao thông",
    desc: "Hướng dẫn và tuyên truyền pháp luật giao thông đường bộ. Vì một cộng đồng giao thông văn minh, an toàn.",
    path: "/an-toan-giao-thong",
    image: "/huong-dan/atgt-1.png",
    icon: "🚦",
    active: true,
    order: 7,
  },
  {
    key: "phong-chong-lua-dao",
    title: "Tuyên truyền Phòng, chống Lừa đảo Không gian mạng",
    desc: "Nâng cao nhận thức, chủ động phòng ngừa các hành vi lừa đảo qua điện thoại, mạng xã hội, ngân hàng.",
    path: "/phong-chong-lua-dao",
    image: "/huong-dan/phong-chong-lua-dao-1.png",
    icon: "🔐",
    active: true,
    order: 8,
  },
];

async function ensureSeeded() {
  const count = await ChuyenMuc.countDocuments();
  if (count === 0) {
    await ChuyenMuc.insertMany(DEFAULT_CHUYEN_MUC);
  }
}

// ── PUBLIC: User Portal chỉ nhận các chuyên mục đang bật (active: true) ──
router.get("/public", async (req, res) => {
  try {
    await ensureSeeded();
    const visible = await ChuyenMuc.find({ active: true }).sort({ order: 1, createdAt: 1 });
    return res.json({ success: true, data: visible });
  } catch (err) {
    console.error("GET /chuyen-muc/public error:", err);
    return res.status(500).json({ success: false, message: "Không thể tải danh sách chuyên mục" });
  }
});

// ── ADMIN: Lấy toàn bộ chuyên mục (cả đang hiển thị lẫn đang tạm ẩn) ──
router.get("/admin", requireEditorOrAdmin, async (req, res) => {
  try {
    await ensureSeeded();
    const all = await ChuyenMuc.find().sort({ order: 1, createdAt: 1 });
    return res.json({ success: true, data: all });
  } catch (err) {
    console.error("GET /chuyen-muc/admin error:", err);
    return res.status(500).json({ success: false, message: "Lỗi tải danh sách chuyên mục" });
  }
});

// ── ADMIN: Tạm ẩn / Kích hoạt hiển thị chuyên mục (đồng bộ trực tiếp sang User) ──
router.patch("/admin/:id/toggle", requireEditorOrAdmin, async (req, res) => {
  try {
    const item = await ChuyenMuc.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Không tìm thấy chuyên mục" });
    }
    item.active = !item.active;
    await item.save();

    broadcastSync("chuyen_muc", item.active ? "publish" : "hide", {
      id: item._id,
      path: item.path,
      active: item.active,
    });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: item.active ? "PUBLISH" : "HIDE",
      entity: "chuyen_muc",
      targetTitle: item.title,
      description: item.active
        ? `Kích hoạt hiển thị chuyên mục "${item.title}" trên trang Người dân`
        : `Tạm ẩn chuyên mục "${item.title}" khỏi trang Người dân`,
    });

    return res.json({
      success: true,
      message: item.active
        ? `Đã kích hoạt hiển thị "${item.title}" trên trang Người dân`
        : `Đã tạm ẩn "${item.title}" khỏi trang Người dân`,
      data: item,
    });
  } catch (err) {
    console.error("PATCH /chuyen-muc/admin/:id/toggle error:", err);
    return res.status(500).json({ success: false, message: "Lỗi cập nhật trạng thái chuyên mục" });
  }
});

// ── ADMIN: Cập nhật thông tin chuyên mục (đồng bộ trực tiếp sang User) ──
router.put("/admin/:id", requireEditorOrAdmin, async (req, res) => {
  try {
    const { title, desc, image, active, order } = req.body || {};
    const update = {};
    if (typeof title === "string" && title.trim()) update.title = title.trim();
    if (typeof desc === "string") update.desc = desc.trim();
    if (typeof image === "string" && image.trim()) update.image = image.trim();
    if (typeof active === "boolean") update.active = active;
    if (Number.isFinite(Number(order))) update.order = Number(order);

    const updated = await ChuyenMuc.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Không tìm thấy chuyên mục" });
    }

    broadcastSync("chuyen_muc", "update", {
      id: updated._id,
      path: updated.path,
      active: updated.active,
    });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "UPDATE",
      entity: "chuyen_muc",
      targetTitle: updated.title,
      description: `Cập nhật thông tin chuyên mục "${updated.title}" đồng bộ sang trang Người dân`,
    });

    return res.json({ success: true, message: "Đã cập nhật & đồng bộ chuyên mục sang trang Người dân", data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Lỗi cập nhật chuyên mục" });
  }
});

module.exports = router;
