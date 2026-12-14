import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  getApiUrl,
  getLocalApiUrl,
  getUserPortalUrl,
  useRealtimeSync,
} from "../utils/apiConfig";
import NeonLoader from "../components/NeonLoader";
import QrShareModal from "../components/QrShareModal";
import "./Subpages.css";
import "./ChuyenMucAdmin.css";

const CARD_ACCENTS = [
  {
    main: "#3b82f6",
    soft: "rgba(59, 130, 246, 0.16)",
    grad: "linear-gradient(135deg, #2563eb, #06b6d4)",
  },
  {
    main: "#0891b2",
    soft: "rgba(8, 145, 178, 0.16)",
    grad: "linear-gradient(135deg, #0891b2, #38bdf8)",
  },
  {
    main: "#0284c7",
    soft: "rgba(2, 132, 199, 0.16)",
    grad: "linear-gradient(135deg, #0284c7, #22d3ee)",
  },
  {
    main: "#ea580c",
    soft: "rgba(234, 88, 12, 0.16)",
    grad: "linear-gradient(135deg, #ea580c, #f59e0b)",
  },
  {
    main: "#e11d48",
    soft: "rgba(225, 29, 72, 0.16)",
    grad: "linear-gradient(135deg, #e11d48, #f43f5e)",
  },
  {
    main: "#7c3aed",
    soft: "rgba(124, 58, 237, 0.16)",
    grad: "linear-gradient(135deg, #7c3aed, #3b82f6)",
  },
  {
    main: "#059669",
    soft: "rgba(5, 150, 105, 0.16)",
    grad: "linear-gradient(135deg, #059669, #10b981)",
  },
  {
    main: "#4f46e5",
    soft: "rgba(79, 70, 229, 0.16)",
    grad: "linear-gradient(135deg, #4f46e5, #06b6d4)",
  },
];

