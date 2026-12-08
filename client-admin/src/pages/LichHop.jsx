import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Subpages.css";

const ROOT_API = (
  import.meta.env.VITE_API_URL ||
  "https://chuyen-trang-thong-tin-6os5.vercel.app/api/v1"
).replace(/\/api\/v1\/?$/, "/api");

const THON_LIST = [
  "Toàn xã Đăk Pxi",
  "Thôn Đăk Wek",
  "Thôn Đăk Xế Kơ Ne",
  "Thôn Kon Anh",
  "Thôn Đăk Hring",
  "Thôn Đăk Pxi 1",
  "Thôn Đăk Pok",
];

const FALLBACK_MEETINGS = [
  {
    _id: "m1",
    title: "Họp dân phổ biến chính sách hỗ trợ BHYT hộ đồng bào DTTS",
    thon: "Thôn Đăk Xế Kơ Ne",
    location: "Nhà rông văn hóa thôn Đăk Xế Kơ Ne",
    date: "2026-12-12",
    time: "08:00",
    meetingCode: "VHXH-20481",
    note: "Mời đại diện các hộ gia đình mang theo CCCD để đối chiếu thông tin VNeID.",
  },
  {
    _id: "m2",
    title: "Sinh hoạt chuyên đề phòng chống cháy rừng & bảo vệ nguồn nước",
    thon: "Thôn Đăk Wek",
    location: "Nhà văn hóa thôn Đăk Wek",
    date: "2026-12-14",
    time: "14:00",
    meetingCode: "VHXH-31892",
    note: "Phối hợp Kiểm lâm địa bàn và Ban nhân dân thôn.",
  },
  {
    _id: "m3",
    title: "Giao ban Tổ Công nghệ số cộng đồng 10 thôn",
    thon: "Toàn xã Đăk Pxi",
    location: "Hội trường UBND xã Đăk Pxi",
    date: "2026-12-18",
    time: "08:30",
    meetingCode: "VHXH-88510",
    note: "Đánh giá kết quả hướng dẫn bà con tra cứu thủ tục số và Trợ lý AI.",
  },
];

export default function LichHop() {
  const [meetings, setMeetings] = useState(FALLBACK_MEETINGS);
  const [filterThon, setFilterThon] = useState("ALL");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    thon: "Thôn Đăk Wek",
    location: "",
    date: "",
    time: "08:00",
    note: "",
  });

  const token = localStorage.getItem("admin_token");

  useEffect(() => {
    axios
      .get(`${ROOT_API}/lich-hop`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setMeetings(res.data);
        }
      })
      .catch(() => {});
  }, [token]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.date) return;
    setSaving(true);
    try {
      const res = await axios.post(`${ROOT_API}/lich-hop`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMeetings((prev) => [res.data, ...prev]);
    } catch {
      const localItem = {
        ...form,
        _id: `local-${Date.now()}`,
        meetingCode: `VHXH-${Math.floor(10000 + Math.random() * 90000)}`,
      };
      setMeetings((prev) => [localItem, ...prev]);
    } finally {
      setForm({ title: "", thon: "Thôn Đăk Wek", location: "", date: "", time: "08:00", note: "" });
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xác nhận hủy lịch họp này?")) return;
    setMeetings((prev) => prev.filter((m) => m._id !== id));
    axios
      .delete(`${ROOT_API}/lich-hop/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .catch(() => {});
  };

  const displayed =
    filterThon === "ALL"
      ? meetings
      : meetings.filter((m) => (m.thon || "").includes(filterThon));

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">📅 ĐIỀU HÀNH DÂN CHỦ CƠ SỞ • 10 THÔN</div>
          <h1>Điều phối Lịch họp Thôn & Cộng đồng</h1>
          <p>
            Ban hành giấy mời họp thôn, sinh hoạt chuyên đề BHYT và tự động đồng bộ lịch họp lên Cổng thông tin người dân xã Đăk Pxi.
          </p>
        </div>
      </section>

      <div className="sub-stats-strip">
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#eff6ff" }}>📅</div>
          <div>
            <strong>{meetings.length}</strong>
            <span>Tổng lịch họp đã ban hành</span>
          </div>
        </div>
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#ecfdf5" }}>🏘️</div>
          <div>
            <strong>10/10</strong>
            <span>Thôn kết nối thông tin số</span>
          </div>
        </div>
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#f5f3ff" }}>📩</div>
          <div>
            <strong>Tự động</strong>
            <span>Phát thông báo giấy mời</span>
          </div>
        </div>
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#fffbeb" }}>🟢</div>
          <div>
            <strong>Trực tuyến</strong>
            <span>Hiển thị trên User Portal</span>
          </div>
        </div>
      </div>

      <div className="sub-split-grid">
        {/* CREATE FORM */}
        <form className="adm-bento-card" onSubmit={handleCreate}>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16 }}>
            ➕ Lập Lịch họp Mới
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <div className="adm-field">
              <label>Chủ đề cuộc họp *</label>
              <input
                className="adm-control"
                placeholder="VD: Họp dân tuyên truyền BHYT..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="adm-field">
              <label>Địa bàn thôn</label>
              <select
                className="adm-control"
                value={form.thon}
                onChange={(e) => setForm({ ...form, thon: e.target.value })}
              >
                {THON_LIST.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 10 }}>
              <div className="adm-field">
                <label>Ngày tổ chức *</label>
                <input
                  type="date"
                  className="adm-control"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>
              <div className="adm-field">
                <label>Giờ bắt đầu</label>
                <input
                  type="time"
                  className="adm-control"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Địa điểm tổ chức</label>
              <input
                className="adm-control"
                placeholder="VD: Nhà rông văn hóa thôn..."
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label>Nội dung / Lưu ý cho bà con</label>
              <textarea
                rows={3}
                className="adm-control"
                placeholder="Ghi chú chuẩn bị giấy tờ, thành phần tham dự..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>

            <button type="submit" className="adm-btn adm-btn-primary" disabled={saving}>
              {saving ? "Đang ban hành..." : "📨 Ban hành & Đồng bộ Lịch họp"}
            </button>
          </div>
        </form>

        {/* LIST */}
        <div className="adm-bento-card">
          <div className="sub-toolbar">
            <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>Danh sách Lịch họp Địa bàn</h3>
            <div className="sub-filter-pills">
              {["ALL", "Đăk Wek", "Đăk Xế", "Kon Anh", "Toàn xã"].map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`sub-filter-btn ${filterThon === key ? "active" : ""}`}
                  onClick={() => setFilterThon(key)}
                >
                  {key === "ALL" ? "Tất cả" : key}
                </button>
              ))}
            </div>
          </div>

          <div className="sub-cards-list">
            {displayed.map((m) => (
              <article className="sub-item-card" key={m._id}>
                <div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span className="adm-pill adm-pill--blue">🏘️ {m.thon || "Toàn xã"}</span>
                    {m.meetingCode && (
                      <span className="adm-pill adm-pill--violet">Mã: {m.meetingCode}</span>
                    )}
                  </div>
                  <h4 className="sub-item-title">{m.title}</h4>
                  {m.note && <p className="sub-item-desc">{m.note}</p>}
                  <div className="sub-item-meta">
                    <span>🕒 {m.time || "08:00"} — {m.date}</span>
                    <span>📍 {m.location || "Nhà văn hóa thôn"}</span>
                  </div>
                </div>
                <div className="sub-item-actions">
                  <button
                    type="button"
                    className="adm-btn adm-btn-danger-soft"
                    style={{ padding: "7px 12px", fontSize: 12.2 }}
                    onClick={() => handleDelete(m._id)}
                  >
                    Hủy lịch
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
