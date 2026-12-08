import React, { useState } from "react";
import "./Subpages.css";

const INITIAL_FEEDBACKS = [
  {
    id: 1,
    citizen: "A Blong (Thôn Đăk Wek)",
    topic: "Thẻ BHYT & VssID",
    question: "Gia đình tôi thuộc hộ đồng bào DTTS tại xã Đăk Pxi, thẻ BHYT trên ứng dụng VNeID chưa cập nhật hạn mới năm 2026 thì liên hệ ở đâu?",
    date: "08/12/2026 • 08:45",
    status: "pending",
    reply: "",
  },
  {
    id: 2,
    citizen: "Y Hương (Thôn Đăk Xế Kơ Ne)",
    topic: "Thủ tục hành chính",
    question: "Xin hỏi thủ tục đăng ký khai sinh kết hợp cấp thẻ BHYT cho trẻ dưới 6 tuổi cần chuẩn bị giấy tờ gì khi lên Bộ phận Một cửa xã?",
    date: "07/12/2026 • 15:20",
    status: "resolved",
    reply: "Chào chị Y Hương, chị chỉ cần mang Giấy chứng sinh bản gốc, CCCD của cha/mẹ (hoặc VNeID mức 2). Bộ phận Một cửa UBND xã sẽ thực hiện liên thông 3 trong 1 miễn phí cho bé.",
  },
  {
    id: 3,
    citizen: "A Sơn (Thôn Kon Anh)",
    topic: "Hạ tầng & Đời sống",
    question: "Đề nghị xã kiểm tra tuyến đèn chiếu sáng gần nhà văn hóa thôn Kon Anh để bà con đi họp thôn buổi tối thuận tiện hơn.",
    date: "06/12/2026 • 19:10",
    status: "pending",
    reply: "",
  },
];

export default function GopY() {
  const [items, setItems] = useState(INITIAL_FEEDBACKS);
  const [filter, setFilter] = useState("all");
  const [replyingId, setReplyingId] = useState(null);
  const [draftReply, setDraftReply] = useState("");

  const filtered =
    filter === "all" ? items : items.filter((i) => i.status === filter);

  const submitReply = (id) => {
    if (!draftReply.trim()) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: "resolved", reply: draftReply.trim() }
          : item
      )
    );
    setReplyingId(null);
    setDraftReply("");
  };

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">💬 KÊNH TƯƠNG TÁC CÔNG DÂN • PHÒNG VH-XH</div>
          <h1>Tiếp nhận Phản ánh & Giải đáp Nhân dân</h1>
          <p>
            Lắng nghe và phản hồi trực tiếp các thắc mắc về Bảo hiểm Y tế, thủ tục hành chính và đời sống dân sinh từ bà con 10 thôn.
          </p>
        </div>
      </section>

      <div className="sub-stats-strip">
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#eff6ff" }}>💬</div>
          <div>
            <strong>{items.length}</strong>
            <span>Tổng ý kiến tiếp nhận</span>
          </div>
        </div>
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#fffbeb" }}>⏳</div>
          <div>
            <strong>{items.filter((i) => i.status === "pending").length}</strong>
            <span>Đang chờ phản hồi</span>
          </div>
        </div>
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#ecfdf5" }}>✅</div>
          <div>
            <strong>{items.filter((i) => i.status === "resolved").length}</strong>
            <span>Đã giải đáp công khai</span>
          </div>
        </div>
        <div className="sub-stat-box">
          <div className="sub-stat-orb" style={{ background: "#f5f3ff" }}>⚡</div>
          <div>
            <strong>&lt; 24h</strong>
            <span>Thời gian xử lý trung bình</span>
          </div>
        </div>
      </div>

      <div className="adm-bento-card">
        <div className="sub-toolbar">
          <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>Hộp thư Dân nguyện Xã Đăk Pxi</h3>
          <div className="sub-filter-pills">
            {[
              { id: "all", label: "Tất cả" },
              { id: "pending", label: "Chờ trả lời" },
              { id: "resolved", label: "Đã giải đáp" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`sub-filter-btn ${filter === f.id ? "active" : ""}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sub-cards-list">
          {filtered.map((item) => (
            <article className="sub-item-card" key={item.id} style={{ flexDirection: "column" }}>
              <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span className="adm-pill adm-pill--blue">👤 {item.citizen}</span>
                  <span className="adm-pill adm-pill--violet">{item.topic}</span>
                  <span className={`adm-pill ${item.status === "resolved" ? "adm-pill--emerald" : "adm-pill--amber"}`}>
                    {item.status === "resolved" ? "✓ Đã phản hồi" : "● Chờ xử lý"}
                  </span>
                </div>
                <small style={{ color: "#64748b", fontWeight: 600 }}>{item.date}</small>
              </div>

              <p style={{ fontSize: 14.2, fontWeight: 600, color: "#0f172a", margin: "4px 0" }}>
                “{item.question}”
              </p>

              {item.reply && (
                <div
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    fontSize: 13.2,
                    color: "#14532d",
                  }}
                >
                  <strong>🏛️ Phản hồi của Phòng Văn hóa - Xã hội:</strong>
                  <p style={{ marginTop: 4 }}>{item.reply}</p>
                </div>
              )}

              {replyingId === item.id ? (
                <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
                  <textarea
                    rows={3}
                    className="adm-control"
                    placeholder="Nhập nội dung giải đáp chính thức cho người dân..."
                    value={draftReply}
                    onChange={(e) => setDraftReply(e.target.value)}
                  />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="adm-btn adm-btn-primary"
                      onClick={() => submitReply(item.id)}
                    >
                      📨 Gửi phản hồi công khai
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn-outline"
                      onClick={() => setReplyingId(null)}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <button
                    type="button"
                    className="adm-btn adm-btn-outline"
                    style={{ padding: "7px 14px", fontSize: 12.5 }}
                    onClick={() => {
                      setReplyingId(item.id);
                      setDraftReply(item.reply || "");
                    }}
                  >
                    {item.reply ? "✏️ Cập nhật phản hồi" : "💬 Soạn câu trả lời"}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
