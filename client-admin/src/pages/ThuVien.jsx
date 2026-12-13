import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { getApiUrl, getUserPortalUrl, useRealtimeSync } from "../utils/apiConfig";
import "./Subpages.css";
import "./ChuyenMucAdmin.css";

// Đồng bộ 100% danh mục với client-user/src/pages/Thuvienanh.jsx
const CATEGORIES = [
  "Tất cả",
  "Tin tức & Chỉ đạo",
  "BHYT & Y tế",
  "An toàn & Cảnh báo",
  "Nông nghiệp & Đời sống",
  "Văn hóa & Thể thao",
];

const QUICK_IMAGES = [
  { label: "Giải bóng đá Đăk Pxi", url: "/images/thuvien/giai-bong-da-dak-pxi.jpg" },
  { label: "Lễ hội Cây Nêu", url: "/images/thuvien/le-hoi-cay-neu.jpg" },
  { label: "Khám sức khỏe BHYT", url: "/images/thuvien/kham-suc-khoe-bhyt.png" },
  { label: "Tuyên truyền an toàn", url: "/images/thuvien/tuyen-truyen-an-toan.jpg" },
  { label: "Nông nghiệp cà phê", url: "/images/thuvien/nong-nghiep-ca-phe.jpg" },
  { label: "Khởi công nhà ở", url: "/images/thuvien/khoi-cong-nha-o.jpg" },
  { label: "Khám bệnh Trạm Y tế", url: "/images/thuvien/kham-benh-tram-y-te.jpg" },
];

