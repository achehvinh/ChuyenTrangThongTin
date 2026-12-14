import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { getApiUrl, getUserPortalUrl, useRealtimeSync } from "../utils/apiConfig";
import NeonLoader from "../components/NeonLoader";
import QrShareModal from "../components/QrShareModal";
import "./Subpages.css";
import "./ChuyenMucAdmin.css";
import "./QuanLyVideo.css";

const VIDEO_TAGS = [
  "Tất cả",
  "Nổi bật",
  "BHYT",
  "Thủ tục",
  "Đất đai",
  "Tuyên truyền",
  "Chuyển đổi số",
];

// 9 video MP4 thực tế có sẵn trong hệ thống
const LOCAL_VIDEO_PRESETS = [
  { label: "Giới thiệu Đăk Pxi (hero.mp4)", src: "/video/hero.mp4" },
  { label: "Hướng dẫn BHYT", src: "/video/huongdan-bhyt.mp4" },
  { label: "Hướng dẫn BHYT Web", src: "/video/huongdan-bhytweb.mp4" },
  { label: "Đăng ký khai sinh", src: "/video/huongdan-khai-sinh.mp4" },
  { label: "Đăng ký kết hôn", src: "/video/huongdan-ket-hon.mp4" },
  { label: "Đăng ký khai tử", src: "/video/huongdan-khai-tu.mp4" },
  { label: "Cấp đổi Sổ đỏ", src: "/video/huongdan-so-do.mp4" },
  { label: "Thủ tục xây dựng", src: "/video/huongdan-xay-dung.mp4" },
  { label: "Phòng chống đuối nước", src: "/video/duoi_nuoc1.mp4" },
];

const EMPTY_FORM = {
  title: "",
  desc: "",
  tag: "Tuyên truyền",
  src: "/video/hero.mp4",
  poster: "/huong-dan/suckhoe_step2.jpg",
  duration: "1:00",
  order: "",
  featured: true,
  active: true,
};

// Bộ Icon 5.0 Duotone Vector sắc nét
const Icons5 = {
  Film: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="2.5" y="4.5" width="19" height="15" rx="3.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <path d="M10 9.2L15.2 12L10 14.8V9.2Z" fill="currentColor" />
      <path d="M6.5 4.5V19.5M17.5 4.5V19.5" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.55" />
    </svg>
  ),
  Broadcast: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3" fill="currentColor" />
      <path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M4.6 19.4a10.5 10.5 0 0 1 0-14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.55" strokeLinecap="round" />
    </svg>
  ),
  Star: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 3l2.8 5.6 6.2.9-4.5 4.4 1.1 6.2L12 17.2 6.4 20.1l1.1-6.2L3 9.5l6.2-.9L12 3z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
    </svg>
  ),
  Eye: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  ),
  Play: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.5v13l11-6.5-11-6.5z" />
    </svg>
  ),
  Edit: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  ),
  Trash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  Spark: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z" />
    </svg>
  ),
};

function getYouTubeEmbedUrl(url = "") {
  const m = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? `https://www.youtube.com/embed/${m[1]}?rel=0` : null;
}

function resolveVideoSrc(src = "") {
  if (!src) return "";
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  const serverOrigin = getApiUrl().replace(/\/api\/v1\/?$/, "");
  return `${serverOrigin}${src.startsWith("/") ? src : `/${src}`}`;
}

