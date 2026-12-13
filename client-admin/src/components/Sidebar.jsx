import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import BrandMark from "./BrandMark";
import "./Sidebar.css";

const CONTENT_ITEMS = [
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
  {
    to: "/chuyen-muc",
    title: "Chuyên mục",
    tone: "violet",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    to: "/quan-ly-quiz",
    title: "Cuộc thi Hiệp sĩ số",
    tone: "emerald",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    ),
  },
  {
    to: "/quan-ly-khao-sat",
    title: "Quản lý khảo sát",
    tone: "blue",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    to: "/quan-ly-tthc",
    title: "Danh mục TTHC (417)",
    tone: "cyan",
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
    to: "/quan-ly-video",
    title: "Quản lý Video",
    tone: "violet",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="3.5" fill="currentColor" fillOpacity="0.18" />
        <polygon points="10 9 15.5 12 10 15 10 9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export default function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [contentOpen, setContentOpen] = useState(false);

  const isAnyContentActive = CONTENT_ITEMS.some((item) => location.pathname === item.to);

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? "is-open" : ""}`}>
        {/* ── TOP BRANDING DOCK ── */}
        <div
          className="sidebar-brand"
          onClick={() => {
            navigate("/dashboard");
            onClose?.();
          }}
        >
          <BrandMark />
          <div className="sidebar-brand-meta">
            <span className="sidebar-brand-eyebrow">
              <i className="sidebar-live-dot" /> HỆ THỐNG QUẢN TRỊ
            </span>
            <span className="sidebar-brand-sub">Trung tâm Điều hành Số • VHXH</span>
          </div>
        </div>

        {/* ── NAVIGATION GROUPS ── */}
        <nav className="sidebar-nav">
          {/* NHÓM 1: ĐIỀU HÀNH & AI */}
          <div className="sidebar-group">
            <div className="sidebar-group-label">Điều hành & AI</div>

            <NavLink
              to="/dashboard"
              onClick={() => onClose?.()}
              className={({ isActive }) => `sidebar-item sidebar-item--cyan ${isActive ? "active" : ""}`}
            >
              <span className="sidebar-item-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="9" rx="2" />
                  <rect x="14" y="3" width="7" height="5" rx="2" />
                  <rect x="14" y="12" width="7" height="9" rx="2" />
                  <rect x="3" y="16" width="7" height="5" rx="2" />
                </svg>
              </span>
              <span className="sidebar-item-label">Tổng quan & Phân tích</span>
              <span className="sidebar-item-badge sidebar-item-badge--cyan">Live</span>
            </NavLink>

            <NavLink
              to="/admin/knowledge"
              onClick={() => onClose?.()}
              className={({ isActive }) => `sidebar-item sidebar-item--violet ${isActive ? "active" : ""}`}
            >
              <span className="sidebar-item-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v4M8 4h8" />
                  <rect x="4" y="6" width="16" height="12" rx="4" />
                  <circle cx="9" cy="12" r="1.4" fill="currentColor" />
                  <circle cx="15" cy="12" r="1.4" fill="currentColor" />
                  <path d="M9 16h6M2 11v2M22 11v2" />
                </svg>
              </span>
              <span className="sidebar-item-label">Trợ lý & Tri thức AI</span>
              <span className="sidebar-item-badge sidebar-item-badge--violet">AI</span>
            </NavLink>
          </div>

          {/* NHÓM 2: QUẢN LÝ NỘI DUNG (COLLAPSIBLE ACCORDION WITH ANIMATED ARROW) */}
          <div className="sidebar-group">
            <div className="sidebar-group-label">Nội dung & Chuyên đề</div>

            <button
              type="button"
              className={`sidebar-accordion-trigger ${contentOpen ? "is-open" : ""} ${
                isAnyContentActive ? "has-active" : ""
              }`}
              onClick={() => setContentOpen((prev) => !prev)}
              aria-expanded={contentOpen}
            >
              <span className="sidebar-accordion-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </span>
              <span className="sidebar-item-label">Quản lý nội dung</span>
              <span className="sidebar-accordion-count">{CONTENT_ITEMS.length}</span>
              <span className="sidebar-accordion-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </button>

            <div className={`sidebar-submenu-wrap ${contentOpen ? "is-open" : ""}`}>
              <div className="sidebar-submenu-inner">
                <div className="sidebar-submenu-list">
                  {CONTENT_ITEMS.map((item, idx) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => onClose?.()}
                      style={{ "--sb-delay": `${idx * 45}ms` }}
                      className={({ isActive }) =>
                        `sidebar-item sidebar-subitem sidebar-item--${item.tone} ${isActive ? "active" : ""}`
                      }
                    >
                      <span className="sidebar-item-icon">{item.icon}</span>
                      <span className="sidebar-item-label">{item.title}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* NHÓM 3: HỆ THỐNG & BẢO MẬT */}
          <div className="sidebar-group">
            <div className="sidebar-group-label">Hệ thống & Bảo mật</div>

            <NavLink
              to="/tai-khoan-quan-tri"
              onClick={() => onClose?.()}
              className={({ isActive }) => `sidebar-item sidebar-item--holo ${isActive ? "active" : ""}`}
            >
              <span className="sidebar-item-icon">
                <svg viewBox="0 0 36 40" className="sidebar-holo-svg" fill="none">
                  <rect x="2" y="2" width="32" height="36" rx="8" stroke="#22e6ff" strokeWidth="2" className="sb-holo-frame" />
                  <circle cx="6.5" cy="6.5" r="1.4" fill="#7df9ff" />
                  <circle cx="29.5" cy="6.5" r="1.4" fill="#7df9ff" />
                  <circle cx="6.5" cy="33.5" r="1.4" fill="#7df9ff" />
                  <circle cx="29.5" cy="33.5" r="1.4" fill="#7df9ff" />
                  <circle cx="18" cy="14.5" r="5" stroke="#67f8ff" strokeWidth="2" />
                  <path d="M9.5 29.5C9.5 24.4 13.3 21.5 18 21.5C22.7 21.5 26.5 24.4 26.5 29.5H9.5Z" stroke="#67f8ff" strokeWidth="2" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="sidebar-item-label">Tài khoản quản trị</span>
              <span className="sidebar-item-badge sidebar-item-badge--holo">Holo</span>
            </NavLink>
          </div>
        </nav>
      </aside>
    </>
  );
}
