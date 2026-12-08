import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Header.css';

const PAGE_METADATA = {
  '/dashboard': {
    icon: '📊',
    title: 'TỔNG QUAN QUẢN TRỊ',
  },
  '/admin/knowledge': {
    icon: '🤖',
    title: 'TRỢ LÝ & TRI THỨC AI',
  },
  '/thong-bao': {
    icon: '📢',
    title: 'QUẢN LÝ THÔNG BÁO',
  },
  '/bai-viet': {
    icon: '✍️',
    title: 'BÀI VIẾT TUYÊN TRUYỀN',
  },
  '/canh-bao': {
    icon: '🚨',
    title: 'CẢNH BÁO KHẨN CẤP',
  },
  '/lich-hop': {
    icon: '📅',
    title: 'LỊCH HỌP 10 THÔN',
  },
  '/chuyen-muc': {
    icon: '🗂️',
    title: 'QUẢN LÝ CHUYÊN MỤC',
  },
  '/thu-vien': {
    icon: '🖼️',
    title: 'THƯ VIỆN TƯ LIỆU SỐ',
  },
  '/gop-y': {
    icon: '💬',
    title: 'PHẢN ÁNH & HỎI ĐÁP',
  },
  '/quan-ly-can-bo': {
    icon: '🔑',
    title: 'CÁN BỘ & PHÂN QUYỀN',
  },
  '/quan-ly-nguoi-dung': {
    icon: '🛡️',
    title: 'HỒ SƠ & THẺ BHYT',
  },
  '/quan-ly-atgt': {
    icon: '🚦',
    title: 'AN TOÀN GIAO THÔNG',
  },
  '/quan-ly-quiz': {
    icon: '🏅',
    title: 'CUỘC THI HIỆP SĨ SỐ',
  },
};

const QUICK_MODULES = [
  { label: 'Tổng quan & Biểu đồ phân tích', path: '/dashboard', tag: 'Dashboard' },
  { label: 'Trợ lý AI & Kho tri thức số', path: '/admin/knowledge', tag: 'AI' },
  { label: 'Đăng thông báo UBND xã', path: '/thong-bao', tag: 'Thông báo' },
  { label: 'Biên tập bài viết tuyên truyền', path: '/bai-viet', tag: 'Bài viết' },
  { label: 'Phát cảnh báo khẩn cấp 10 thôn', path: '/canh-bao', tag: 'Khẩn cấp' },
  { label: 'Quản lý lịch họp thôn', path: '/lich-hop', tag: 'Lịch họp' },
  { label: 'Hồ sơ công dân & Thẻ BHYT', path: '/quan-ly-nguoi-dung', tag: 'BHYT' },
  { label: 'Phản ánh & Hỏi đáp người dân', path: '/gop-y', tag: 'Dân nguyện' },
  { label: 'Thư viện hình ảnh & tài liệu', path: '/thu-vien', tag: 'Tư liệu' },
  { label: 'Quản lý An toàn giao thông', path: '/quan-ly-atgt', tag: 'ATGT' },
  { label: 'Kết quả cuộc thi Hiệp sĩ', path: '/quan-ly-quiz', tag: 'Cuộc thi' },
  { label: 'Đội ngũ cán bộ & phân quyền', path: '/quan-ly-can-bo', tag: 'Hệ thống' },
];

