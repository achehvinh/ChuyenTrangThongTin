const ThuTucHanhChinh = require("../models/ThuTucHanhChinh");
const { FIELD_GROUPS, RAW_PROCEDURES_2026 } = require("./procedures_all_417");
const { broadcastSync } = require("../services/syncBus");
const { recordActivity } = require("../middleware/rbac");

const groupMap = FIELD_GROUPS.reduce((acc, g) => {
  acc[g.id] = g.name;
  return acc;
}, {});

function buildProcedureDoc(item) {
  const code = String(item.code || "").trim();
  const name = String(item.title || item.name || "").trim();
  const groupId = item.group_id || item.group || "linh-vuc-khac";
  const groupName = groupMap[groupId] || item.group_name || item.fieldGroup || "Lĩnh vực khác";
  const onlineType = item.online_type || item.type || "toan-trinh";
  const link =
    item.guideLink ||
    item.link_dich_vu_cong ||
    `https://dichvucong.gov.vn/p/home/dvc-tthc-danh-sach.html?keyword=${encodeURIComponent(code || name)}`;

  return {
    stt: Number(item.stt) || 0,
    code,
    title: name,
    name,
    slug: code.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    fieldGroup: groupName,
    group_id: groupId,
    group_name: groupName,
    online_type: onlineType,
    level:
      item.level ||
      (onlineType === "toan-trinh"
        ? "Dịch vụ công Trực tuyến toàn trình (Mức 4)"
        : "Dịch vụ công Trực tuyến một phần"),
    agency: item.agency || "Cổng Dịch vụ công Quốc gia (dichvucong.gov.vn)",
    duration: item.duration || item.processing_time || "Theo quy định hiện hành (01 - 05 ngày làm việc)",
    processing_time: item.processing_time || item.duration || "Theo quy định hiện hành (01 - 05 ngày làm việc)",
    fee: item.fee || "Theo quy định hiện hành / Miễn phí 100%",
    summary: item.summary || item.detailText || `Thủ tục "${name}" theo quy định hành chính công năm 2026.`,
    detailText: item.detailText || item.summary || `Thủ tục "${name}" theo quy định hành chính công năm 2026.`,
    guideLink: link,
    link_dich_vu_cong: link,
    required_documents:
      item.required_documents ||
      "Tờ khai điện tử theo mẫu; Giấy tờ tùy thân (CCCD/VNeID); Các tài liệu chuyên ngành liên quan.",
    conditions_text:
      item.conditions_text || "Công dân, tổ chức, hộ gia đình thụ hưởng dịch vụ trực tuyến.",
    is_deleted: false,
    view_count:
      item.view_count ||
      (item.stt === 3
        ? 15420
        : item.stt === 2
        ? 14850
        : item.stt === 7
        ? 12300
        : item.stt === 4
        ? 11600
        : item.stt === 5
        ? 10950
        : 500 + (((Number(item.stt) || 1) * 37) % 3500)),
  };
}

function formatProcedure(p) {
  const code = p.code || p.id;
  const name = p.name || p.title || "";
  const link = p.guideLink || p.link_dich_vu_cong || "";
  const groupId = p.group_id || p.group || "linh-vuc-khac";
  const groupName = groupMap[groupId] || p.group_name || p.fieldGroup || "Lĩnh vực khác";
  return {
    id: p._id || p.id || `dakpxi-${p.stt || code}`,
    stt: p.stt || 0,
    code,
    title: name,
    name,
    slug: p.slug || (code ? code.toLowerCase().replace(/[^a-z0-9]+/g, "-") : ""),
    fieldGroup: groupName,
    group_id: groupId,
    group_name: groupName,
    online_type: p.online_type || p.type || "toan-trinh",
    level:
      p.level ||
      ((p.online_type || p.type) === "mot-phan"
        ? "Dịch vụ công Trực tuyến một phần"
        : "Dịch vụ công Trực tuyến toàn trình (Mức 4)"),
    agency: p.agency || "Cổng Dịch vụ công Quốc gia (dichvucong.gov.vn)",
    duration: p.duration || p.processing_time || "Theo quy định hiện hành (01 - 05 ngày làm việc)",
    processing_time: p.processing_time || p.duration || "Theo quy định hiện hành (01 - 05 ngày làm việc)",
    fee: p.fee || "Theo quy định hiện hành / Miễn phí 100%",
    summary: p.summary || p.detailText || `Thủ tục "${name}" theo quy định hành chính công năm 2026.`,
    detailText: p.detailText || p.summary || "",
    imageUrl: p.imageUrl || "",
    guideLink: link,
    link_dich_vu_cong: link,
    view_count: p.view_count || 500,
    required_documents:
      p.required_documents ||
      "Tờ khai điện tử theo mẫu; Giấy tờ tùy thân (CCCD/VNeID); Các tài liệu chuyên ngành liên quan.",
    conditions_text: p.conditions_text || "Công dân, tổ chức, hộ gia đình thụ hưởng dịch vụ trực tuyến.",
    steps: p.steps || [],
    updatedAt: p.updatedAt || new Date(),
  };
}

