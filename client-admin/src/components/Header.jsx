import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getApiUrl, useRealtimeSync } from '../utils/apiConfig';
import './Header.css';

function formatRelativeTime(dateVal) {
  if (!dateVal) return 'Vừa xong';
  const ts = new Date(dateVal).getTime();
  if (Number.isNaN(ts)) return 'Vừa xong';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  return new Date(ts).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const PAGE_METADATA = {
  '/dashboard': {
    icon: '📊',
    title: 'TỔNG QUAN QUẢN TRỊ',
  },
  '/admin/knowledge': {
    icon: '🤖',
    title: 'TRỢ LÝ & TRI THỨC AI',
  },
  '/chuyen-muc': {
    icon: '🗂️',
    title: 'QUẢN LÝ CHUYÊN MỤC',
  },
  '/thu-vien': {
    icon: '🖼️',
    title: 'THƯ VIỆN TƯ LIỆU SỐ',
  },
  '/quan-ly-quiz': {
    icon: '🏅',
    title: 'CUỘC THI HIỆP SĨ SỐ',
  },
  '/quan-ly-khao-sat': {
    icon: '📋',
    title: 'QUẢN LÝ KHẢO SÁT',
  },
  '/quan-ly-tthc': {
    icon: '📑',
    title: 'DANH MỤC THỦ TỤC HÀNH CHÍNH',
  },
  '/quan-ly-video': {
    icon: '🎬',
    title: 'QUẢN LÝ KÊNH VIDEO',
  },
  '/tai-khoan-quan-tri': {
    icon: '🪪',
    title: 'TÀI KHOẢN QUẢN TRỊ',
  },
};

const QUICK_MODULES = [
  { label: 'Tổng quan & Biểu đồ phân tích', path: '/dashboard', tag: 'Dashboard' },
  { label: 'Trợ lý AI & Kho tri thức số', path: '/admin/knowledge', tag: 'AI' },
  { label: 'Thư viện hình ảnh & tài liệu', path: '/thu-vien', tag: 'Tư liệu' },
  { label: 'Quản lý Chuyên mục', path: '/chuyen-muc', tag: 'Chuyên mục' },
  { label: 'Kết quả cuộc thi Hiệp sĩ', path: '/quan-ly-quiz', tag: 'Cuộc thi' },
  { label: 'Quản lý khảo sát trực tuyến', path: '/quan-ly-khao-sat', tag: 'Khảo sát' },
  { label: 'Danh mục Thủ tục Hành chính (417)', path: '/quan-ly-tthc', tag: 'TTHC' },
  { label: 'Quản lý Kênh Video hướng dẫn & tuyên truyền', path: '/quan-ly-video', tag: 'Video' },
  { label: 'Quản lý Tài khoản Quản trị', path: '/tai-khoan-quan-tri', tag: 'Bảo mật' },
];

export default function Header({ onToggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDrop, setShowSearchDrop] = useState(false);
  const [showNotifDrop, setShowNotifDrop] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [seenAt, setSeenAt] = useState(
    () => Number(localStorage.getItem('admin_notif_seen_at') || 0)
  );
  const [theme, setTheme] = useState(() => localStorage.getItem('admin_theme') || 'light');

  const fetchNotifications = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin_token');
      if (!token) return;
      const res = await axios.get(`${getApiUrl()}/sync/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 8000,
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        setNotifications(res.data.data);
      }
    } catch {
      // Bỏ qua lỗi thoáng qua
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useRealtimeSync(['surveys', 'activity'], fetchNotifications, 8000);

  const unreadCount = notifications.filter(
    (n) => new Date(n.createdAt).getTime() > seenAt
  ).length;

  const markAllRead = () => {
    const now = Date.now();
    setSeenAt(now);
    localStorage.setItem('admin_notif_seen_at', String(now));
  };

  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('admin_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowSearchDrop(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearchDrop(false);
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

  return (
    <header className="admin-header-bar">
      {/* ANIMATED MULTI-COLOR LED AURORA BACKGROUND */}
      <div className="admin-header-led-bg" aria-hidden="true" />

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
                <line
                  x1="6"
                  y1="39"
                  x2="78"
                  y2="39"
                  stroke="rgba(125,211,252,0.28)"
                  strokeWidth="1"
                />
                <line
                  x1="6"
                  y1="26"
                  x2="78"
                  y2="26"
                  stroke="rgba(125,211,252,0.12)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <line
                  x1="6"
                  y1="14"
                  x2="78"
                  y2="14"
                  stroke="rgba(125,211,252,0.12)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />

                {/* 4 Live Animated Neon Equalizer / Analytics Bars */}
                <rect
                  x="12"
                  y="18"
                  width="11"
                  height="21"
                  rx="3.5"
                  fill="url(#cyBar1)"
                  className="cy-bar cy-bar--1"
                  filter="url(#cyGlow)"
                />
                <rect
                  x="28"
                  y="11"
                  width="11"
                  height="28"
                  rx="3.5"
                  fill="url(#cyBar2)"
                  className="cy-bar cy-bar--2"
                  filter="url(#cyGlow)"
                />
                <rect
                  x="44"
                  y="15"
                  width="11"
                  height="24"
                  rx="3.5"
                  fill="url(#cyBar3)"
                  className="cy-bar cy-bar--3"
                  filter="url(#cyGlow)"
                />
                <rect
                  x="60"
                  y="8"
                  width="11"
                  height="31"
                  rx="3.5"
                  fill="url(#cyBar4)"
                  className="cy-bar cy-bar--4"
                  filter="url(#cyGlow)"
                />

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
        {/* QUICK SEARCH — iOS LIQUID GLASS DEPTH */}
        <div className="admin-cmd-search" ref={searchRef}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Tìm nhanh nghiệp vụ..."
            value={searchQuery}
            onFocus={() => setShowSearchDrop(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDrop(true);
            }}
          />
          <kbd className="admin-cmd-kbd">⌘K</kbd>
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

        {/* 3D GLOSSY VIOLET NOTIFICATION BELL */}
        <div className="admin-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="admin-notif-bell admin-notif-bell--3d"
            onClick={() => {
              const next = !showNotifDrop;
              setShowNotifDrop(next);
              if (next) {
                fetchNotifications();
              }
            }}
            title="Thông báo tương tác thực tế từ Người dân"
          >
            <svg viewBox="0 0 44 44" className="admin-bell-3d-svg" fill="none">
              <defs>
                <radialGradient id="bell3dBody" cx="35%" cy="25%" r="75%">
                  <stop offset="0%" stopColor="#d8b4fe" />
                  <stop offset="42%" stopColor="#8b5cf6" />
                  <stop offset="85%" stopColor="#6d28d9" />
                  <stop offset="100%" stopColor="#4c1d95" />
                </radialGradient>
                <linearGradient id="bell3dShine" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
                <filter id="bell3dGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow
                    dx="0"
                    dy="3"
                    stdDeviation="3.2"
                    floodColor="#7c3aed"
                    floodOpacity="0.65"
                  />
                </filter>
              </defs>
              {/* Clapper */}
              <circle cx="22" cy="34.5" r="3.6" fill="url(#bell3dBody)" filter="url(#bell3dGlow)" />
              {/* Bell Dome */}
              <path
                d="M22 6.5C20.5 6.5 19.4 7.5 19.3 8.9C14.1 10.2 10.8 14.9 10.8 20.6V25.5C10.8 27.1 9.8 28.5 8.5 29.3C7.4 30 7.9 31.8 9.2 31.8H34.8C36.1 31.8 36.6 30 35.5 29.3C34.2 28.5 33.2 27.1 33.2 25.5V20.6C33.2 14.9 29.9 10.2 24.7 8.9C24.6 7.5 23.5 6.5 22 6.5Z"
                fill="url(#bell3dBody)"
                filter="url(#bell3dGlow)"
              />
              {/* 3D Specular Highlight */}
              <path
                d="M15.4 15.2C14.1 17 13.7 19.4 13.7 22.2"
                stroke="url(#bell3dShine)"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
            {unreadCount > 0 && (
              <span className="admin-notif-badge">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifDrop && (
            <div className="admin-notif-dropdown">
              <div className="admin-notif-head">
                <strong>Thông báo từ Người dân</strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{unreadCount > 0 ? `${unreadCount} mới` : 'Đã xem hết'}</span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: '#2563eb',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      Đọc hết
                    </button>
                  )}
                </div>
              </div>

              {notifications.length === 0 ? (
                <div style={{ padding: '20px 16px', textAlign: 'center', fontSize: 13, color: '#64748b' }}>
                  Chưa có tương tác mới nào từ trang Người dân.
                </div>
              ) : (
                <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                  {notifications.map((n) => {
                    const isUnread = new Date(n.createdAt).getTime() > seenAt;
                    return (
                      <div
                        key={n.id}
                        className="admin-notif-item"
                        style={{
                          background: isUnread ? 'rgba(59, 130, 246, 0.06)' : undefined,
                        }}
                        onClick={() => {
                          markAllRead();
                          setShowNotifDrop(false);
                          navigate(n.path || '/quan-ly-khao-sat');
                        }}
                      >
                        <span
                          className={`notif-dot notif-dot--${n.tone || 'emerald'}`}
                        />
                        <div>
                          <p style={{ fontWeight: isUnread ? 700 : 500 }}>{n.title}</p>
                          <small>
                            {formatRelativeTime(n.createdAt)} • {n.category}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* DARK / LIGHT MODE TOGGLE SWITCH (NEXT TO BELL) */}
        <button
          type="button"
          className={`admin-theme-toggle ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          title={
            theme === 'dark'
              ? 'Chế độ tối đang bật — bấm để chuyển sáng'
              : 'Chế độ sáng đang bật — bấm để chuyển tối'
          }
        >
          <span className="admin-theme-icon admin-theme-icon--moon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </span>
          <span className="admin-theme-icon admin-theme-icon--sun" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="4" fill="currentColor" />
              <line x1="12" y1="2" x2="12" y2="4.2" />
              <line x1="12" y1="19.8" x2="12" y2="22" />
              <line x1="4.93" y1="4.93" x2="6.5" y2="6.5" />
              <line x1="17.5" y1="17.5" x2="19.07" y2="19.07" />
              <line x1="2" y1="12" x2="4.2" y2="12" />
              <line x1="19.8" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="19.07" x2="6.5" y2="17.5" />
              <line x1="17.5" y1="6.5" x2="19.07" y2="4.93" />
            </svg>
          </span>
          <span className="admin-theme-knob" />
        </button>
      </div>
    </header>
  );
}
