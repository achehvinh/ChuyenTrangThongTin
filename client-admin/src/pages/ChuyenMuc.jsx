import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Subpages.css";

const INITIAL_TOPICS = [
  { id: "bhyt", icon: "🛡️", name: "Hướng dẫn BHYT & VssID", slug: "/huong-dan-bhxh", posts: 14, active: true, desc: "Tra cứu hạn thẻ, quyền lợi khám chữa bệnh và mức hỗ trợ BHYT hộ gia đình." },
  { id: "vneid", icon: "📲", name: "Định danh số VNeID & Chuyển đổi số", slug: "/huong-dan-vneid", posts: 9, active: true, desc: "Hướng dẫn kích hoạt VNeID mức độ 2 và tích hợp giấy tờ cá nhân." },
  { id: "tthc", icon: "📑", name: "Thủ tục hành chính cấp xã", slug: "/thu-tuc-hanh-chinh", posts: 417, active: true, desc: "Danh mục thủ tục hành chính số hóa phục vụ người dân xã Đăk Pxi." },
  { id: "duoinuoc", icon: "🛟", name: "Phòng chống đuối nước trẻ em", slug: "/phong-chong-duoi-nuoc", posts: 6, active: true, desc: "Cẩm nang an toàn mùa mưa và kỹ năng cứu hộ cho học sinh, phụ huynh." },
  { id: "thientai", icon: "⛈️", name: "Phòng chống thiên tai & Lũ quét", slug: "/phong-chong-thien-tai", posts: 8, active: true, desc: "Bản đồ điểm nguy cơ sạt lở và đường dây nóng ứng cứu khẩn cấp." },
  { id: "chayrung", icon: "🌲", name: "Bảo vệ rừng & Phòng cháy", slug: "/phong-chong-chay-rung", posts: 5, active: true, desc: "Quy định phát dọn thực bì an toàn và cảnh báo cấp dự báo cháy rừng." },
  { id: "atgt", icon: "🚦", name: "An toàn giao thông nông thôn", slug: "/an-toan-giao-thong", posts: 11, active: true, desc: "Tuyên truyền đội mũ bảo hiểm, không sử dụng rượu bia khi lái xe." },
  { id: "luadao", icon: "🔐", name: "Phòng chống lừa đảo không gian mạng", slug: "/phong-chong-lua-dao", posts: 7, active: true, desc: "Nhận diện tin nhắn, cuộc gọi giả mạo cơ quan chức năng và bảo vệ tài khoản." },
];

export default function ChuyenMuc() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState(INITIAL_TOPICS);

  const toggleTopic = (id) => {
    setTopics((prev) => prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t)));
  };

  return (
    <div className="adm-module-page">
      <section className="adm-module-hero">
        <div className="adm-module-hero-copy">
          <div className="adm-module-hero-tag">🗂️ CẤU TRÚC ĐỒNG BỘ USER PORTAL</div>
          <h1>Quản lý Hệ thống Chuyên mục Tuyên truyền</h1>
          <p>
            Điều khiển các chuyên trang chủ đề đang hiển thị trên Cổng thông tin Người dân (`client-user`), đảm bảo đồng bộ cấu trúc 100%.
          </p>
        </div>
        <div className="adm-module-hero-actions">
          <button
            type="button"
            className="adm-btn adm-btn-glass"
            onClick={() => navigate("/bai-viet")}
          >
            ✍️ Quản lý bài viết chuyên mục
          </button>
        </div>
      </section>

      <div className="sub-topic-grid">
        {topics.map((tp) => (
          <article className="adm-bento-card" key={tp.id} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(37,99,235,0.12), rgba(124,58,237,0.16))",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 22,
                }}
              >
                {tp.icon}
              </div>
              <span className={`adm-pill ${tp.active ? "adm-pill--emerald" : "adm-pill--amber"}`}>
                {tp.active ? "● Hiển thị trên User" : "○ Đang ẩn"}
              </span>
            </div>

            <div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>{tp.name}</h3>
              <code style={{ fontSize: 11.8, color: "#4f46e5", fontWeight: 700 }}>{tp.slug}</code>
            </div>

            <p style={{ fontSize: 13.2, color: "#475569", lineHeight: 1.5, flex: 1 }}>
              {tp.desc}
            </p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid #eef2f7" }}>
              <span style={{ fontSize: 12.2, fontWeight: 700, color: "#64748b" }}>
                📚 {tp.posts} nội dung
              </span>
              <button
                type="button"
                className="adm-btn adm-btn-outline"
                style={{ padding: "6px 12px", fontSize: 12 }}
                onClick={() => toggleTopic(tp.id)}
              >
                {tp.active ? "Tạm ẩn" : "Kích hoạt"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
