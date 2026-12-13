const express = require("express");
const MediaItem = require("../models/MediaItem");
const { requireEditorOrAdmin, recordActivity } = require("../middleware/rbac");
const { broadcastSync } = require("../services/syncBus");

const router = express.Router();

// Đồng bộ 100% 7 tư liệu & 5 danh mục với client-user/src/pages/Thuvienanh.jsx
const DEFAULT_MEDIA = [
  {
    title: "Giải bóng đá nam 07 người xã Đăk Pxi năm 2026: Sôi nổi, đoàn kết và nâng cao sức khỏe cộng đồng",
    description: "Giải bóng đá nam 07 người xã Đăk Pxi năm 2026 khép lại thành công rực rỡ, lan tỏa phong trào rèn luyện thể thao và tinh thần đoàn kết giữa các thôn bản.",
    category: "Văn hóa & Thể thao",
    mediaType: "image",
    url: "/images/thuvien/giai-bong-da-dak-pxi.jpg",
    active: true,
  },
  {
    title: "Bà con xã Đăk Pxi hân hoan dựng cây nêu truyền thống trong ngày hội văn hóa cộng đồng",
    description: "Đông đảo bà con nhân dân và thanh niên xã Đăk Pxi cùng chung tay dựng cây nêu truyền thống, gìn giữ nét đẹp bản sắc văn hóa buôn làng.",
    category: "Văn hóa & Thể thao",
    mediaType: "image",
    url: "/images/thuvien/le-hoi-cay-neu.jpg",
    active: true,
  },
  {
    title: "Trạm Y tế xã Đăk Pxi triển khai khám sức khỏe định kỳ và rà soát cấp mới thẻ BHYT cho người dân",
    description: "Đội ngũ y bác sĩ tận tình thăm khám, chăm sóc sức khỏe ban đầu cho người cao tuổi và hỗ trợ rà soát quyền lợi thẻ BHYT cho bà con.",
    category: "BHYT & Y tế",
    mediaType: "image",
    url: "/images/thuvien/kham-suc-khoe-bhyt.png",
    active: true,
  },
  {
    title: "Công an xã Đăk Pxi tổ chức tuyên truyền pháp luật, đảm bảo an ninh trật tự và an toàn cho bà con",
    description: "Buổi tuyên truyền thu hút đông đảo bà con tham gia nhằm nâng cao cảnh giác phòng chống lừa đảo, tệ nạn xã hội và đảm bảo an toàn giao thông.",
    category: "An toàn & Cảnh báo",
    mediaType: "image",
    url: "/images/thuvien/tuyen-truyen-an-toan.jpg",
    active: true,
  },
  {
    title: "Hỗ trợ nông dân Đăk Pxi chăm sóc vườn cà phê năng suất cao và phát triển kinh tế hộ gia đình",
    description: "Cán bộ chuyên môn trực tiếp thăm vườn, hướng dẫn kỹ thuật chăm sóc cây cà phê và phòng trừ sâu bệnh giúp bà con nâng cao thu nhập.",
    category: "Nông nghiệp & Đời sống",
    mediaType: "image",
    url: "/images/thuvien/nong-nghiep-ca-phe.jpg",
    active: true,
  },
  {
    title: "Lễ khởi công xây dựng nhà ở nghĩa tình hỗ trợ gia đình bà Y Ri tại xã Đăk Pxi",
    description: "Cán bộ chiến sĩ Công an cùng chính quyền địa phương và bà con chung tay đào móng khởi công xây dựng mái ấm nghĩa tình cho hộ gia đình bà Y Ri.",
    category: "Tin tức & Chỉ đạo",
    mediaType: "image",
    url: "/images/thuvien/khoi-cong-nha-o.jpg",
    active: true,
  },
  {
    title: "Tổ chức khám sàng lọc, xét nghiệm sức khỏe miễn phí cho người cao tuổi và bà con xã Đăk Pxi",
    description: "Các y bác sĩ Trạm Y tế xã Đăk Pxi tiếp đón, ghi nhận hồ sơ khám sàng lọc và lấy mẫu xét nghiệm sức khỏe cho người cao tuổi và bà con nhân dân.",
    category: "BHYT & Y tế",
    mediaType: "image",
    url: "/images/thuvien/kham-benh-tram-y-te.jpg",
    active: true,
  },
];

const LEGACY_CATEGORY_MAP = {
  "Y tế & BHYT": "BHYT & Y tế",
  "Văn hóa xã": "Văn hóa & Thể thao",
  "An toàn cộng đồng": "An toàn & Cảnh báo",
  "Kinh tế - Nông nghiệp": "Nông nghiệp & Đời sống",
  "An sinh xã hội": "Tin tức & Chỉ đạo",
  "Chuyển đổi số": "Tin tức & Chỉ đạo",
};

let migratedLegacyOnce = false;

