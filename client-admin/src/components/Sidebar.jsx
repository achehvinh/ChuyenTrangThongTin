import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import './Sidebar.css';

const CONTENT_ITEMS = [
  {
    to: '/thu-vien',
    title: 'Thư viện tư liệu số',
    tone: 'cyan',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    ),
  },
  {
    to: '/chuyen-muc',
    title: 'Chuyên mục',
    tone: 'violet',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    to: '/quan-ly-quiz',
    title: 'Cuộc thi Hiệp sĩ số',
    tone: 'emerald',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    ),
  },
  {
    to: '/quan-ly-khao-sat',
    title: 'Quản lý khảo sát',
    tone: 'blue',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    to: '/quan-ly-tthc',
    title: 'Danh mục TTHC (417)',
    tone: 'cyan',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    ),
  },
  {
    to: '/quan-ly-video',
    title: 'Quản lý Video',
    tone: 'violet',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="4" width="20" height="16" rx="3.5" fill="currentColor" fillOpacity="0.18" />
        <polygon points="10 9 15.5 12 10 15 10 9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export default function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();
  const fullName =
    localStorage.getItem('admin_fullname') ||
    localStorage.getItem('admin_username') ||
    'Quản trị viên';

  const handleLogout = () => {
    if (!window.confirm('Bạn có chắc muốn đăng xuất khỏi hệ thống quản trị?')) return;
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_role');
    localStorage.removeItem('admin_username');
    localStorage.removeItem('admin_fullname');
    onClose?.();
    navigate('/dang-nhap', { replace: true });
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`}>
        {/* ── TOP BRANDING DOCK (QUỐC HUY VIỆT NAM ĐỒNG BỘ USER) ── */}
        <div
          className="sidebar-brand sidebar-brand--official"
          onClick={() => {
            navigate('/dashboard');
            onClose?.();
          }}
        >
          <img src="/logo-dakpxi.svg" alt="Logo Trang Tuyên truyền & Hỗ trợ Xã Đăk Pxi" className="sidebar-quoc-huy" />
          <div className="sidebar-brand-meta">
            <span className="sidebar-brand-eyebrow">QUẢN TRỊ HỆ THỐNG</span>
            <span className="sidebar-brand-sub">Tuyên truyền &amp; Hỗ trợ Đăk Pxi</span>
          </div>
        </div>

        {/* ── NAVIGATION GROUPS (MỞ SẴN ĐẦY ĐỦ, KHÔNG ẨN, KHÔNG NHÃN TIẾNG ANH) ── */}
        <nav className="sidebar-nav">
          {/* NHÓM 1: ĐIỀU HÀNH & AI */}
          <div className="sidebar-group">
            <div className="sidebar-group-label">Điều hành & AI</div>

            <NavLink
              to="/dashboard"
              onClick={() => onClose?.()}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-item-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="7" height="9" rx="2" />
                  <rect x="14" y="3" width="7" height="5" rx="2" />
                  <rect x="14" y="12" width="7" height="9" rx="2" />
                  <rect x="3" y="16" width="7" height="5" rx="2" />
                </svg>
              </span>
              <span className="sidebar-item-label">Tổng quan & Phân tích</span>
            </NavLink>

            <NavLink
              to="/admin/knowledge"
              onClick={() => onClose?.()}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-item-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2v4M8 4h8" />
                  <rect x="4" y="6" width="16" height="12" rx="4" />
                  <circle cx="9" cy="12" r="1.4" fill="currentColor" />
                  <circle cx="15" cy="12" r="1.4" fill="currentColor" />
                  <path d="M9 16h6M2 11v2M22 11v2" />
                </svg>
              </span>
              <span className="sidebar-item-label">Trợ lý & Tri thức AI</span>
            </NavLink>
          </div>

          {/* NHÓM 2: QUẢN LÝ NỘI DUNG (HIỂN THỊ SẴN CẢ 6 MỤC) */}
          <div className="sidebar-group">
            <div className="sidebar-group-label">Quản lý nội dung</div>
            {CONTENT_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => onClose?.()}
                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
              >
                <span className="sidebar-item-icon">{item.icon}</span>
                <span className="sidebar-item-label">{item.title}</span>
              </NavLink>
            ))}
          </div>

          {/* NHÓM 3: HỆ THỐNG & BẢO MẬT */}
          <div className="sidebar-group">
            <div className="sidebar-group-label">Hệ thống & Bảo mật</div>

            <NavLink
              to="/tai-khoan-quan-tri"
              onClick={() => onClose?.()}
              className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            >
              <span className="sidebar-item-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <span className="sidebar-item-label">Tài khoản quản trị</span>
            </NavLink>
          </div>
        </nav>

        {/* ── CHÂN SIDEBAR: TÊN CÁN BỘ + NÚT ĐĂNG XUẤT 1 CHẠM ── */}
        <div className="sidebar-footer">
          <div className="sidebar-user-chip">
            <span className="sidebar-user-avatar" aria-hidden="true">
              {fullName.charAt(0).toUpperCase()}
            </span>
            <div className="sidebar-user-info">
              <strong>{fullName}</strong>
              <span>Cán bộ quản trị</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>
    </>
  );
}