export default function QuanLyVideo() {
  const token = localStorage.getItem("admin_token");
  const userPortalUrl = getUserPortalUrl();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [tagFilter, setTagFilter] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState({ type: "", text: "" });

  const [modalOpen, setModalOpen] = useState(false);
  const [qrTarget, setQrTarget] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const notify = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4000);
  };

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.get(`${apiBase}/videos/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setVideos(res.data.data);
        setActiveId((prev) =>
          prev && res.data.data.some((v) => v._id === prev)
            ? prev
            : res.data.data[0]?._id || null
        );
      }
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || "Không thể tải danh sách video từ máy chủ."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  useRealtimeSync("videos", fetchVideos);

  const activeVideo = useMemo(
    () => videos.find((v) => v._id === activeId) || videos[0] || null,
    [videos, activeId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      const matchTag = tagFilter === "Tất cả" || v.tag === tagFilter;
      const matchSearch =
        !q ||
        (v.title || "").toLowerCase().includes(q) ||
        (v.desc || "").toLowerCase().includes(q) ||
        (v.tag || "").toLowerCase().includes(q);
      return matchTag && matchSearch;
    });
  }, [videos, tagFilter, search]);

  const totalViews = useMemo(
    () => videos.reduce((sum, v) => sum + (Number(v.views) || 0), 0),
    [videos]
  );
  const activeCount = useMemo(() => videos.filter((v) => v.active).length, [videos]);
  const featuredCount = useMemo(
    () => videos.filter((v) => v.featured && v.active).length,
    [videos]
  );

  const openCreateModal = () => {
    const nextOrder =
      videos.reduce((max, v) => Math.max(max, Number(v.order) || 0), 0) + 1;
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: String(nextOrder) });
    setModalOpen(true);
  };

  const openEditModal = (vid) => {
    setEditingId(vid._id);
    setForm({
      title: vid.title || "",
      desc: vid.desc || "",
      tag: vid.tag || "Tuyên truyền",
      src: vid.src || "",
      poster: vid.poster || "/huong-dan/suckhoe_step2.jpg",
      duration: vid.duration || "",
      order: String(vid.order || 1),
      featured: vid.featured !== false,
      active: vid.active !== false,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.src.trim()) {
      notify("error", "Vui lòng nhập tiêu đề và đường dẫn video.");
      return;
    }
    setSaving(true);
    try {
      const apiBase = getApiUrl();
      const headers = { Authorization: `Bearer ${token}` };
      const payload = {
        ...form,
        order: Number(form.order) || undefined,
      };

      if (editingId) {
        const res = await axios.put(`${apiBase}/videos/admin/${editingId}`, payload, {
          headers,
        });
        if (res.data?.success && res.data.data) {
          setVideos((prev) =>
            prev
              .map((v) => (v._id === editingId ? res.data.data : v))
              .sort((a, b) => (a.order || 0) - (b.order || 0))
          );
          notify("success", res.data.message);
          setModalOpen(false);
        }
      } else {
        const res = await axios.post(`${apiBase}/videos/admin`, payload, { headers });
        if (res.data?.success && res.data.data) {
          setVideos((prev) =>
            [...prev, res.data.data].sort((a, b) => (a.order || 0) - (b.order || 0))
          );
          setActiveId(res.data.data._id);
          notify("success", res.data.message);
          setModalOpen(false);
        }
      }
    } catch (err) {
      notify("error", err.response?.data?.message || "Lỗi khi lưu video.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (vid) => {
    try {
      const apiBase = getApiUrl();
      const res = await axios.patch(
        `${apiBase}/videos/admin/${vid._id}/toggle`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success && res.data.data) {
        setVideos((prev) =>
          prev.map((v) => (v._id === vid._id ? res.data.data : v))
        );
        notify("success", res.data.message);
      }
    } catch {
      notify("error", "Không thể thay đổi trạng thái video.");
    }
  };

  const handleDelete = async (vid) => {
    if (!window.confirm(`Xác nhận xóa video "${vid.title}" khỏi hệ thống?`)) return;
    try {
      const apiBase = getApiUrl();
      const res = await axios.delete(`${apiBase}/videos/admin/${vid._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setVideos((prev) => prev.filter((v) => v._id !== vid._id));
      notify("success", res.data?.message || "Đã xóa video và đồng bộ sang User.");
    } catch {
      notify("error", "Không thể xóa video này.");
    }
  };

  const activeYt = activeVideo ? getYouTubeEmbedUrl(activeVideo.src) : null;

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">
            🎬 STUDIO VIDEO 5.0 • ĐỒNG BỘ 1:1 VỚI KÊNH VIDEO USER
          </div>
          <h1>Quản lý Kênh Video Hướng dẫn & Tuyên truyền</h1>
          <p>
            Điều khiển trực tiếp danh sách phát <strong>Video Hướng dẫn & Tuyên truyền</strong>{" "}
            hiển thị ở Trang chủ và trang <code>/video</code> bên Người dân. Hỗ trợ cả tệp{" "}
            <strong>MP4</strong> lẫn <strong>YouTube</strong>, cập nhật Realtime.
          </p>
        </div>
        <div className="adm-module-hero-actions">
          <a
            href={`${userPortalUrl}/video`}
            target="_blank"
            rel="noreferrer"
            className="adm-btn adm-btn-glass"
            style={{ textDecoration: "none" }}
          >
            🌐 Mở Kênh Video User ↗
          </a>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={fetchVideos}
          >
            🔄 Đồng bộ lại
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={openCreateModal}
          >
            ➕ Thêm Video mới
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

      {/* 4 THẺ KPI VỚI ICON 5.0 */}
      <div className="v5-kpi-grid">
        <div className="v5-kpi-card">
          <div className="v5-icon-orb v5-icon-orb--violet">
            <Icons5.Film />
          </div>
          <div>
            <div className="v5-kpi-val">{videos.length}</div>
            <div className="v5-kpi-lbl">Tổng số Video trong kho</div>
          </div>
        </div>
        <div className="v5-kpi-card">
          <div className="v5-icon-orb v5-icon-orb--emerald">
            <Icons5.Broadcast />
          </div>
          <div>
            <div className="v5-kpi-val">{activeCount}</div>
            <div className="v5-kpi-lbl">Đang phát trên User Portal</div>
          </div>
        </div>
        <div className="v5-kpi-card">
          <div className="v5-icon-orb v5-icon-orb--amber">
            <Icons5.Star />
          </div>
          <div>
            <div className="v5-kpi-val">{featuredCount}</div>
            <div className="v5-kpi-lbl">Hiển thị tại Trang chủ User</div>
          </div>
        </div>
        <div className="v5-kpi-card">
          <div className="v5-icon-orb v5-icon-orb--cyan">
            <Icons5.Eye />
          </div>
          <div>
            <div className="v5-kpi-val">{totalViews}</div>
            <div className="v5-kpi-lbl">Tổng lượt xem thực tế</div>
          </div>
        </div>
      </div>

      {/* RẠP CHIẾU XEM TRƯỚC TRỰC TIẾP GIỐNG TRANG CHỦ USER */}
      {activeVideo && (
        <section className="v5-theater">
          <div className="v5-theater-head">
            <span className="v5-eyebrow">
              <Icons5.Spark /> XEM TRƯỚC TRỰC TIẾP • KÊNH VIDEO ĐĂK PXI
            </span>
            <button
              type="button"
              className="adm-btn adm-btn-glass"
              style={{ padding: "6px 12px", fontSize: 12.2 }}
              onClick={() => openEditModal(activeVideo)}
            >
              ✏️ Chỉnh sửa video đang phát
            </button>
          </div>

          <div className="v5-theater-grid">
            <div>
              <div className="v5-player-box">
                {activeYt ? (
                  <iframe
                    key={activeVideo._id}
                    src={activeYt}
                    title={activeVideo.title}
                    className="v5-video-el"
                    style={{ border: 0 }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    key={activeVideo._id}
                    src={resolveVideoSrc(activeVideo.src)}
                    poster={activeVideo.poster || "/huong-dan/suckhoe_step2.jpg"}
                    controls
                    playsInline
                    preload="metadata"
                    className="v5-video-el"
                  />
                )}
              </div>
              <div className="v5-now-meta">
                <div>
                  <h3 className="v5-now-title">{activeVideo.title}</h3>
                  <p className="v5-now-desc">{activeVideo.desc}</p>
                </div>
                <span className="adm-pill adm-pill--violet">{activeVideo.tag}</span>
              </div>
            </div>

            <aside className="v5-playlist">
              <div className="v5-playlist-head">
                <Icons5.Play size={15} />
                <span>Danh sách phát ({videos.length})</span>
              </div>
              <div className="v5-playlist-list">
                {videos.map((v, idx) => {
                  const isAct = v._id === activeVideo._id;
                  return (
                    <button
                      key={v._id}
                      type="button"
                      className={`v5-playlist-item ${isAct ? "is-active" : ""}`}
                      onClick={() => setActiveId(v._id)}
                    >
                      <span className="v5-pl-num">
                        {isAct ? <Icons5.Play size={13} /> : idx + 1}
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <div className="v5-pl-title">{v.title}</div>
                        <div className="v5-pl-sub">
                          {v.tag} • {v.active ? "Đang hiện" : "Tạm ẩn"}
                        </div>
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* BỘ LỌC + DANH SÁCH THẺ QUẢN LÝ VIDEO */}
      <div className="adm-bento-card">
        <div
          className="sub-toolbar"
          style={{ flexWrap: "wrap", gap: 12, marginBottom: 20 }}
        >
          <div className="sub-filter-pills">
            {VIDEO_TAGS.map((t) => (
              <button
                key={t}
                type="button"
                className={`sub-filter-btn ${tagFilter === t ? "active" : ""}`}
                onClick={() => setTagFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="adm-control"
            placeholder="🔍 Tìm tên video, chủ đề..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 230, padding: "7px 12px", fontSize: 13 }}
          />
        </div>

        {loading ? (
          <NeonLoader text="Đang tải danh sách kênh Video từ MongoDB..." />
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 44, color: "var(--text-muted)" }}>
            Chưa có video nào phù hợp bộ lọc.
          </div>
        ) : (
          <div className="v5-cards-grid">
            {filtered.map((vid, idx) => (
              <article
                key={vid._id}
                className={`v5-card ${vid.active ? "" : "v5-card--hidden"}`}
              >
                <div
                  className="v5-thumb"
                  onClick={() => {
                    setActiveId(vid._id);
                    window.scrollTo({ top: 180, behavior: "smooth" });
                  }}
                  title="Bấm để phát thử trên trình chiếu"
                >
                  <img
                    src={vid.poster || "/huong-dan/suckhoe_step2.jpg"}
                    alt={vid.title}
                    loading="lazy"
                  />
                  <span className="v5-order-chip">
                    #{String(vid.order || idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`v5-status-chip ${
                      vid.active ? "v5-status-chip--live" : "v5-status-chip--hidden"
                    }`}
                  >
                    {vid.active ? "● Hiển thị" : "○ Tạm ẩn"}
                  </span>
                  <span className="v5-thumb-play">
                    <Icons5.Play size={20} />
                  </span>
                  {vid.duration && (
                    <span className="v5-duration-chip">{vid.duration}</span>
                  )}
                </div>

                <div className="v5-card-body">
                  <div className="v5-card-meta">
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span className="adm-pill adm-pill--violet">{vid.tag}</span>
                      {vid.featured && (
                        <span className="adm-pill adm-pill--amber">★ Trang chủ</span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: 11.8,
                        fontWeight: 700,
                        color: "var(--text-muted)",
                      }}
                    >
                      👁️ {vid.views || 0} lượt xem
                    </span>
                  </div>

                  <h4 className="v5-card-title">{vid.title}</h4>
                  <p className="v5-card-desc">{vid.desc}</p>

                  <div className="v5-card-actions">
                    <div className="v5-action-group">
                      <button
                        type="button"
                        className="v5-icon-btn"
                        onClick={() => openEditModal(vid)}
                      >
                        <Icons5.Edit /> Sửa
                      </button>
                      <button
                        type="button"
                        className="v5-icon-btn"
                        title="Tạo mã QR chia sẻ Video"
                        onClick={() =>
                          setQrTarget({
                            url: `${userPortalUrl}/video`,
                            title: vid.title,
                            badge: "KÊNH VIDEO TUYÊN TRUYỀN",
                          })
                        }
                      >
                        📱 QR
                      </button>
                    </div>
                    <div className="v5-action-group">
                      <button
                        type="button"
                        className="v5-icon-btn"
                        onClick={() => handleToggle(vid)}
                      >
                        {vid.active ? "Tạm ẩn" : "Hiện lại"}
                      </button>
                      <button
                        type="button"
                        className="v5-icon-btn v5-icon-btn--danger"
                        onClick={() => handleDelete(vid)}
                        title="Xóa video"
                      >
                        <Icons5.Trash />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* MODAL THÊM / CHỈNH SỬA VIDEO */}
      {modalOpen && (
        <div
          className="acmz-modal-backdrop"
          onClick={() => !saving && setModalOpen(false)}
        >
          <form
            className="acmz-modal"
            style={{ maxWidth: 680, maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <h3>
              {editingId ? "✏️ Chỉnh sửa Video (Đồng bộ User)" : "➕ Thêm Video mới"}
            </h3>

            <div className="acmz-field">
              <label>Tiêu đề video *</label>
              <input
                type="text"
                required
                placeholder="VD: Hướng dẫn tra cứu BHYT trực tuyến..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 12,
              }}
            >
              <div className="acmz-field">
                <label>Chuyên mục / Nhãn</label>
                <select
                  className="adm-control"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                >
                  {VIDEO_TAGS.slice(1).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="acmz-field">
                <label>Thời lượng</label>
                <input
                  type="text"
                  placeholder="VD: 1:20"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>
              <div className="acmz-field">
                <label>Thứ tự phát</label>
                <input
                  type="number"
                  min={1}
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: e.target.value })}
                />
              </div>
            </div>

            <div className="acmz-field">
              <label>Đường dẫn Video (.mp4 nội bộ, link MP4 hoặc link YouTube) *</label>
              <input
                type="text"
                required
                placeholder="/video/hero.mp4 hoặc https://www.youtube.com/watch?v=..."
                value={form.src}
                onChange={(e) => setForm({ ...form, src: e.target.value })}
              />
              <div className="v5-quick-pills">
                {LOCAL_VIDEO_PRESETS.map((p) => (
                  <button
                    key={p.src}
                    type="button"
                    className="sub-filter-btn"
                    style={{ fontSize: 11.2, padding: "4px 9px" }}
                    onClick={() => setForm((prev) => ({ ...prev, src: p.src }))}
                  >
                    🎬 {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="acmz-field">
              <label>Ảnh bìa (Poster URL)</label>
              <input
                type="text"
                placeholder="/huong-dan/suckhoe_step2.jpg hoặc https://..."
                value={form.poster}
                onChange={(e) => setForm({ ...form, poster: e.target.value })}
              />
            </div>

            <div className="acmz-field">
              <label>Mô tả nội dung video</label>
              <textarea
                rows={3}
                placeholder="Mô tả ngắn hiển thị bên dưới trình phát video trên trang Người dân..."
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", gap: 20, marginBottom: 8 }}>
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Hiển thị nổi bật tại Trang chủ User
              </label>
              <label
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Công khai trên User Portal
              </label>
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
                  : editingId
                  ? "💾 Lưu & Đồng bộ User"
                  : "➕ Thêm Video & Đồng bộ User"}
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
        badge={qrTarget?.badge || "KÊNH VIDEO"}
      />
    </div>
  );
}