async function ensureSeeded() {
  const count = await MediaItem.countDocuments();
  if (count === 0) {
    await MediaItem.insertMany(DEFAULT_MEDIA);
    migratedLegacyOnce = true;
    return;
  }

  // Chuẩn hóa danh mục cũ (nếu DB đã seed bản 6 ảnh trước đó) sang đúng 5 danh mục bên User
  if (!migratedLegacyOnce) {
    migratedLegacyOnce = true;
    for (const [oldCat, newCat] of Object.entries(LEGACY_CATEGORY_MAP)) {
      await MediaItem.updateMany({ category: oldCat }, { $set: { category: newCat } });
    }
    // Bổ sung ảnh thứ 7 (kham-suc-khoe-bhyt.png) nếu DB cũ chỉ có 6 ảnh ban đầu
    const has7th = await MediaItem.exists({ url: "/images/thuvien/kham-suc-khoe-bhyt.png" });
    if (!has7th && count === 6) {
      await MediaItem.create(DEFAULT_MEDIA[2]);
    }
  }
}

// ── PUBLIC: User Portal chỉ thấy tư liệu đang bật (active: true) ──
router.get("/public", async (req, res) => {
  try {
    await ensureSeeded();
    const items = await MediaItem.find({ active: true }).sort({ createdAt: -1 });
    return res.json({ success: true, data: items });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Không thể tải thư viện tư liệu" });
  }
});

// ── PUBLIC: Ghi nhận lượt xem thực tế (USER → ADMIN) ──
router.post("/public/:id/view", async (req, res) => {
  try {
    const updated = await MediaItem.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Không tìm thấy tư liệu" });
    return res.json({ success: true, views: updated.views });
  } catch {
    return res.status(400).json({ success: false, message: "Mã tư liệu không hợp lệ" });
  }
});

// ── ADMIN: Lấy toàn bộ tư liệu ──
router.get("/admin", requireEditorOrAdmin, async (req, res) => {
  try {
    await ensureSeeded();
    const items = await MediaItem.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: items });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi tải danh sách tư liệu" });
  }
});

// ── ADMIN: Thêm tư liệu mới ──
router.post("/admin", requireEditorOrAdmin, async (req, res) => {
  try {
    const { title, description, category, mediaType, url } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập tiêu đề tư liệu" });
    }
    const created = await MediaItem.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      category: String(category || "Tin tức & Chỉ đạo").trim(),
      mediaType: ["image", "infographic", "document", "video"].includes(mediaType) ? mediaType : "image",
      url: String(url || "").trim(),
      active: true,
      createdBy: req.authUser?.username || "admin",
    });

    broadcastSync("media", "create", { id: created._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "CREATE",
      entity: "media",
      targetTitle: created.title,
      description: `Thêm tư liệu mới "${created.title}" (${created.category})`,
    });

    return res.status(201).json({ success: true, message: "Đã thêm tư liệu và đồng bộ lên trang Người dân", data: created });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi thêm tư liệu" });
  }
});

// ── ADMIN: Chỉnh sửa tư liệu (đồng bộ trực tiếp sang User) ──
router.put("/admin/:id", requireEditorOrAdmin, async (req, res) => {
  try {
    const { title, description, category, url, active } = req.body || {};
    const update = {};
    if (typeof title === "string" && title.trim()) update.title = title.trim();
    if (typeof description === "string") update.description = description.trim();
    if (typeof category === "string" && category.trim()) update.category = category.trim();
    if (typeof url === "string") update.url = url.trim();
    if (typeof active === "boolean") update.active = active;

    const updated = await MediaItem.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Không tìm thấy tư liệu" });

    broadcastSync("media", "update", { id: updated._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "UPDATE",
      entity: "media",
      targetTitle: updated.title,
      description: `Cập nhật tư liệu "${updated.title}" đồng bộ sang trang Người dân`,
    });

    return res.json({ success: true, message: "Đã cập nhật & đồng bộ sang trang Người dân", data: updated });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi cập nhật tư liệu" });
  }
});

// ── ADMIN: Tạm ẩn / Hiển thị tư liệu ──
router.patch("/admin/:id/toggle", requireEditorOrAdmin, async (req, res) => {
  try {
    const item = await MediaItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Không tìm thấy tư liệu" });
    item.active = !item.active;
    await item.save();

    broadcastSync("media", "toggle", { id: item._id, active: item.active });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: item.active ? "PUBLISH" : "HIDE",
      entity: "media",
      targetTitle: item.title,
      description: item.active
        ? `Kích hoạt hiển thị tư liệu "${item.title}"`
        : `Tạm ẩn tư liệu "${item.title}" khỏi trang Người dân`,
    });

    return res.json({
      success: true,
      message: item.active ? "Đã hiển thị tư liệu trên trang Người dân" : "Đã tạm ẩn tư liệu khỏi trang Người dân",
      data: item,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi cập nhật trạng thái tư liệu" });
  }
});

// ── ADMIN: Xóa tư liệu ──
router.delete("/admin/:id", requireEditorOrAdmin, async (req, res) => {
  try {
    const deleted = await MediaItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Không tìm thấy tư liệu" });

    broadcastSync("media", "delete", { id: deleted._id });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "DELETE",
      entity: "media",
      targetTitle: deleted.title,
      description: `Đã xóa tư liệu "${deleted.title}"`,
    });

    return res.json({ success: true, message: "Đã xóa tư liệu và đồng bộ lên trang Người dân" });
  } catch {
    return res.status(500).json({ success: false, message: "Lỗi khi xóa tư liệu" });
  }
});

module.exports = router;
