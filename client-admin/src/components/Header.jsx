import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getApiUrl, getUserPortalUrl, useRealtimeSync } from '../utils/apiConfig';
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
  const [seenAt, setSeenAt] = useState(() =>
    Number(localStorage.getItem('admin_notif_seen_at') || 0),
  );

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

  const unreadCount = notifications.filter((n) => new Date(n.createdAt).getTime() > seenAt).length;

  const markAllRead = () => {
    const now = Date.now();
    setSeenAt(now);
    localStorage.setItem('admin_notif_seen_at', String(now));
  };

  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('admin_theme', 'light');
  }, []);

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
      {/* LEFT: MOBILE MENU + OFFICIAL PAGE TITLE */}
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

        <div className="admin-clean-brand-title">
          <img
            src="/portals/quoc-huy.png"
            alt="Quốc huy Việt Nam"
            className="admin-header-quoc-huy"
          />
          <h2 className="admin-clean-page-title">{pageMeta.title}</h2>
        </div>
      </div>

      {/* RIGHT: MỞ CỔNG NGƯỜI DÂN + CHUÔNG THÔNG BÁO THỰC TẾ */}
      <div className="admin-header-controls">
        <a
          href={getUserPortalUrl()}
          target="_blank"
          rel="noreferrer"
          className="admin-portal-link-btn"
          title="Mở trang Cổng thông tin Người dân"
        >
          <span>Cổng Người dân ↗</span>
        </a>

        {/* CHUÔNG THÔNG BÁO TỐI GIẢN 3 MÀU */}
        <div className="admin-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="admin-notif-btn"
            onClick={() => {
              const next = !showNotifDrop;
              setShowNotifDrop(next);
              if (next) {
                fetchNotifications();
              }
            }}
            title="Thông báo tương tác thực tế từ Người dân"
            aria-label="Thông báo"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span className="admin-notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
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
                <div
                  style={{
                    padding: '20px 16px',
                    textAlign: 'center',
                    fontSize: 13,
                    color: '#64748b',
                  }}
                >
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
                        <span className={`notif-dot notif-dot--${n.tone || 'emerald'}`} />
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
      </div>
    </header>
  );
}
