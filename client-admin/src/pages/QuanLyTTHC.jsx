import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { getApiUrl, getUserPortalUrl, useRealtimeSync } from "../utils/apiConfig";
import NeonLoader from "../components/NeonLoader";
import QrShareModal from "../components/QrShareModal";
import "./Subpages.css";
import "./ChuyenMucAdmin.css";
import "./QuanLyTTHC.css";

// 12 nhóm lĩnh vực chuẩn khớp 100% với client-user/src/utils/dakpxi_procedures_2026.js
const DEFAULT_FIELD_GROUPS = [
  { id: "dat-dai-lam-nghiep", name: "Đất đai - Lâm nghiệp" },
  { id: "ho-tich-tu-phap", name: "Tư pháp - Hộ tịch" },
  { id: "giao-duc-dao-tao", name: "Giáo dục - Đào tạo" },
  { id: "nguoi-co-cong", name: "Người có công" },
  { id: "bao-tro-xa-hoi", name: "Bảo trợ xã hội - Lao động" },
  { id: "giao-thong-van-tai", name: "Giao thông - Vận tải" },
  { id: "thuy-loi-moi-truong", name: "Thủy lợi - Môi trường - Nước" },
  { id: "nong-nghiep-thuy-san", name: "Nông nghiệp - Thủy sản" },
  { id: "kinh-te-doanh-nghiep", name: "Kinh tế - Hộ kinh doanh" },
  { id: "van-hoa-ton-giao", name: "Văn hóa - Tôn giáo - Hội" },
  { id: "xay-dung-quy-hoach", name: "Xây dựng - Quy hoạch" },
  { id: "linh-vuc-khac", name: "Lĩnh vực khác" },
];

const DOMAIN_META = {
  "dat-dai-lam-nghiep": {
    icon: "🌲",
    sub: "Đăng ký đất đai, cấp sổ đỏ, tách thửa, chuyển mục đích & lâm nghiệp",
    accent: "#059669",
    soft: "rgba(5, 150, 105, 0.14)",
    grad: "linear-gradient(135deg, #059669, #10b981)",
  },
  "ho-tich-tu-phap": {
    icon: "⚖️",
    sub: "Khai sinh, khai tử, kết hôn, chứng thực, giám hộ & hộ tịch lưu động",
    accent: "#2563eb",
    soft: "rgba(37, 99, 235, 0.14)",
    grad: "linear-gradient(135deg, #2563eb, #06b6d4)",
  },
  "giao-duc-dao-tao": {
    icon: "🎓",
    sub: "Công nhận trường chuẩn quốc gia, kiểm định chất lượng & giáo dục",
    accent: "#7c3aed",
    soft: "rgba(124, 58, 237, 0.14)",
    grad: "linear-gradient(135deg, #7c3aed, #6366f1)",
  },
  "nguoi-co-cong": {
    icon: "🏅",
    sub: "Chính sách ưu đãi, trợ cấp thương binh, liệt sĩ & người có công",
    accent: "#dc2626",
    soft: "rgba(220, 38, 38, 0.14)",
    grad: "linear-gradient(135deg, #dc2626, #f97316)",
  },
  "bao-tro-xa-hoi": {
    icon: "🤝",
    sub: "Trợ cấp xã hội hàng tháng, hộ nghèo, bảo vệ trẻ em & lao động",
    accent: "#0891b2",
    soft: "rgba(8, 145, 178, 0.14)",
    grad: "linear-gradient(135deg, #0891b2, #38bdf8)",
  },
  "giao-thong-van-tai": {
    icon: "🚦",
    sub: "Đấu nối đường bộ, cấp phép thi công & quản lý hạ tầng giao thông",
    accent: "#d97706",
    soft: "rgba(217, 119, 6, 0.14)",
    grad: "linear-gradient(135deg, #d97706, #f59e0b)",
  },
  "thuy-loi-moi-truong": {
    icon: "💧",
    sub: "Tài nguyên nước, thủy lợi, bảo vệ môi trường & khai thác khoáng sản",
    accent: "#0284c7",
    soft: "rgba(2, 132, 199, 0.14)",
    grad: "linear-gradient(135deg, #0284c7, #22d3ee)",
  },
  "nong-nghiep-thuy-san": {
    icon: "🌱",
    sub: "Trồng trọt, chăn nuôi, thủy sản, hỗ trợ sản xuất & phát triển nông thôn",
    accent: "#16a34a",
    soft: "rgba(22, 163, 74, 0.14)",
    grad: "linear-gradient(135deg, #16a34a, #84cc16)",
  },
  "kinh-te-doanh-nghiep": {
    icon: "💼",
    sub: "Đăng ký hộ kinh doanh, hợp tác xã, tài chính & hỗ trợ doanh nghiệp",
    accent: "#4f46e5",
    soft: "rgba(79, 70, 229, 0.14)",
    grad: "linear-gradient(135deg, #4f46e5, #8b5cf6)",
  },
  "van-hoa-ton-giao": {
    icon: "🏛️",
    sub: "Lễ hội, sinh hoạt tôn giáo, thành lập hội, in ấn & xuất bản phẩm",
    accent: "#db2777",
    soft: "rgba(219, 39, 119, 0.14)",
    grad: "linear-gradient(135deg, #db2777, #f43f5e)",
  },
  "xay-dung-quy-hoach": {
    icon: "🏗️",
    sub: "Cấp phép xây dựng, quản lý quy hoạch, nhà ở & thẩm định thiết kế",
    accent: "#ea580c",
    soft: "rgba(234, 88, 12, 0.14)",
    grad: "linear-gradient(135deg, #ea580c, #fb923c)",
  },
  "linh-vuc-khac": {
    icon: "📂",
    sub: "Các thủ tục hành chính chuyên ngành tổng hợp & dịch vụ công khác",
    accent: "#475569",
    soft: "rgba(71, 85, 105, 0.14)",
    grad: "linear-gradient(135deg, #475569, #64748b)",
  },
};

