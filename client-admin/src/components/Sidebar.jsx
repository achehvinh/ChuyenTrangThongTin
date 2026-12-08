import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import BrandMark from "./BrandMark";
import "./Sidebar.css";

const NAV_GROUPS = [
  {
    label: "Điều hành & AI",
    items: [
      {
        to: "/dashboard",
        title: "Tổng quan & Phân tích",
        badge: "Live",
        tone: "cyan",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="9" rx="2" />
            <rect x="14" y="3" width="7" height="5" rx="2" />
            <rect x="14" y="12" width="7" height="9" rx="2" />
            <rect x="3" y="16" width="7" height="5" rx="2" />
          </svg>
        ),
      },
      {
        to: "/admin/knowledge",
        title: "Trợ lý & Tri thức AI",
        badge: "AI",
        tone: "violet",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v4M8 4h8" />
            <rect x="4" y="6" width="16" height="12" rx="4" />
            <circle cx="9" cy="12" r="1.4" fill="currentColor" />
            <circle cx="15" cy="12" r="1.4" fill="currentColor" />
            <path d="M9 16h6M2 11v2M22 11v2" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Truyền thông & Dân sinh",
    items: [
      {
        to: "/thong-bao",
        title: "Thông báo chính thức",
        tone: "amber",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11l18-5v12L3 14v-3z" />
            <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
          </svg>
        ),
      },
      {
        to: "/bai-viet",
        title: "Bài viết tuyên truyền",
        tone: "blue",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="13" y2="17" />
          </svg>
        ),
      },
      {
        to: "/canh-bao",
        title: "Cảnh báo khẩn cấp",
        badge: "SOS",
        tone: "rose",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ),
      },
      {
        to: "/lich-hop",
        title: "Lịch họp 10 thôn",
        tone: "emerald",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="3" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
          </svg>
        ),
      },
      {
        to: "/thu-vien",
        title: "Thư viện tư liệu số",
        tone: "cyan",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Quản lý Nghiệp vụ Xã",
    items: [
      {
        to: "/quan-ly-nguoi-dung",
        title: "Hồ sơ & Thẻ BHYT",
        tone: "emerald",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        ),
      },
      {
        to: "/gop-y",
        title: "Phản ánh & Hỏi đáp",
        tone: "violet",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        ),
      },
      {
        to: "/quan-ly-atgt",
        title: "An toàn giao thông",
        tone: "amber",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="7" y="2" width="10" height="20" rx="3" />
            <circle cx="12" cy="7" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="12" cy="17" r="1.5" />
          </svg>
        ),
      },
      {
        to: "/quan-ly-quiz",
        title: "Cuộc thi Hiệp sĩ số",
        tone: "amber",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="6" />
            <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
          </svg>
        ),
      },
      {
        to: "/quan-ly-can-bo",
        title: "Cán bộ & Phân quyền",
        tone: "blue",
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        ),
      },
    ],
  },
];

export default function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "is-open" : ""}`}>
        {/* ── TOP BRANDING DOCK (SYNCED WITH CLIENT-USER VHXH) ── */}
        <div className="sidebar-brand" onClick={() => { navigate("/dashboard"); onClose?.(); }}>
          <BrandMark />
          <div className="sidebar-brand-meta">
            <span className="sidebar-brand-eyebrow">
              <i className="sidebar-live-dot" /> UBND XÃ ĐĂK PXI
            </span>
            <span className="sidebar-brand-sub">Trung tâm Điều hành Số • Phòng VH-XH</span>
          </div>
        </div>

        {/* ── NAVIGATION GROUPS ── */}
        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div className="sidebar-group" key={group.label}>
              <div className="sidebar-group-label">{group.label}</div>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => onClose?.()}
                  className={({ isActive }) =>
                    `sidebar-item sidebar-item--${item.tone} ${isActive ? "active" : ""}`
                  }
                >
                  <span className="sidebar-item-icon">{item.icon}</span>
                  <span className="sidebar-item-label">{item.title}</span>
                  {item.badge && (
                    <span className={`sidebar-item-badge sidebar-item-badge--${item.tone}`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* ── BOTTOM AI COPILOT & PORTAL SWITCHER ── */}
        <div className="sidebar-footer">
          <div className="sidebar-ai-card">
            <div className="sidebar-ai-glow" />
            <div className="sidebar-ai-top">
              <div className="sidebar-ai-orb">🤖</div>
              <div>
                <div className="sidebar-ai-title">Trợ lý AI Đăk Pxi</div>
                <div className="sidebar-ai-status">Gemini GovTech • Sẵn sàng</div>
              </div>
            </div>
            <p className="sidebar-ai-desc">
              Huấn luyện tri thức BHYT, thủ tục hành chính và tự động hỗ trợ bà con 24/7.
            </p>
            <div className="sidebar-ai-actions">
              <button
                type="button"
                className="sidebar-ai-btn"
                onClick={() => { navigate("/admin/knowledge"); onClose?.(); }}
              >
                ✨ Quản trị AI
              </button>
              <button
                type="button"
                className="sidebar-portal-btn"
                onClick={() => { navigate("/chuyen-muc"); onClose?.(); }}
                title="Cấu hình chuyên mục Cổng thông tin"
              >
                🗂️ Chuyên mục
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