export default function ChuyenMuc() {
  const navigate = useNavigate();
  const token = localStorage.getItem("admin_token");
  const userPortalUrl = getUserPortalUrl();

  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [filter, setFilter] = useState("all"); // all | active | hidden
  const [toast, setToast] = useState({ type: "", text: "" });
  const [syncOnline, setSyncOnline] = useState(true);
  const [activeEndpoint, setActiveEndpoint] = useState(getApiUrl());

  // Modal chỉnh sửa chuyên mục đồng bộ trực tiếp sang User
  const [editing, setEditing] = useState(null);
  const [qrTarget, setQrTarget] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", desc: "", image: "", order: 1 });
  const [savingEdit, setSavingEdit] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: "", text: "" }), 4200);
  };

  const fetchTopics = useCallback(async () => {
    setLoading(true);
    const currentApi = getApiUrl();
    const localApi = getLocalApiUrl();

    const tryFetch = async (baseUrl) => {
      const res = await axios.get(`${baseUrl}/chuyen-muc/admin`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        return res.data.data;
      }
      throw new Error("Dữ liệu chuyên mục không hợp lệ");
    };

    try {
      const data = await tryFetch(currentApi);
      setTopics(data);
      setSyncOnline(true);
      setActiveEndpoint(currentApi);
    } catch (firstErr) {
      // Nếu đang dùng Cloud API ở môi trường local mà Cloud chưa có /chuyen-muc,
      // tự động thử kết nối về Backend local cổng 5000
      if (localApi && currentApi !== localApi) {
        try {
          const localData = await tryFetch(localApi);
          window.sessionStorage?.removeItem("admin_use_cloud_api");
          setTopics(localData);
          setSyncOnline(true);
          setActiveEndpoint(localApi);
          setLoading(false);
          return;
        } catch {
          // Cả 2 đều chưa sẵn sàng
        }
      }
      setSyncOnline(false);
      setActiveEndpoint(currentApi);
      showToast(
        "error",
        firstErr.response?.data?.message ||
          "Không thể tải danh sách chuyên mục từ máy chủ Backend."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  useRealtimeSync("chuyen_muc", fetchTopics);

  const handleToggleTopic = async (topic) => {
    setTogglingId(topic._id);
    try {
      const apiBase = getApiUrl();
      const res = await axios.patch(
        `${apiBase}/chuyen-muc/admin/${topic._id}/toggle`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success && res.data.data) {
        setTopics((prev) =>
          prev.map((t) => (t._id === topic._id ? res.data.data : t))
        );
        showToast("success", res.data.message);
      }
    } catch (err) {
      showToast(
        "error",
        err.response?.data?.message || "Không thể thay đổi trạng thái chuyên mục."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const openEditModal = (topic) => {
    setEditing(topic);
    setEditForm({
      title: topic.title || "",
      desc: topic.desc || "",
      image: topic.image || "",
      order: topic.order ?? 1,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const apiBase = getApiUrl();
      const res = await axios.put(
        `${apiBase}/chuyen-muc/admin/${editing._id}`,
        {
          title: editForm.title,
          desc: editForm.desc,
          image: editForm.image,
          order: Number(editForm.order) || 1,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success && res.data.data) {
        setTopics((prev) =>
          prev
            .map((t) => (t._id === editing._id ? res.data.data : t))
            .sort((a, b) => (a.order || 0) - (b.order || 0))
        );
        showToast("success", res.data.message || "Đã cập nhật & đồng bộ sang trang Người dân");
        setEditing(null);
      }
    } catch (err) {
      showToast(
        "error",
        err.response?.data?.message || "Không thể lưu thay đổi chuyên mục."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const visibleCount = topics.filter((t) => t.active).length;
  const hiddenCount = topics.length - visibleCount;

  const filteredTopics = topics.filter((t) => {
    if (filter === "active") return t.active;
    if (filter === "hidden") return !t.active;
    return true;
  });

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">
            🗂️ ĐỒNG BỘ 1:1 • CHUYÊN MỤC DÀNH CHO BÀ CON
          </div>
          <h1>Quản lý Hệ thống Chuyên mục Tuyên truyền</h1>
          <p>
            Giao diện hiển thị đồng nhất với trang{" "}
            <strong>CHUYÊN MỤC DÀNH CHO BÀ CON</strong> bên Người dân. Mọi thao tác{" "}
            <strong>Tạm ẩn / Kích hoạt / Chỉnh sửa</strong> tại đây đều lưu trực tiếp vào
            MongoDB và cập nhật tức thời sang giao diện User.
          </p>
        </div>
        <div className="adm-module-hero-actions">
          <a
            href={`${userPortalUrl}/chuyen-muc`}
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
            onClick={fetchTopics}
          >
            🔄 Đồng bộ lại
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={() => navigate("/thu-vien")}
          >
            🖼️ Thư viện tư liệu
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

      {!syncOnline && !loading && (
        <div className="acmz-offline-box">
          <div>
            <h3>⚠️ Chưa kết nối được API đồng bộ Chuyên mục</h3>
            <p>
              Địa chỉ API hiện tại (<code>{activeEndpoint}/chuyen-muc/admin</code>) chưa
              phản hồi. Để đồng bộ dữ liệu thực tế giữa Admin và User trên máy cá nhân,
              hãy chạy Backend local bằng lệnh <code>cd backend</code> rồi{" "}
              <code>npm start</code> (cổng 5000), sau đó bấm <strong>Kết nối lại</strong>.
            </p>
          </div>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={fetchTopics}
          >
            🔄 Kết nối lại ngay
          </button>
        </div>
      )}

      {/* SUMMARY & FILTER BAR */}
      <div className="acmz-toolbar">
        <div className="sub-filter-pills">
          <button
            type="button"
            className={`sub-filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Tất cả ({topics.length})
          </button>
          <button
            type="button"
            className={`sub-filter-btn ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
          >
            ● Đang hiển thị ({visibleCount})
          </button>
          <button
            type="button"
            className={`sub-filter-btn ${filter === "hidden" ? "active" : ""}`}
            onClick={() => setFilter("hidden")}
          >
            ○ Đang tạm ẩn ({hiddenCount})
          </button>
        </div>

        <div
          className={`acmz-sync-badge ${
            syncOnline ? "" : "acmz-sync-badge--offline"
          }`}
        >
          <span className="acmz-sync-dot" />
          <span>
            {syncOnline
              ? "Đang đồng bộ trực tiếp với User Portal"
              : "Mất kết nối máy chủ Backend"}
          </span>
        </div>
      </div>

      {loading ? (
        <NeonLoader text="Đang tải danh sách chuyên mục đồng bộ từ MongoDB..." />
      ) : filteredTopics.length === 0 ? (
        <div className="adm-bento-card" style={{ textAlign: "center", padding: 40 }}>
          Không có chuyên mục nào trong bộ lọc này.
        </div>
      ) : (
        <div className="acmz-grid">
          {filteredTopics.map((tp, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            const numLabel = String(tp.order || idx + 1).padStart(2, "0");

            return (
              <article
                key={tp._id}
                className={`acmz-card ${tp.active ? "" : "acmz-card--hidden"}`}
                style={{
                  "--acmz-accent": accent.main,
                  "--acmz-soft": accent.soft,
                  "--acmz-grad": accent.grad,
                }}
              >
                <span className="acmz-sheen" aria-hidden="true" />

                {/* Ảnh bìa chuyên mục giống 100% giao diện User */}
                <div className="acmz-media">
                  <img
                    src={tp.image || "/huong-dan/anh-bau-cu-2.png"}
                    alt={tp.title}
                    className="acmz-img"
                    loading="lazy"
                  />
                  <div className="acmz-vignette" aria-hidden="true" />

                  <span className="acmz-badge">
                    <span>✨ CHUYÊN MỤC</span>
                  </span>

                  <span className="acmz-num-chip">{numLabel}</span>

                  <span
                    className={`acmz-status-chip ${
                      tp.active
                        ? "acmz-status-chip--live"
                        : "acmz-status-chip--hidden"
                    }`}
                  >
                    {tp.active ? "● Đang hiển thị trên User" : "○ Đang tạm ẩn khỏi User"}
                  </span>

                  <span className="acmz-accent-bar" aria-hidden="true" />
                </div>

                {/* Nội dung + Liên kết trực tiếp User + Điều khiển Admin */}
                <div className="acmz-body">
                  <div>
                    <div className="acmz-title-row">
                      <h2 className="acmz-title">{tp.title}</h2>
                      <span className="acmz-path-pill">{tp.path}</span>
                    </div>
                    <p className="acmz-desc">{tp.desc}</p>
                  </div>

                  <div className="acmz-footer">
                    <a
                      href={`${userPortalUrl}${tp.path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="acmz-cta-link"
                    >
                      <span>Xem chi tiết trên User</span>
                      <span>→</span>
                    </a>

                    <div className="acmz-actions">
                      <button
                        type="button"
                        className="acmz-btn-edit"
                        title="Tạo mã QR & Chia sẻ 1 chạm"
                        onClick={() =>
                          setQrTarget({
                            url: `${userPortalUrl}${tp.path}`,
                            title: tp.title,
                            badge: "CHUYÊN MỤC TUYÊN TRUYỀN",
                          })
                        }
                      >
                        📱 QR
                      </button>
                      <button
                        type="button"
                        className="acmz-btn-edit"
                        onClick={() => openEditModal(tp)}
                      >
                        ✏️ Sửa
                      </button>
                      <button
                        type="button"
                        className={`acmz-btn-toggle ${
                          tp.active
                            ? "acmz-btn-toggle--hide"
                            : "acmz-btn-toggle--show"
                        }`}
                        disabled={togglingId === tp._id}
                        onClick={() => handleToggleTopic(tp)}
                      >
                        {togglingId === tp._id
                          ? "Đang đồng bộ..."
                          : tp.active
                          ? "Tạm ẩn"
                          : "Kích hoạt lại"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* MODAL CHỈNH SỬA CHUYÊN MỤC ĐỒNG BỘ USER */}
      {editing && (
        <div
          className="acmz-modal-backdrop"
          onClick={() => !savingEdit && setEditing(null)}
        >
          <form
            className="acmz-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
          >
            <h3>✏️ Chỉnh sửa Chuyên mục ({editing.path})</h3>

            <div className="acmz-field">
              <label>Tiêu đề chuyên mục</label>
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
              <label>Mô tả hiển thị trên trang Người dân</label>
              <textarea
                rows={3}
                value={editForm.desc}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, desc: e.target.value }))
                }
              />
            </div>

            <div className="acmz-field">
              <label>Đường dẫn ảnh bìa (ví dụ: /huong-dan/anh-bau-cu-2.png hoặc URL)</label>
              <input
                type="text"
                value={editForm.image}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, image: e.target.value }))
                }
              />
            </div>

            <div className="acmz-field">
              <label>Thứ tự hiển thị</label>
              <input
                type="number"
                min={1}
                value={editForm.order}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, order: e.target.value }))
                }
              />
            </div>

            <div className="acmz-modal-actions">
              <button
                type="button"
                className="acmz-btn-edit"
                disabled={savingEdit}
                onClick={() => setEditing(null)}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="acmz-btn-toggle acmz-btn-toggle--show"
                disabled={savingEdit}
              >
                {savingEdit ? "Đang lưu..." : "💾 Lưu & Đồng bộ User"}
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
        badge={qrTarget?.badge || "CHUYÊN MỤC"}
      />
    </div>
  );
}