const EMPTY_FORM = {
  stt: "",
  code: "",
  title: "",
  group_id: "ho-tich-tu-phap",
  online_type: "toan-trinh",
  agency: "Cổng Dịch vụ công Quốc gia (dichvucong.gov.vn)",
  processing_time: "Theo quy định hiện hành (01 - 05 ngày làm việc)",
  fee: "Theo quy định hiện hành / Miễn phí 100%",
  guideLink: "",
  summary: "",
  required_documents:
    "Tờ khai điện tử theo mẫu; Giấy tờ tùy thân (CCCD/VNeID); Các tài liệu chuyên ngành liên quan.",
  conditions_text: "Công dân, tổ chức, hộ gia đình thụ hưởng dịch vụ trực tuyến.",
};

const PAGE_SIZE = 20;

export default function QuanLyTTHC() {
  const token = localStorage.getItem("admin_token");
  const userPortalUrl = getUserPortalUrl();

  const [procedures, setProcedures] = useState([]);
  const [fieldGroups, setFieldGroups] = useState(DEFAULT_FIELD_GROUPS);
  const [loading, setLoading] = useState(true);
  const [syncing417, setSyncing417] = useState(false);

  // Chế độ xem: 'domains' (12 nhóm lĩnh vực) | 'list' (bảng thủ tục chi tiết)
  const [viewMode, setViewMode] = useState("domains");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [selectedType, setSelectedType] = useState("all"); // all | toan-trinh | mot-phan
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);

  const [toast, setToast] = useState({ type: "", text: "" });
  const [modalOpen, setModalOpen] = useState(false);
  const [qrTarget, setQrTarget] = useState(null);
  const [editingCode, setEditingCode] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const notify = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4200);
  };

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.get(`${apiBase}/tthc-catalog`, { timeout: 15000 });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setProcedures(res.data.data);
        if (Array.isArray(res.data.fieldGroups) && res.data.fieldGroups.length > 0) {
          setFieldGroups(res.data.fieldGroups);
        }
      }
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Không thể tải danh mục 417 thủ tục từ máy chủ."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useRealtimeSync("tthc", fetchCatalog);

  // Thống kê chi tiết theo 12 nhóm lĩnh vực
  const domainStats = useMemo(() => {
    const map = {};
    for (const g of fieldGroups) {
      map[g.id] = { total: 0, full: 0, partial: 0 };
    }
    for (const p of procedures) {
      const gid = map[p.group_id] ? p.group_id : "linh-vuc-khac";
      if (!map[gid]) map[gid] = { total: 0, full: 0, partial: 0 };
      map[gid].total += 1;
      if (p.online_type === "toan-trinh") map[gid].full += 1;
      else map[gid].partial += 1;
    }
    return map;
  }, [procedures, fieldGroups]);

  const toanTrinhCount = useMemo(
    () => procedures.filter((p) => p.online_type === "toan-trinh").length,
    [procedures]
  );
  const motPhanCount = procedures.length - toanTrinhCount;

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return procedures.filter((p) => {
      if (selectedGroup !== "all" && p.group_id !== selectedGroup) return false;
      if (selectedType !== "all" && p.online_type !== selectedType) return false;
      if (!q) return true;
      return (
        String(p.stt || "").includes(q) ||
        (p.code || "").toLowerCase().includes(q) ||
        (p.title || "").toLowerCase().includes(q) ||
        (p.group_name || "").toLowerCase().includes(q) ||
        (p.summary || "").toLowerCase().includes(q)
      );
    });
  }, [procedures, selectedGroup, selectedType, keyword]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [selectedGroup, selectedType, keyword]);

  const openDomain = (groupId) => {
    setSelectedGroup(groupId);
    setSelectedType("all");
    setKeyword("");
    setViewMode("list");
  };

  const handleGlobalSearchChange = (val) => {
    setKeyword(val);
    if (val.trim() && viewMode === "domains") {
      setSelectedGroup("all");
      setViewMode("list");
    }
  };

  const openCreateModal = (presetGroupId = null) => {
    const nextStt =
      procedures.reduce((max, p) => Math.max(max, Number(p.stt) || 0), 0) + 1;
    const targetGroup =
      presetGroupId && presetGroupId !== "all"
        ? presetGroupId
        : selectedGroup !== "all"
        ? selectedGroup
        : "ho-tich-tu-phap";
    setEditingCode(null);
    setForm({ ...EMPTY_FORM, stt: String(nextStt), group_id: targetGroup });
    setModalOpen(true);
  };

  const openEditModal = (proc) => {
    setEditingCode(proc.code);
    setForm({
      stt: String(proc.stt || ""),
      code: proc.code || "",
      title: proc.title || proc.name || "",
      group_id: proc.group_id || "linh-vuc-khac",
      online_type: proc.online_type || "toan-trinh",
      agency: proc.agency || "Cổng Dịch vụ công Quốc gia (dichvucong.gov.vn)",
      processing_time:
        proc.processing_time ||
        proc.duration ||
        "Theo quy định hiện hành (01 - 05 ngày làm việc)",
      fee: proc.fee || "Theo quy định hiện hành / Miễn phí 100%",
      guideLink: proc.guideLink || proc.link_dich_vu_cong || "",
      summary: proc.summary || proc.detailText || "",
      required_documents: proc.required_documents || "",
      conditions_text: proc.conditions_text || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) {
      notify("error", "Vui lòng nhập đầy đủ Mã thủ tục và Tên thủ tục.");
      return;
    }

    setSaving(true);
    try {
      const apiBase = getApiUrl();
      const groupObj = fieldGroups.find((g) => g.id === form.group_id);
      const payload = {
        ...form,
        stt: Number(form.stt) || undefined,
        code: form.code.trim(),
        title: form.title.trim(),
        name: form.title.trim(),
        group_name: groupObj?.name || "Lĩnh vực khác",
        fieldGroup: groupObj?.name || "Lĩnh vực khác",
        duration: form.processing_time,
      };

      const headers = { Authorization: `Bearer ${token}` };

      if (editingCode) {
        const res = await axios.put(
          `${apiBase}/tthc-catalog/${encodeURIComponent(editingCode)}`,
          payload,
          { headers }
        );
        if (res.data?.success && res.data.data) {
          setProcedures((prev) =>
            prev
              .map((p) => (p.code === editingCode ? res.data.data : p))
              .sort((a, b) => (a.stt || 0) - (b.stt || 0))
          );
          notify("success", res.data.message);
          setModalOpen(false);
        }
      } else {
        const res = await axios.post(`${apiBase}/tthc-catalog`, payload, { headers });
        if (res.data?.success && res.data.data) {
          setProcedures((prev) =>
            [...prev, res.data.data].sort((a, b) => (a.stt || 0) - (b.stt || 0))
          );
          notify("success", res.data.message);
          setModalOpen(false);
        }
      }
    } catch (err) {
      notify("error", err.response?.data?.message || "Lỗi khi lưu thủ tục hành chính.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (proc) => {
    if (
      !window.confirm(
        `Xác nhận xóa thủ tục STT ${proc.stt} (${proc.code}):\n"${proc.title}"?`
      )
    ) {
      return;
    }
    try {
      const apiBase = getApiUrl();
      const res = await axios.delete(
        `${apiBase}/tthc-catalog/${encodeURIComponent(proc.code)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProcedures((prev) => prev.filter((p) => p.code !== proc.code));
      notify("success", res.data?.message || "Đã xóa thủ tục và đồng bộ sang User.");
    } catch (err) {
      notify("error", err.response?.data?.message || "Không thể xóa thủ tục này.");
    }
  };

  const handleSeedOfficial417 = async () => {
    if (
      !window.confirm(
        "Đồng bộ & đảm bảo đủ 417 thủ tục hành chính chuẩn năm 2026 vào MongoDB?"
      )
    ) {
      return;
    }
    setSyncing417(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.post(
        `${apiBase}/tthc-catalog/seed-417`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      notify("success", res.data?.message || "Đã đồng bộ đủ 417 thủ tục hành chính!");
      await fetchCatalog();
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Không thể đồng bộ danh mục 417 thủ tục."
      );
    } finally {
      setSyncing417(false);
    }
  };

  const activeGroupObj = fieldGroups.find((g) => g.id === selectedGroup);
  const activeMeta = selectedGroup !== "all" ? DOMAIN_META[selectedGroup] : null;

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">
            📑 ĐỒNG BỘ 1:1 • {procedures.length} THỦ TỤC • 12 NHÓM LĨNH VỰC
          </div>
          <h1>Danh mục Thủ tục Hành chính Tập trung</h1>
          <p>
            Tổ chức khoa học theo <strong>12 nhóm lĩnh vực chuyên môn</strong> giống hệt
            bên Người dân. Chọn một nhóm lĩnh vực để quản lý chi tiết (Thêm, Sửa, Xóa, Cập
            nhật) và đồng bộ tức thời sang giao diện User.
          </p>
        </div>
        <div className="adm-module-hero-actions">
          <a
            href={`${userPortalUrl}/thu-tuc-hanh-chinh`}
            target="_blank"
            rel="noreferrer"
            className="adm-btn adm-btn-glass"
            style={{ textDecoration: "none" }}
          >
            🌐 Mở trang User ↗
          </a>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            disabled={syncing417}
            onClick={handleSeedOfficial417}
          >
            {syncing417 ? "⏳ Đang đồng bộ..." : "🔄 Đồng bộ đủ 417 thủ tục"}
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={() => openCreateModal()}
          >
            ➕ Thêm thủ tục mới
          </button>
        </div>
      </section>

      {toast.text && (
        <div
          style={{
            marginBottom: 18,
            padding: "12px 16px",
            borderRadius: 14,
            fontWeight: 700,
            fontSize: 13.5,
            background:
              toast.type === "success"
                ? "rgba(16,185,129,0.14)"
                : "rgba(244,63,94,0.14)",
            color: toast.type === "success" ? "#059669" : "#e11d48",
            border: `1px solid ${
              toast.type === "success"
                ? "rgba(16,185,129,0.35)"
                : "rgba(244,63,94,0.35)"
            }`,
          }}
        >
          {toast.type === "success" ? "✅ " : "⚠️ "}
          {toast.text}
        </div>
      )}

      {/* 4 THẺ KPI TỔNG QUAN */}
      <div className="tthc-kpi-grid">
        <div className="tthc-kpi-card">
          <div className="tthc-kpi-icon tthc-kpi-icon--blue">📑</div>
          <div>
            <div className="tthc-kpi-num">{procedures.length}</div>
            <div className="tthc-kpi-label">Tổng số thủ tục (Chuẩn 417)</div>
          </div>
        </div>
        <div className="tthc-kpi-card">
          <div className="tthc-kpi-icon tthc-kpi-icon--emerald">⚡</div>
          <div>
            <div className="tthc-kpi-num">{toanTrinhCount}</div>
            <div className="tthc-kpi-label">Trực tuyến toàn trình</div>
          </div>
        </div>
        <div className="tthc-kpi-card">
          <div className="tthc-kpi-icon tthc-kpi-icon--amber">📝</div>
          <div>
            <div className="tthc-kpi-num">{motPhanCount}</div>
            <div className="tthc-kpi-label">Trực tuyến một phần</div>
          </div>
        </div>
        <div className="tthc-kpi-card">
          <div className="tthc-kpi-icon tthc-kpi-icon--violet">🏛️</div>
          <div>
            <div className="tthc-kpi-num">{fieldGroups.length}</div>
            <div className="tthc-kpi-label">Nhóm lĩnh vực chuyên môn</div>
          </div>
        </div>
      </div>

      {/* THANH CHUYỂN CHẾ ĐỘ XEM + TÌM KIẾM NHANH */}
      <div className="tthc-top-bar">
        <div className="tthc-view-switch">
          <button
            type="button"
            className={`tthc-view-btn ${viewMode === "domains" ? "active" : ""}`}
            onClick={() => {
              setViewMode("domains");
              setSelectedGroup("all");
              setKeyword("");
            }}
          >
            🗂️ 12 Nhóm lĩnh vực
          </button>
          <button
            type="button"
            className={`tthc-view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            📋 Danh sách thủ tục ({filtered.length})
          </button>
        </div>

        <div className="tthc-global-search">
          <input
            type="search"
            className="adm-control"
            placeholder="🔍 Tìm nhanh theo STT, mã thủ tục (VD: 1.000080.01) hoặc tên..."
            value={keyword}
            onChange={(e) => handleGlobalSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          CHẾ ĐỘ 1: HIỂN THỊ 12 NHÓM LĨNH VỰC CHUYÊN NGHIỆP (BENTO 3x4)
          ══════════════════════════════════════════════════════════════ */}
      {loading ? (
        <NeonLoader text="Đang tải danh mục 417 thủ tục hành chính từ MongoDB..." />
      ) : viewMode === "domains" ? (
        <section>
          <div className="tthc-domains-header">
            <h2>12 Nhóm lĩnh vực Thủ tục Hành chính</h2>
            <span>Nhấn vào từng nhóm lĩnh vực để xem, thêm, sửa hoặc xóa thủ tục</span>
          </div>

          <div className="tthc-domains-grid">
            {fieldGroups.map((g, idx) => {
              const meta = DOMAIN_META[g.id] || DOMAIN_META["linh-vuc-khac"];
              const stat = domainStats[g.id] || { total: 0, full: 0, partial: 0 };
              const fullRatio =
                stat.total > 0 ? Math.round((stat.full / stat.total) * 100) : 0;

              return (
                <button
                  key={g.id}
                  type="button"
                  className="tthc-domain-card"
                  style={{
                    "--dm-accent": meta.accent,
                    "--dm-soft": meta.soft,
                    "--dm-grad": meta.grad,
                  }}
                  onClick={() => openDomain(g.id)}
                >
                  <div className="tthc-domain-top">
                    <div className="tthc-domain-icon">{meta.icon}</div>
                    <span className="tthc-domain-code">
                      NHÓM {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div>
                    <h3 className="tthc-domain-title">{g.name}</h3>
                    <p className="tthc-domain-sub">{meta.sub}</p>
                  </div>

                  <div className="tthc-domain-metrics">
                    <div className="tthc-domain-total">
                      {stat.total}
                      <small>thủ tục</small>
                    </div>
                    <div className="tthc-domain-splits">
                      <span className="tthc-split-full">● Toàn trình: {stat.full}</span>
                      <span className="tthc-split-part">◐ Một phần: {stat.partial}</span>
                    </div>
                  </div>

                  <div className="tthc-domain-bar" title={`Toàn trình: ${fullRatio}%`}>
                    <span style={{ width: `${fullRatio}%` }} />
                  </div>

                  <div className="tthc-domain-footer">
                    <span>Quản lý danh sách</span>
                    <span className="tthc-domain-arrow">→</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : (
        /* ══════════════════════════════════════════════════════════════
           CHẾ ĐỘ 2: BẢNG CHI TIẾT THỦ TỤC TRONG LĨNH VỰC HOẶC TOÀN BỘ
           ══════════════════════════════════════════════════════════════ */
        <div className="adm-bento-card">
          <div className="tthc-drill-bar">
            <div className="tthc-drill-left">
              <button
                type="button"
                className="tthc-back-btn"
                onClick={() => {
                  setViewMode("domains");
                  setSelectedGroup("all");
                  setKeyword("");
                }}
              >
                ← 12 Nhóm lĩnh vực
              </button>

              <div className="tthc-drill-title">
                {activeMeta && (
                  <span style={{ fontSize: 22 }}>{activeMeta.icon}</span>
                )}
                <h2>
                  {activeGroupObj
                    ? activeGroupObj.name
                    : "Tất cả 12 Nhóm lĩnh vực"}
                </h2>
                <span className="adm-pill adm-pill--blue">
                  {filtered.length} thủ tục
                </span>
              </div>
            </div>

            <div className="tthc-drill-right">
              <select
                className="adm-control"
                style={{ width: "auto", minWidth: 215, padding: "7px 12px", fontSize: 13 }}
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
              >
                <option value="all">Tất cả 12 lĩnh vực ({procedures.length})</option>
                {fieldGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({domainStats[g.id]?.total || 0})
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="adm-btn adm-btn-primary"
                style={{ padding: "8px 14px", fontSize: 12.8 }}
                onClick={() => openCreateModal(selectedGroup)}
              >
                ➕ Thêm vào lĩnh vực này
              </button>
            </div>
          </div>

          <div className="tthc-controls">
            <div className="tthc-type-tabs">
              <button
                type="button"
                className={`sub-filter-btn ${selectedType === "all" ? "active" : ""}`}
                onClick={() => setSelectedType("all")}
              >
                Tất cả ({filtered.length})
              </button>
              <button
                type="button"
                className={`sub-filter-btn ${
                  selectedType === "toan-trinh" ? "active" : ""
                }`}
                onClick={() => setSelectedType("toan-trinh")}
              >
                ● Toàn trình
              </button>
              <button
                type="button"
                className={`sub-filter-btn ${
                  selectedType === "mot-phan" ? "active" : ""
                }`}
                onClick={() => setSelectedType("mot-phan")}
              >
                ◐ Một phần
              </button>
            </div>
          </div>

          {pageItems.length === 0 ? (
            <div style={{ textAlign: "center", padding: 44, color: "var(--text-muted)" }}>
              Không tìm thấy thủ tục nào phù hợp bộ lọc.
            </div>
          ) : (
            <>
              <div className="tthc-table-wrap">
                <table className="tthc-table">
                  <thead>
                    <tr>
                      <th style={{ width: 64 }}>STT</th>
                      <th style={{ width: 140 }}>Mã thủ tục</th>
                      <th>Tên thủ tục & Liên kết DVC</th>
                      <th style={{ width: 195 }}>Lĩnh vực</th>
                      <th style={{ width: 135 }}>Hình thức</th>
                      <th style={{ width: 170 }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((proc) => (
                      <tr key={proc.code || proc.id}>
                        <td style={{ fontWeight: 800, color: "var(--text-muted)" }}>
                          #{proc.stt}
                        </td>
                        <td>
                          <span className="tthc-code-badge">{proc.code}</span>
                        </td>
                        <td>
                          <div className="tthc-title-cell">{proc.title}</div>
                          <div
                            style={{
                              display: "flex",
                              gap: 12,
                              flexWrap: "wrap",
                              fontSize: 12,
                              color: "var(--text-muted)",
                            }}
                          >
                            <span>⏱️ {proc.processing_time}</span>
                            {proc.guideLink && (
                              <a
                                href={proc.guideLink}
                                target="_blank"
                                rel="noreferrer"
                                className="tthc-dvc-link"
                              >
                                🔗 Cổng DVC Quốc gia ↗
                              </a>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="adm-pill adm-pill--violet">
                            {proc.group_name}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`adm-pill ${
                              proc.online_type === "toan-trinh"
                                ? "adm-pill--emerald"
                                : "adm-pill--amber"
                            }`}
                          >
                            {proc.online_type === "toan-trinh"
                              ? "● Toàn trình"
                              : "◐ Một phần"}
                          </span>
                        </td>
                        <td>
                          <div className="tthc-row-actions">
                            <a
                              href={`${userPortalUrl}/thu-tuc-hanh-chinh/${proc.slug || proc.code}`}
                              target="_blank"
                              rel="noreferrer"
                              className="adm-btn adm-btn-outline"
                              style={{
                                padding: "5px 9px",
                                fontSize: 11.5,
                                textDecoration: "none",
                              }}
                              title="Xem trên trang Người dân"
                            >
                              👁️
                            </a>
                            <button
                              type="button"
                              className="adm-btn adm-btn-outline"
                              style={{ padding: "5px 9px", fontSize: 11.5 }}
                              title="Tạo mã QR thủ tục để in / gửi Zalo"
                              onClick={() =>
                                setQrTarget({
                                  url: `${userPortalUrl}/thu-tuc-hanh-chinh/${proc.slug || proc.code}`,
                                  title: `${proc.code} — ${proc.title}`,
                                  badge: "THỦ TỤC HÀNH CHÍNH",
                                })
                              }
                            >
                              📱
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn-outline"
                              style={{ padding: "5px 10px", fontSize: 11.5 }}
                              onClick={() => openEditModal(proc)}
                            >
                              ✏️ Sửa
                            </button>
                            <button
                              type="button"
                              className="adm-btn adm-btn-danger-soft"
                              style={{ padding: "5px 10px", fontSize: 11.5 }}
                              onClick={() => handleDelete(proc)}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PHÂN TRANG */}
              <div className="tthc-pagination">
                <div
                  style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 700 }}
                >
                  Hiển thị {(safePage - 1) * PAGE_SIZE + 1} –{" "}
                  {Math.min(safePage * PAGE_SIZE, filtered.length)} trên tổng{" "}
                  <strong>{filtered.length}</strong> thủ tục (Trang {safePage}/{totalPages})
                </div>
                <div className="tthc-page-btns">
                  <button
                    type="button"
                    className="adm-btn adm-btn-outline"
                    style={{ padding: "6px 12px", fontSize: 12.5 }}
                    disabled={safePage <= 1}
                    onClick={() => setPage(1)}
                  >
                    « Đầu
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-outline"
                    style={{ padding: "6px 12px", fontSize: 12.5 }}
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ‹ Trước
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-outline"
                    style={{ padding: "6px 12px", fontSize: 12.5 }}
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Sau ›
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn-outline"
                    style={{ padding: "6px 12px", fontSize: 12.5 }}
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(totalPages)}
                  >
                    Cuối »
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* MODAL THÊM / SỬA THỦ TỤC HÀNH CHÍNH */}
      {modalOpen && (
        <div
          className="acmz-modal-backdrop"
          onClick={() => !saving && setModalOpen(false)}
        >
          <form
            className="acmz-modal"
            style={{ maxWidth: 720, maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <h3>
              {editingCode
                ? `✏️ Chỉnh sửa Thủ tục (${editingCode})`
                : "➕ Thêm Thủ tục Hành chính mới"}
            </h3>

            <div className="tthc-modal-grid">
              <div className="acmz-field">
                <label>Số thứ tự (STT)</label>
                <input
                  type="number"
                  min={1}
                  value={form.stt}
                  onChange={(e) => setForm({ ...form, stt: e.target.value })}
                />
              </div>

              <div className="acmz-field">
                <label>Mã thủ tục *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: 1.000080.01"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </div>

              <div className="acmz-field tthc-modal-full">
                <label>Tên thủ tục hành chính *</label>
                <input
                  type="text"
                  required
                  placeholder="Nhập đầy đủ tên thủ tục hành chính..."
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div className="acmz-field">
                <label>Lĩnh vực chuyên môn (12 nhóm chuẩn)</label>
                <select
                  className="adm-control"
                  value={form.group_id}
                  onChange={(e) => setForm({ ...form, group_id: e.target.value })}
                >
                  {fieldGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="acmz-field">
                <label>Hình thức Dịch vụ công</label>
                <select
                  className="adm-control"
                  value={form.online_type}
                  onChange={(e) => setForm({ ...form, online_type: e.target.value })}
                >
                  <option value="toan-trinh">Trực tuyến toàn trình (Mức 4)</option>
                  <option value="mot-phan">Trực tuyến một phần</option>
                </select>
              </div>

              <div className="acmz-field">
                <label>Thời gian giải quyết</label>
                <input
                  type="text"
                  value={form.processing_time}
                  onChange={(e) =>
                    setForm({ ...form, processing_time: e.target.value })
                  }
                />
              </div>

              <div className="acmz-field">
                <label>Lệ phí</label>
                <input
                  type="text"
                  value={form.fee}
                  onChange={(e) => setForm({ ...form, fee: e.target.value })}
                />
              </div>

              <div className="acmz-field tthc-modal-full">
                <label>Cơ quan giải quyết</label>
                <input
                  type="text"
                  value={form.agency}
                  onChange={(e) => setForm({ ...form, agency: e.target.value })}
                />
              </div>

              <div className="acmz-field tthc-modal-full">
                <label>Link hướng dẫn / Nộp hồ sơ Cổng Dịch vụ công Quốc gia</label>
                <input
                  type="url"
                  placeholder="https://dichvucong.gov.vn/..."
                  value={form.guideLink}
                  onChange={(e) => setForm({ ...form, guideLink: e.target.value })}
                />
              </div>

              <div className="acmz-field tthc-modal-full">
                <label>Mô tả tóm tắt</label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </div>

              <div className="acmz-field tthc-modal-full">
                <label>Thành phần hồ sơ cần chuẩn bị</label>
                <textarea
                  rows={2}
                  value={form.required_documents}
                  onChange={(e) =>
                    setForm({ ...form, required_documents: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="acmz-modal-actions">
              <button
                type="button"
                className="acmz-btn-edit"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="acmz-btn-toggle acmz-btn-toggle--show"
                disabled={saving}
              >
                {saving
                  ? "Đang lưu..."
                  : editingCode
                  ? "💾 Lưu thay đổi & Đồng bộ User"
                  : "➕ Thêm mới & Đồng bộ User"}
              </button>
            </div>
          </form>
        </div>
      )}
      <QrShareModal
        open={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
        url={qrTarget?.url || ""}
        title={qrTarget?.title || ""}
        badge={qrTarget?.badge || "THỦ TỤC HÀNH CHÍNH"}
      />
    </div>
  );
}