let seededCheckDone = false;

async function ensureAll417Seeded(forceRestore = false) {
  if (!forceRestore && seededCheckDone) return;

  const totalCount = await ThuTucHanhChinh.countDocuments();
  if (forceRestore || totalCount < RAW_PROCEDURES_2026.length) {
    const ops = RAW_PROCEDURES_2026.map((item) => {
      const doc = buildProcedureDoc(item);
      if (forceRestore) {
        return {
          updateOne: {
            filter: { code: doc.code },
            update: { $set: doc },
            upsert: true,
          },
        };
      }
      // Chế độ tự động seed: chỉ thêm các thủ tục còn thiếu (không ghi đè thủ tục Admin đã sửa)
      return {
        updateOne: {
          filter: { code: doc.code },
          update: { $setOnInsert: doc },
          upsert: true,
        },
      };
    });

    if (ops.length > 0) {
      await ThuTucHanhChinh.bulkWrite(ops, { ordered: false });
    }
  }

  // Tự động nâng cấp link DVC trực tiếp (/thu-tuc-hanh-chinh/<uuid>) cho các thủ tục đang dùng link cũ
  const linkUpgradeOps = RAW_PROCEDURES_2026.filter(
    (item) => item.guideLink && item.guideLink.includes("/thu-tuc-hanh-chinh/")
  ).map((item) => ({
    updateOne: {
      filter: {
        code: String(item.code || "").trim(),
        $or: [
          { guideLink: { $exists: false } },
          { guideLink: "" },
          { guideLink: { $regex: "dvc-chi-tiet-thu-tuc-nganh|dvc-tthc-danh-sach", $options: "i" } },
        ],
      },
      update: {
        $set: {
          guideLink: item.guideLink,
          link_dich_vu_cong: item.guideLink,
        },
      },
    },
  }));

  if (linkUpgradeOps.length > 0) {
    await ThuTucHanhChinh.bulkWrite(linkUpgradeOps, { ordered: false });
  }

  seededCheckDone = true;
}