export default function Header({ onToggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDrop, setShowSearchDrop] = useState(false);
  const [showNotifDrop, setShowNotifDrop] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const searchRef = useRef(null);
  const userRef = useRef(null);
  const notifRef = useRef(null);

  const [adminUser, setAdminUser] = useState(() => ({
    fullName: localStorage.getItem('admin_fullname') || 'Quản trị viên Hệ thống',
    username: localStorage.getItem('admin_username') || 'Vhxh',
    roleTitle:
      localStorage.getItem('admin_role') === 'truongphong'
        ? 'Trưởng phòng VH-XH'
        : 'Quản trị hệ thống',
    phone: '0339.310.915',
    email: 'vhxh.dakpxi@quangngai.gov.vn',
  }));

  const [passForm, setPassForm] = useState({
    oldPass: '',
    newPass: '',
    confirmPass: '',
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearchDrop(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifDrop(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pageMeta = PAGE_METADATA[location.pathname] || {
    icon: '🏛️',
    title: 'TỔNG QUAN QUẢN TRỊ',
  };

  const filteredModules = QUICK_MODULES.filter(
    (m) =>
      m.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.tag.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const initials = (adminUser.fullName || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_role');
    localStorage.removeItem('admin_username');
    localStorage.removeItem('admin_fullname');
    navigate('/dang-nhap');
  };

  return (
    <header className="admin-header-bar">
      {/* LEFT: MOBILE MENU + BREADCRUMB + PAGE TITLE */}
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-burger-btn"
          onClick={onToggleSidebar}
          aria-label="Mở menu điều hướng"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        {/* MULTI-COLOR RUNNING ELECTRIC LIGHT TITLE CAPSULE */}
        <div className="admin-electric-frame">
          <div className="admin-electric-inner">
            <span className="admin-electric-sheen" aria-hidden="true" />
            <span className="admin-cyber-emblem" aria-hidden="true">
              <span className="admin-cyber-ring" />
              <svg viewBox="0 0 84 48" className="admin-cyber-svg" fill="none">
                <defs>
                  <linearGradient id="cyBar1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f2fe" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                  <linearGradient id="cyBar2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f472b6" />
                    <stop offset="100%" stopColor="#9333ea" />
                  </linearGradient>
                  <linearGradient id="cyBar3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="cyBar4" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fde047" />
                    <stop offset="100%" stopColor="#f97316" />
                  </linearGradient>
                  <linearGradient id="cyWave" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00f2fe" />
                    <stop offset="35%" stopColor="#c084fc" />
                    <stop offset="70%" stopColor="#f472b6" />
                    <stop offset="100%" stopColor="#fde047" />
                  </linearGradient>
                  <filter id="cyGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="1.6" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Cyber HUD subtle grid */}
                <line x1="6" y1="39" x2="78" y2="39" stroke="rgba(125,211,252,0.28)" strokeWidth="1" />
                <line x1="6" y1="26" x2="78" y2="26" stroke="rgba(125,211,252,0.12)" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="6" y1="14" x2="78" y2="14" stroke="rgba(125,211,252,0.12)" strokeWidth="1" strokeDasharray="3 3" />

                {/* 4 Live Animated Neon Equalizer / Analytics Bars */}
                <rect x="12" y="18" width="11" height="21" rx="3.5" fill="url(#cyBar1)" className="cy-bar cy-bar--1" filter="url(#cyGlow)" />
                <rect x="28" y="11" width="11" height="28" rx="3.5" fill="url(#cyBar2)" className="cy-bar cy-bar--2" filter="url(#cyGlow)" />
                <rect x="44" y="15" width="11" height="24" rx="3.5" fill="url(#cyBar3)" className="cy-bar cy-bar--3" filter="url(#cyGlow)" />
                <rect x="60" y="8" width="11" height="31" rx="3.5" fill="url(#cyBar4)" className="cy-bar cy-bar--4" filter="url(#cyGlow)" />

                {/* Live Electric Pulse Wave shooting across the bars */}
                <path
                  d="M6 28 L18 19 L33 13 L49 18 L66 9 L78 14"
                  stroke="url(#cyWave)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="cy-electric-wave"
                  filter="url(#cyGlow)"
                />

                {/* Blinking Energy Nodes */}
                <circle cx="18" cy="19" r="2.6" fill="#00f2fe" className="cy-node cy-node--1" />
                <circle cx="33" cy="13" r="2.6" fill="#f472b6" className="cy-node cy-node--2" />
                <circle cx="49" cy="18" r="2.6" fill="#34d399" className="cy-node cy-node--3" />
                <circle cx="66" cy="9" r="3" fill="#fde047" className="cy-node cy-node--4" />
              </svg>
            </span>
            <h2 className="admin-electric-title">{pageMeta.title}</h2>
            <span className="admin-led-cluster" aria-hidden="true">
              <i className="admin-led admin-led--1" />
              <i className="admin-led admin-led--2" />
              <i className="admin-led admin-led--3" />
            </span>
          </div>
        </div>
      </div>

      {/* RUNNING MULTI-COLOR ELECTRIC RAIL UNDER HEADER */}
      <div className="admin-header-electric-rail" aria-hidden="true" />

      {/* RIGHT: QUICK COMMAND SEARCH + SYNC STATUS + NOTIFICATIONS + PROFILE */}
      <div className="admin-header-controls">
        {/* QUICK SEARCH */}
        <div className="admin-cmd-search" ref={searchRef}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Tìm nhanh nghiệp vụ..."
            value={searchQuery}
            onFocus={() => setShowSearchDrop(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDrop(true);
            }}
          />
          {showSearchDrop && (
            <div className="admin-cmd-dropdown">
              <div className="admin-cmd-head">Chuyển nhanh phân hệ</div>
              {filteredModules.length === 0 ? (
                <div className="admin-cmd-empty">Không tìm thấy phân hệ phù hợp</div>
              ) : (
                filteredModules.slice(0, 7).map((mod) => (
                  <button
                    key={mod.path}
                    type="button"
                    className="admin-cmd-item"
                    onClick={() => {
                      navigate(mod.path);
                      setSearchQuery('');
                      setShowSearchDrop(false);
                    }}
                  >
                    <span>{mod.label}</span>
                    <em>{mod.tag}</em>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* SYNC PILL */}
        <div className="admin-sync-pill" title="Đồng bộ trực tiếp với Cổng thông tin Người dân">
          <span className="admin-sync-dot" />
          <span>Đồng bộ User Portal</span>
        </div>

        {/* NOTIFICATIONS */}
        <div className="admin-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="admin-notif-bell"
            onClick={() => setShowNotifDrop(!showNotifDrop)}
            title="Thông báo điều hành"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="admin-notif-badge">3</span>
          </button>

          {showNotifDrop && (
            <div className="admin-notif-dropdown">
              <div className="admin-notif-head">
                <strong>Thông báo điều hành</strong>
                <span>3 mới</span>
              </div>
              <div
                className="admin-notif-item"
                onClick={() => {
                  setShowNotifDrop(false);
                  navigate('/quan-ly-nguoi-dung');
                }}
              >
                <span className="notif-dot notif-dot--emerald" />
                <div>
                  <p>12 hồ sơ BHYT hộ gia đình vừa đồng bộ lên hệ thống</p>
                  <small>10 phút trước • Quản lý BHYT</small>
                </div>
              </div>
              <div
                className="admin-notif-item"
                onClick={() => {
                  setShowNotifDrop(false);
                  navigate('/gop-y');
                }}
              >
                <span className="notif-dot notif-dot--violet" />
                <div>
                  <p>Người dân thôn Đăk Wek gửi câu hỏi về gia hạn thẻ BHYT</p>
                  <small>35 phút trước • Phản ánh & Hỏi đáp</small>
                </div>
              </div>
              <div
                className="admin-notif-item"
                onClick={() => {
                  setShowNotifDrop(false);
                  navigate('/lich-hop');
                }}
              >
                <span className="notif-dot notif-dot--amber" />
                <div>
                  <p>Lịch họp thôn Đăk Xế Kơ Ne sắp diễn ra cuối tuần này</p>
                  <small>2 giờ trước • Lịch họp thôn</small>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* USER PROFILE PILL */}
        <div className="admin-user-pill-wrapper" ref={userRef}>
          <button
            type="button"
            className="admin-user-pill"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="admin-user-text">
              <span className="admin-user-name">{adminUser.fullName}</span>
              <span className="admin-user-role">{adminUser.roleTitle}</span>
            </div>
            <div className="admin-user-avatar">{initials || 'AD'}</div>
          </button>

          {showUserMenu && (
            <div className="admin-user-dropdown">
              <div className="admin-user-drop-head">
                <div className="admin-user-drop-name">{adminUser.fullName}</div>
                <div className="admin-user-drop-sub">🏛️ Phòng Văn hóa - Xã hội • Xã Đăk Pxi</div>
              </div>

              <div className="admin-user-drop-body">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    setShowProfileModal(true);
                  }}
                  className="admin-user-drop-item"
                >
                  <span>👤</span>
                  <span>Thông tin hồ sơ cán bộ</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    setShowPasswordModal(true);
                  }}
                  className="admin-user-drop-item"
                >
                  <span>🔐</span>
                  <span>Đổi mật khẩu bảo mật</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate('/admin/knowledge');
                  }}
                  className="admin-user-drop-item"
                >
                  <span>🤖</span>
                  <span>Cấu hình Trợ lý AI</span>
                </button>

                <div className="admin-user-drop-divider" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="admin-user-drop-item admin-user-drop-item--logout"
                >
                  <span>🚪</span>
                  <span>Đăng xuất phiên làm việc</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: PROFILE */}
      {showProfileModal && (
        <div className="admin-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div
            className="admin-modal-content"
            style={{ maxWidth: '500px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <h3>👤 Hồ sơ Cán bộ Quản trị</h3>
              <button className="admin-modal-close" onClick={() => setShowProfileModal(false)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-form-group">
                <label>Họ và tên cán bộ</label>
                <input
                  type="text"
                  value={adminUser.fullName}
                  onChange={(e) => setAdminUser({ ...adminUser, fullName: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Tên tài khoản</label>
                <input
                  type="text"
                  value={adminUser.username}
                  onChange={(e) => setAdminUser({ ...adminUser, username: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Chức danh nghiệp vụ</label>
                <input
                  type="text"
                  value={adminUser.roleTitle}
                  onChange={(e) => setAdminUser({ ...adminUser, roleTitle: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Điện thoại công vụ</label>
                <input
                  type="text"
                  value={adminUser.phone}
                  onChange={(e) => setAdminUser({ ...adminUser, phone: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Email công vụ</label>
                <input
                  type="email"
                  value={adminUser.email}
                  onChange={(e) => setAdminUser({ ...adminUser, email: e.target.value })}
                  className="admin-input"
                />
              </div>
              <button
                type="button"
                className="admin-submit-btn"
                onClick={() => {
                  localStorage.setItem('admin_fullname', adminUser.fullName);
                  localStorage.setItem('admin_username', adminUser.username);
                  setShowProfileModal(false);
                }}
              >
                💾 Lưu thay đổi hồ sơ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PASSWORD */}
      {showPasswordModal && (
        <div className="admin-modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div
            className="admin-modal-content"
            style={{ maxWidth: '440px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-head">
              <h3>🔐 Đổi Mật khẩu Bảo mật</h3>
              <button className="admin-modal-close" onClick={() => setShowPasswordModal(false)}>
                ✕
              </button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-form-group">
                <label>Mật khẩu hiện tại</label>
                <input
                  type="password"
                  placeholder="Nhập mật khẩu hiện tại..."
                  value={passForm.oldPass}
                  onChange={(e) => setPassForm({ ...passForm, oldPass: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Mật khẩu mới</label>
                <input
                  type="password"
                  placeholder="Tối thiểu 8 ký tự..."
                  value={passForm.newPass}
                  onChange={(e) => setPassForm({ ...passForm, newPass: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label>Xác nhận mật khẩu mới</label>
                <input
                  type="password"
                  placeholder="Nhập lại mật khẩu mới..."
                  value={passForm.confirmPass}
                  onChange={(e) => setPassForm({ ...passForm, confirmPass: e.target.value })}
                  className="admin-input"
                />
              </div>
              <button
                type="button"
                className="admin-submit-btn"
                onClick={() => {
                  if (!passForm.oldPass || !passForm.newPass) {
                    alert('Vui lòng nhập đầy đủ mật khẩu!');
                    return;
                  }
                  if (passForm.newPass !== passForm.confirmPass) {
                    alert('Mật khẩu xác nhận chưa khớp!');
                    return;
                  }
                  setShowPasswordModal(false);
                  setPassForm({ oldPass: '', newPass: '', confirmPass: '' });
                  alert('Đã cập nhật mật khẩu thành công!');
                }}
              >
                🔒 Xác nhận đổi mật khẩu
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