export default function ThuVien() {
  const token = localStorage.getItem("admin_token");
  const userPortalUrl = getUserPortalUrl();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "Tin tức & Chỉ đạo",
    url: "",
  });
  const [toast, setToast] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Tin tức & Chỉ đạo",
    mediaType: "image",
    url: "",
  });

  const notify = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 3800);
  };

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.get(`${apiBase}/media/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setItems(res.data.data);
      }
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Không thể tải dữ liệu thư viện từ máy chủ."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  useRealtimeSync("media", fetchMedia);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.post(`${apiBase}/media/admin`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success && res.data.data) {
        setItems((prev) => [res.data.data, ...prev]);
        notify("success", res.data.message);
        setForm({
          title: "",
          description: "",
          category: "Tin tức & Chỉ đạo",
          mediaType: "image",
          url: "",
        });
        setShowAdd(false);
      }
    } catch (err) {
      notify("error", err.response?.data?.message || "Lỗi khi thêm tư liệu mới.");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (item) => {
    setEditing(item);
    setEditForm({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "Tin tức & Chỉ đạo",
      url: item.url || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.put(
        `${apiBase}/media/admin/${editing._id}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success && res.data.data) {
        setItems((prev) =>
          prev.map((x) => (x._id === editing._id ? res.data.data : x))
        );
        notify("success", res.data.message || "Đã cập nhật & đồng bộ sang User.");
        setEditing(null);
      }
    } catch (err) {
      notify("error", err.response?.data?.message || "Không thể lưu thay đổi.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    try {
      const apiBase = getApiUrl();
      const res = await axios.patch(
        `${apiBase}/media/admin/${item._id}/toggle`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success && res.data.data) {
        setItems((prev) =>
          prev.map((x) => (x._id === item._id ? res.data.data : x))
        );
        notify("success", res.data.message);
      }
    } catch {
      notify("error", "Không thể cập nhật trạng thái hiển thị.");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Xác nhận xóa tư liệu "${item.title}"?`)) return;
    try {
      const apiBase = getApiUrl();
      const res = await axios.delete(`${apiBase}/media/admin/${item._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems((prev) => prev.filter((x) => x._id !== item._id));
      notify("success", res.data?.message || "Đã xóa tư liệu.");
    } catch {
      notify("error", "Không thể xóa tư liệu này.");
    }
  };

  const filtered = items.filter((item) => {
    const matchCat = filter === "Tất cả" || item.category === filter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.category || "").toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const visibleCount = items.filter((i) => i.active).length;

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">
            🖼️ ĐỒNG BỘ 1:1 • THƯ VIỆN ẢNH BÊN NGƯỜI DÂN
          </div>
          <h1>Thư viện Hình ảnh & Tư liệu Truyền thông</h1>
          <p>
            Hiển thị đồng nhất toàn bộ hình ảnh & chuyên mục như trang{" "}
            <strong>Thư viện ảnh</strong> bên Người dân. Mọi thao tác{" "}
            <strong>Thêm mới, Chỉnh sửa, Tạm ẩn hoặc Xóa</strong> đều lưu trực tiếp vào
            MongoDB và cập nhật Realtime sang trang User.
          </p>
        </div>
        <div className="adm-module-hero-actions">
          <a
            href={`${userPortalUrl}/thu-vien-anh`}
            target="_blank"
            rel="noreferrer"
            className="adm-btn adm-btn-glass"
            style={{ textDecoration: "none" }}
          >
            🌐 Mở Thư viện User ↗
          </a>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={fetchMedia}
          >
            🔄 Đồng bộ lại
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={() => setShowAdd((v) => !v)}
          >
            {showAdd ? "✕ Đóng biểu mẫu" : "➕ Thêm tư liệu mới"}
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

      {showAdd && (
        <form
          className="adm-bento-card"
          style={{ marginBottom: 22 }}
          onSubmit={handleAdd}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.4fr 1fr 1fr",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <div className="adm-field">
              <label>Tiêu đề hình ảnh / tư liệu *</label>
              <input
                className="adm-control"
                placeholder="Nhập tiêu đề tư liệu..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="adm-field">
              <label>Chuyên mục (đồng bộ User)</label>
              <select
                className="adm-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="adm-field">
              <label>Đường dẫn ảnh (URL hoặc chọn ảnh có sẵn)</label>
              <input
                className="adm-control"
                placeholder="https://... hoặc /images/thuvien/..."
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 12,
            }}
          >
            {QUICK_IMAGES.map((q) => (
              <button
                key={q.url}
                type="button"
                className="sub-filter-btn"
                style={{ fontSize: 11.5, padding: "4px 10px" }}
                onClick={() => setForm((prev) => ({ ...prev, url: q.url }))}
              >
                📷 {q.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 12, alignItems: "end" }}>
            <div className="adm-field" style={{ flex: 1 }}>
              <label>Mô tả ngắn</label>
              <input
                className="adm-control"
                placeholder="Mô tả nội dung hình ảnh hiển thị trên trang Người dân..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <button
              type="submit"
              className="adm-btn adm-btn-primary"
              disabled={saving}
            >
              {saving ? "⏳ Đang lưu..." : "💾 Lưu & Xuất bản"}
            </button>
          </div>
        </form>
      )}

      <div className="adm-bento-card">
        <div
          className="sub-toolbar"
          style={{ flexWrap: "wrap", gap: 12, marginBottom: 18 }}
        >
          <div className="sub-filter-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`sub-filter-btn ${filter === cat ? "active" : ""}`}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input
              type="search"
              className="adm-control"
              placeholder="🔍 Tìm tiêu đề ảnh..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 210, padding: "7px 12px", fontSize: 13 }}
            />
            <span className="adm-pill adm-pill--blue">
              {filtered.length} tư liệu ({visibleCount} hiển thị)
            </span>
          </div>
        </div>

        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: 36,
              color: "var(--text-muted)",
            }}
          >
            ⏳ Đang tải thư viện tư liệu từ cơ sở dữ liệu MongoDB...
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 36,
              color: "var(--text-muted)",
            }}
          >
            Chưa có tư liệu nào trong mục này.
          </div>
        ) : (
          <div className="sub-gallery-grid">
            {filtered.map((item) => (
              <article
                className="sub-media-card"
                key={item._id}
                style={{
                  opacity: item.active ? 1 : 0.68,
                  borderStyle: item.active ? "solid" : "dashed",
                }}
              >
                <div
                  className="sub-media-thumb"
                  style={{
                    background: "linear-gradient(135deg, #0d3b8e, #4f46e5)",
                    padding: 0,
                    position: "relative",
                    cursor: "pointer",
                    overflow: "hidden",
                  }}
                  onClick={() => setPreviewItem(item)}
                  title="Bấm để xem ảnh lớn"
                >
                  {item.url ? (
                    <img
                      src={item.url}
                      alt={item.title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        filter: item.active ? "none" : "grayscale(0.75) brightness(0.75)",
                        transition: "transform 0.45s ease",
                      }}
                    />
                  ) : (
                    <span>🖼️</span>
                  )}
                  <span
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      padding: "4px 10px",
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 800,
                      background: item.active
                        ? "rgba(16,185,129,0.9)"
                        : "rgba(245,158,11,0.92)",
                      color: item.active ? "#fff" : "#0f172a",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {item.active ? "● Hiển thị trên User" : "○ Đang tạm ẩn"}
                  </span>
                </div>

                <div className="sub-media-body">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span className="adm-pill adm-pill--violet">
                      {item.category}
                    </span>
                    <span
                      style={{
                        fontSize: 11.5,
                        color: "var(--text-muted)",
                        fontWeight: 700,
                      }}
                    >
                      👁️ {item.views || 0} lượt xem
                    </span>
                  </div>

                  <h4
                    style={{
                      fontSize: 14.5,
                      fontWeight: 800,
                      color: "var(--text-h)",
                      lineHeight: 1.4,
                      cursor: "pointer",
                    }}
                    onClick={() => setPreviewItem(item)}
                  >
                    {item.title}
                  </h4>

                  {item.description && (
                    <p
                      style={{
                        fontSize: 12.6,
                        color: "var(--text-muted)",
                        lineHeight: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {item.description}
                    </p>
                  )}

                  <div
                    style={{
                      marginTop: "auto",
                      paddingTop: 10,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 6,
                      borderTop: "1px solid var(--border)",
                    }}
                  >
                    <button
                      type="button"
                      className="adm-btn adm-btn-outline"
                      style={{ padding: "5px 10px", fontSize: 11.5 }}
                      onClick={() => openEditModal(item)}
                    >
                      ✏️ Sửa
                    </button>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="adm-btn adm-btn-outline"
                        style={{ padding: "5px 10px", fontSize: 11.5 }}
                        onClick={() => handleToggle(item)}
                      >
                        {item.active ? "Tạm ẩn" : "Hiện lại"}
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger-soft"
                        style={{ padding: "5px 10px", fontSize: 11.5 }}
                        onClick={() => handleDelete(item)}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* LIGHTBOX XEM ẢNH LỚN GIỐNG USER */}
      {previewItem && (
        <div
          className="acmz-modal-backdrop"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="acmz-modal"
            style={{ maxWidth: 760, padding: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewItem.url}
              alt={previewItem.title}
              style={{
                width: "100%",
                maxHeight: 420,
                objectFit: "cover",
                borderRadius: 16,
                marginBottom: 14,
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <span className="adm-pill adm-pill--violet">
                {previewItem.category}
              </span>
              <span
                className={`adm-pill ${
                  previewItem.active ? "adm-pill--emerald" : "adm-pill--amber"
                }`}
              >
                {previewItem.active ? "● Hiển thị trên User" : "○ Đang tạm ẩn"}
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: 12.5,
                  color: "var(--text-muted)",
                  fontWeight: 700,
                }}
              >
                👁️ {previewItem.views || 0} lượt xem
              </span>
            </div>
            <h3 style={{ margin: "0 0 8px" }}>{previewItem.title}</h3>
            <p
              style={{
                margin: 0,
                fontSize: 14,
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              {previewItem.description}
            </p>
            <div className="acmz-modal-actions">
              <button
                type="button"
                className="acmz-btn-edit"
                onClick={() => setPreviewItem(null)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHỈNH SỬA TƯ LIỆU */}
      {editing && (
        <div
          className="acmz-modal-backdrop"
          onClick={() => !saving && setEditing(null)}
        >
          <form
            className="acmz-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
          >
            <h3>✏️ Chỉnh sửa Tư liệu (Đồng bộ User)</h3>
            <div className="acmz-field">
              <label>Tiêu đề</label>
              <input
                type="text"
                required
                value={editForm.title}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="acmz-field">
              <label>Chuyên mục</label>
              <select
                className="adm-control"
                value={editForm.category}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="acmz-field">
              <label>Đường dẫn ảnh</label>
              <input
                type="text"
                value={editForm.url}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, url: e.target.value }))
                }
              />
            </div>
            <div className="acmz-field">
              <label>Mô tả hiển thị trên trang Người dân</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </div>
            <div className="acmz-modal-actions">
              <button
                type="button"
                className="acmz-btn-edit"
                disabled={saving}
                onClick={() => setEditing(null)}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="acmz-btn-toggle acmz-btn-toggle--show"
                disabled={saving}
              >
                {saving ? "Đang lưu..." : "💾 Lưu & Đồng bộ User"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