// 1. GET ALL PROCEDURES (Public + Admin)
exports.getCatalog = async (req, res) => {
  try {
    await ensureAll417Seeded(false);
    const docs = await ThuTucHanhChinh.find({ is_deleted: { $ne: true } }).sort({ stt: 1, createdAt: 1 });
    const formatted = docs.map(formatProcedure);
    res.json({
      success: true,
      count: formatted.length,
      fieldGroups: FIELD_GROUPS,
      data: formatted,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 2. CREATE PROCEDURE (Admin/Editor)
exports.createProcedure = async (req, res) => {
  try {
    const data = req.body || {};
    const code = String(data.code || "").trim();
    const name = String(data.title || data.name || "").trim();

    if (!code || !name) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ Mã thủ tục và Tên thủ tục",
      });
    }

    const existing = await ThuTucHanhChinh.findOne({ code, is_deleted: { $ne: true } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Thủ tục có mã ${code} đã tồn tại!`,
      });
    }

    let stt = Number(data.stt);
    if (!Number.isFinite(stt) || stt <= 0) {
      const last = await ThuTucHanhChinh.findOne({ is_deleted: { $ne: true } }).sort({ stt: -1 }).lean();
      stt = (last?.stt || 0) + 1;
    }

    const docPayload = buildProcedureDoc({ ...data, code, title: name, stt });

    // Nếu trước đó mã này bị xóa mềm (is_deleted: true) thì khôi phục & cập nhật mới
    const saved = await ThuTucHanhChinh.findOneAndUpdate(
      { code },
      { $set: docPayload },
      { upsert: true, new: true }
    );

    broadcastSync("tthc", "create", { code: saved.code });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "CREATE",
      entity: "tthc",
      targetTitle: `${saved.code} - ${saved.title}`,
      description: `Thêm mới thủ tục hành chính "${saved.title}" (STT ${saved.stt})`,
    });

    res.status(201).json({
      success: true,
      message: "Đã thêm thủ tục và đồng bộ trực tiếp sang trang Người dân!",
      data: formatProcedure(saved),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 3. UPDATE PROCEDURE (Admin/Editor)
exports.updateProcedure = async (req, res) => {
  try {
    const originalCode = decodeURIComponent(req.params.code || "").trim();
    const updates = req.body || {};

    const nextCode = String(updates.code || originalCode).trim();
    const name = String(updates.title || updates.name || "").trim();
    const groupId = updates.group_id || updates.group;
    const groupName = groupId ? groupMap[groupId] || updates.group_name || updates.fieldGroup : updates.group_name || updates.fieldGroup;
    const link = updates.guideLink !== undefined ? updates.guideLink : updates.link_dich_vu_cong;
    const onlineType = updates.online_type || updates.type;

    const payload = {
      ...(nextCode ? { code: nextCode, slug: nextCode.toLowerCase().replace(/[^a-z0-9]+/g, "-") } : {}),
      ...(Number.isFinite(Number(updates.stt)) && Number(updates.stt) > 0 ? { stt: Number(updates.stt) } : {}),
      ...(name ? { title: name, name } : {}),
      ...(groupId ? { group_id: groupId } : {}),
      ...(groupName ? { group_name: groupName, fieldGroup: groupName } : {}),
      ...(onlineType
        ? {
            online_type: onlineType,
            level:
              updates.level ||
              (onlineType === "toan-trinh"
                ? "Dịch vụ công Trực tuyến toàn trình (Mức 4)"
                : "Dịch vụ công Trực tuyến một phần"),
          }
        : {}),
      ...(updates.agency !== undefined ? { agency: updates.agency } : {}),
      ...(updates.processing_time !== undefined || updates.duration !== undefined
        ? {
            processing_time: updates.processing_time || updates.duration,
            duration: updates.duration || updates.processing_time,
          }
        : {}),
      ...(updates.fee !== undefined ? { fee: updates.fee } : {}),
      ...(updates.summary !== undefined || updates.detailText !== undefined
        ? {
            summary: updates.summary ?? updates.detailText,
            detailText: updates.detailText ?? updates.summary,
          }
        : {}),
      ...(updates.required_documents !== undefined ? { required_documents: updates.required_documents } : {}),
      ...(updates.conditions_text !== undefined ? { conditions_text: updates.conditions_text } : {}),
      ...(link !== undefined ? { guideLink: link, link_dich_vu_cong: link } : {}),
      is_deleted: false,
    };

    const doc = await ThuTucHanhChinh.findOneAndUpdate(
      { code: originalCode },
      { $set: payload },
      { new: true, upsert: true }
    );

    broadcastSync("tthc", "update", { code: doc.code });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "UPDATE",
      entity: "tthc",
      targetTitle: `${doc.code} - ${doc.title}`,
      description: `Cập nhật thủ tục hành chính "${doc.title}" đồng bộ sang trang Người dân`,
    });

    res.json({
      success: true,
      message: `Đã cập nhật thủ tục ${doc.code} & đồng bộ sang trang Người dân!`,
      data: formatProcedure(doc),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 4. DELETE PROCEDURE (Admin/Editor)
exports.deleteProcedure = async (req, res) => {
  try {
    const code = decodeURIComponent(req.params.code || "").trim();
    const deleted = await ThuTucHanhChinh.findOneAndUpdate(
      { code },
      { $set: { is_deleted: true } },
      { new: true }
    );

    broadcastSync("tthc", "delete", { code });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "DELETE",
      entity: "tthc",
      targetTitle: deleted ? `${deleted.code} - ${deleted.title}` : code,
      description: `Xóa thủ tục hành chính mã ${code} khỏi danh mục công khai`,
    });

    res.json({
      success: true,
      message: `Đã xóa thủ tục mã ${code} và đồng bộ sang trang Người dân!`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 5. SEED / RESTORE ĐỦ 417 THỦ TỤC CHUẨN (Admin/Editor)
exports.seedOfficial417 = async (req, res) => {
  try {
    await ensureAll417Seeded(true);
    const count = await ThuTucHanhChinh.countDocuments({ is_deleted: { $ne: true } });

    broadcastSync("tthc", "seed", { count });
    await recordActivity({
      actorName: req.authUser?.fullName,
      actorRole: req.authUser?.role,
      action: "SYNC",
      entity: "tthc",
      targetTitle: "Đồng bộ đủ 417 Thủ tục hành chính",
      description: `Khôi phục & đồng bộ danh mục chuẩn 417 TTHC (hiện có ${count} thủ tục)`,
    });

    res.json({
      success: true,
      message: `Đã đồng bộ đầy đủ ${count} thủ tục hành chính vào MongoDB!`,
      count,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 6. BULK SEED / SYNC API (Admin/Editor)
exports.bulkSyncCatalog = async (req, res) => {
  try {
    const items = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Mảng danh mục không hợp lệ" });
    }

    const ops = items
      .filter((item) => item && item.code)
      .map((item) => {
        const doc = buildProcedureDoc(item);
        return {
          updateOne: {
            filter: { code: doc.code },
            update: { $set: doc },
            upsert: true,
          },
        };
      });

    if (ops.length > 0) {
      await ThuTucHanhChinh.bulkWrite(ops, { ordered: false });
    }

    broadcastSync("tthc", "bulk_sync", { count: ops.length });
    res.json({
      success: true,
      message: `Đã đồng bộ ${ops.length} thủ tục vào MongoDB vĩnh viễn!`,
      count: ops.length,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
