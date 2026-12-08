import React, { useState } from "react";
import "./Subpages.css";

const INITIAL_MEDIA = [
  {
    id: 1,
    title: "Khám sức khỏe & cấp phát thuốc BHYT tại Trạm Y tế xã Đăk Pxi",
    category: "Y tế & BHYT",
    type: "Album ảnh",
    date: "05/12/2026",
    emoji: "🏥",
    gradient: "linear-gradient(135deg, #0284c7, #38bdf8)",
  },
  {
    id: 2,
    title: "Lễ hội Cây Nêu truyền thống và giữ gìn bản sắc văn hóa Xơ Đăng",
    category: "Văn hóa xã",
    type: "Phóng sự ảnh",
    date: "02/12/2026",
    emoji: "🥁",
    gradient: "linear-gradient(135deg, #7c3aed, #c084fc)",
  },
  {
    id: 3,
    title: "Infographic: 4 bước tích hợp thẻ BHYT vào ứng dụng VNeID tại nhà",
    category: "Chuyển đổi số",
    type: "Infographic",
    date: "30/11/2026",
    emoji: "📱",
    gradient: "linear-gradient(135deg, #1d4ed8, #6366f1)",
  },
  {
    id: 4,
    title: "Giải bóng đá thanh niên xã Đăk Pxi mừng Xuân mới 2026",
    category: "Văn hóa xã",
    type: "Album ảnh",
    date: "27/11/2026",
    emoji: "⚽",
    gradient: "linear-gradient(135deg, #059669, #34d399)",
  },
  {
    id: 5,
    title: "Tuyên truyền kỹ năng phòng chống đuối nước & an toàn mùa mưa lũ",
    category: "An toàn cộng đồng",
    type: "Tài liệu PDF",
    date: "24/11/2026",
    emoji: "🛟",
    gradient: "linear-gradient(135deg, #d97706, #fbbf24)",
  },
  {
    id: 6,
    title: "Mô hình phát triển cây cà phê & nông nghiệp bền vững tại Đăk Pxi",
    category: "Kinh tế - Nông nghiệp",
    type: "Album ảnh",
    date: "20/11/2026",
    emoji: "🌱",
    gradient: "linear-gradient(135deg, #15803d, #4ade80)",
  },
];

export default function ThuVien() {
  const [items, setItems] = useState(INITIAL_MEDIA);
  const [filter, setFilter] = useState("Tất cả");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCat, setNewCat] = useState("Y tế & BHYT");

  const categories = ["Tất cả", "Y tế & BHYT", "Chuyển đổi số", "Văn hóa xã", "An toàn cộng đồng", "Kinh tế - Nông nghiệp"];
  const filtered = filter === "Tất cả" ? items : items.filter((i) => i.category === filter);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setItems((prev) => [
      {
        id: Date.now(),
        title: newTitle.trim(),
        category: newCat,
        type: "Tư liệu mới",
        date: new Date().toLocaleDateString("vi-VN"),
        emoji: "🖼️",
        gradient: "linear-gradient(135deg, #2563eb, #7c3aed)",
      },
      ...prev,
    ]);
    setNewTitle("");
    setShowAdd(false);
  };

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">🖼️ KHO TÀI NGUYÊN SỐ • ĐỒNG BỘ THƯ VIỆN ẢNH USER</div>
          <h1>Thư viện Hình ảnh & Tư liệu Tuyên truyền</h1>
          <p>
            Quản lý tập trung hình ảnh hoạt động địa phương, tài liệu biểu mẫu hành chính và bộ infographic hướng dẫn BHYT cho người dân.
          </p>
        </div>
        <div className="adm-module-hero-actions">
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={() => setShowAdd((v) => !v)}
          >
            ➕ Thêm tư liệu mới
          </button>
        </div>
      </section>

      {showAdd && (
        <form className="adm-bento-card" style={{ marginBottom: 22 }} onSubmit={handleAdd}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 12, alignItems: "end" }}>
            <div className="adm-field">
              <label>Tên bộ ảnh / tài liệu tuyên truyền</label>
              <input
                className="adm-control"
                placeholder="Nhập tiêu đề tư liệu..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>
            <div className="adm-field">
              <label>Chuyên mục</label>
              <select className="adm-control" value={newCat} onChange={(e) => setNewCat(e.target.value)}>
                {categories.slice(1).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="adm-btn adm-btn-primary">Lưu tư liệu</button>
          </div>
        </form>
      )}

      <div className="adm-bento-card">
        <div className="sub-toolbar">
          <div className="sub-filter-pills">
            {categories.map((cat) => (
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
          <span className="adm-pill adm-pill--blue">{filtered.length} tư liệu</span>
        </div>

        <div className="sub-gallery-grid">
          {filtered.map((item) => (
            <article className="sub-media-card" key={item.id}>
              <div className="sub-media-thumb" style={{ background: item.gradient }}>
                <span>{item.emoji}</span>
              </div>
              <div className="sub-media-body">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="adm-pill adm-pill--violet">{item.category}</span>
                  <small style={{ color: "#64748b", fontWeight: 600 }}>{item.date}</small>
                </div>
                <h4 style={{ fontSize: 14.5, fontWeight: 800, color: "#0f172a", lineHeight: 1.4 }}>
                  {item.title}
                </h4>
                <div style={{ marginTop: "auto", paddingTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{item.type}</span>
                  <button
                    type="button"
                    className="adm-btn adm-btn-danger-soft"
                    style={{ padding: "5px 10px", fontSize: 11.5 }}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                  >
                    Gỡ bỏ
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
