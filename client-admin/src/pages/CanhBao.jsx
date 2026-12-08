import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Subpages.css";

const ROOT_API = (
  import.meta.env.VITE_API_URL ||
  "https://chuyen-trang-thong-tin-6os5.vercel.app/api/v1"
).replace(/\/api\/v1\/?$/, "/api");

const FALLBACK_ALERTS = [
  {
    _id: "cb1",
    title: "Cảnh báo mưa lớn cục bộ và nguy cơ sạt lở ven suối Đăk Pxi",
    level: "urgent",
    category: "Thiên tai & Lũ quét",
    content: "Đề nghị bà con không qua lại ngầm tràn khi nước dâng cao, chủ động gia cố nhà cửa và theo dõi loa truyền thanh xã.",
    active: true,
    createdAt: "08/12/2026",
  },
  {
    _id: "cb2",
    title: "Cảnh giác cuộc gọi giả danh cán bộ BHXH yêu cầu cung cấp mã OTP VNeID",
    level: "high",
    category: "An ninh mạng",
    content: "Cơ quan BHXH và UBND xã tuyệt đối không yêu cầu người dân chuyển tiền hay đọc mã OTP qua điện thoại.",
    active: true,
    createdAt: "06/12/2026",
  },
  {
    _id: "cb3",
    title: "Tăng cường phòng chống đuối nước cho trẻ em khu vực sông suối, hồ chứa",
    level: "medium",
    category: "An toàn trẻ em",
    content: "Phụ huynh quản lý chặt chẽ thời gian sinh hoạt của trẻ, rào chắn ao hồ quanh khu dân cư.",
    active: true,
    createdAt: "03/12/2026",
  },
];

export default function CanhBao() {
  const [alerts, setAlerts] = useState(FALLBACK_ALERTS);
  const [form, setForm] = useState({
    title: "",
    level: "urgent",
    category: "Thiên tai & Lũ quét",
    content: "",
  });

  useEffect(() => {
    axios
      .get(`${ROOT_API}/canh-bao`)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setAlerts(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return;
    const payload = { ...form, active: true };
    try {
      const res = await axios.post(`${ROOT_API}/canh-bao`, payload);
      setAlerts((prev) => [res.data, ...prev]);
    } catch {
      setAlerts((prev) => [
        { ...payload, _id: `cb-${Date.now()}`, createdAt: new Date().toLocaleDateString("vi-VN") },
        ...prev,
      ]);
    }
    setForm({ title: "", level: "urgent", category: "Thiên tai & Lũ quét", content: "" });
  };

  const handleToggle = async (id) => {
    setAlerts((prev) => prev.map((a) => (a._id === id ? { ...a, active: !a.active } : a)));
    axios.patch(`${ROOT_API}/canh-bao/${id}/toggle`).catch(() => {});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Gỡ bỏ tin cảnh báo này khỏi hệ thống?")) return;
    setAlerts((prev) => prev.filter((a) => a._id !== id));
    axios.delete(`${ROOT_API}/canh-bao/${id}`).catch(() => {});
  };

  const getLevelBadge = (level) => {
    if (level === "urgent") return { text: "🚨 Khẩn cấp", cls: "adm-pill--rose" };
    if (level === "high") return { text: "⚠️ Mức độ cao", cls: "adm-pill--amber" };
    return { text: "🛡️ Khuyến cáo", cls: "adm-pill--blue" };
  };

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">🚨 TRUNG TÂM CẢNH BÁO SỚM • UBND XÃ ĐĂK PXI</div>
          <h1>Phát Thanh & Cảnh báo Khẩn cấp Toàn xã</h1>
          <p>
            Hiển thị trực tiếp lên băng chữ chạy khẩn cấp (Ticker) trên đầu Cổng thông tin người dân để cảnh báo thiên tai, cháy rừng, đuối nước và lừa đảo mạng.
          </p>
        </div>
      </section>

      <div className="sub-split-grid">
        <form className="adm-bento-card" onSubmit={handleCreate}>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>
            📡 Phát Tin Cảnh báo Mới
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <div className="adm-field">
              <label>Tiêu đề cảnh báo *</label>
              <input
                className="adm-control"
                placeholder="Nhập tiêu đề ngắn gọn, rõ ràng..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="adm-field">
              <label>Mức độ ưu tiên</label>
              <select
                className="adm-control"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
              >
                <option value="urgent">🚨 Khẩn cấp (Đỏ — Chạy banner đầu trang)</option>
                <option value="high">⚠️ Cảnh báo cao (Cam)</option>
                <option value="medium">🛡️ Khuyến cáo phòng ngừa (Xanh)</option>
              </select>
            </div>

            <div className="adm-field">
              <label>Nhóm chuyên đề</label>
              <select
                className="adm-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Thiên tai & Lũ quét</option>
                <option>Phòng chống cháy rừng</option>
                <option>An ninh mạng & Chống lừa đảo</option>
                <option>Phòng chống đuối nước</option>
                <option>Dịch bệnh & Y tế</option>
              </select>
            </div>

            <div className="adm-field">
              <label>Nội dung hướng dẫn ứng phó *</label>
              <textarea
                rows={4}
                className="adm-control"
                placeholder="Hướng dẫn cụ thể cho người dân các thôn..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="adm-btn adm-btn-primary">
              🚨 Phát Cảnh báo Tức thì
            </button>
          </div>
        </form>

        <div className="adm-bento-card">
          <div className="sub-toolbar">
            <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>
              Danh sách Cảnh báo ({alerts.filter((a) => a.active !== false).length} đang phát)
            </h3>
          </div>

          <div className="sub-cards-list">
            {alerts.map((item) => {
              const lv = getLevelBadge(item.level);
              return (
                <article className="sub-item-card" key={item._id}>
                  <div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <span className={`adm-pill ${lv.cls}`}>{lv.text}</span>
                      <span className="adm-pill adm-pill--violet">{item.category || "Cảnh báo chung"}</span>
                      <span className={`adm-pill ${item.active !== false ? "adm-pill--emerald" : "adm-pill--amber"}`}>
                        {item.active !== false ? "● Đang phát" : "○ Đã tạm dừng"}
                      </span>
                    </div>
                    <h4 className="sub-item-title">{item.title}</h4>
                    <p className="sub-item-desc">{item.content}</p>
                  </div>
                  <div className="sub-item-actions">
                    <button
                      type="button"
                      className="adm-btn adm-btn-outline"
                      style={{ padding: "7px 12px", fontSize: 12.2 }}
                      onClick={() => handleToggle(item._id)}
                    >
                      {item.active !== false ? "Tạm dừng" : "Phát lại"}
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger-soft"
                      style={{ padding: "7px 12px", fontSize: 12.2 }}
                      onClick={() => handleDelete(item._id)}
                    >
                      Xóa
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
