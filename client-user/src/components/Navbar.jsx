import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  PlayCircle,
  Search,
  Settings,
  Sliders,
  Sprout,
  Vote,
  X
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

/* Logo "VHXH" to rộng, mỗi chữ 1 màu hiện đại + hiệu ứng công nghệ luôn chuyển động */
function BrandMark() {
  return (
    <span className="nvx-brand-mark" aria-hidden="true">
      <svg viewBox="0 0 182 56" className="nvx-brand-dp nvx-brand-tech">
        <defs>
          {/* 4 gradient màu công nghệ hiện đại cho từng chữ V - H - X - H */}
          <linearGradient id="nvxColV" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="nvxColH1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="nvxColX" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="nvxColH2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <filter id="nvxTechGlow" x="-20%" y="-25%" width="140%" height="150%">
            <feGaussianBlur stdDeviation="1.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Từng chữ V - H - X - H to rộng, mỗi chữ 1 màu và luôn chuyển động sóng */}
        <g
          fontFamily="'Be Vietnam Pro', 'Inter', Arial, sans-serif"
          fontWeight="900"
          fontSize="41"
          paintOrder="stroke fill"
          strokeWidth="1.5"
          filter="url(#nvxTechGlow)"
        >
          <text x="16" y="40" fill="url(#nvxColV)" stroke="#e0f2fe" className="nvx-letter nvx-letter--1">V</text>
          <text x="52" y="40" fill="url(#nvxColH1)" stroke="#fae8ff" className="nvx-letter nvx-letter--2">H</text>
          <text x="92" y="40" fill="url(#nvxColX)" stroke="#d1fae5" className="nvx-letter nvx-letter--3">X</text>
          <text x="130" y="40" fill="url(#nvxColH2)" stroke="#fef9c3" className="nvx-letter nvx-letter--4">H</text>
        </g>

        {/* Mạch điện tử & tín hiệu chạy liên tục */}
        <g className="nvx-circuit-group" filter="url(#nvxTechGlow)">
          <line x1="6" y1="28" x2="26" y2="28" stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" />
          <circle cx="5" cy="28" r="3" fill="#0d3b8e" stroke="#e0f2fe" strokeWidth="1.6" className="nvx-tech-node" />
          <circle cx="27" cy="28" r="2.4" fill="#0d3b8e" stroke="#7dd3fc" strokeWidth="1.5" />

          <path
            d="M36 48 H114 L124 42 H166"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="nvx-circuit-flow"
          />
          <circle cx="169" cy="42" r="2.8" fill="#0d3b8e" stroke="#fef08a" strokeWidth="1.6" className="nvx-tech-node nvx-tech-node--2" />

          <circle cx="96" cy="7" r="2.2" fill="#67e8f9" className="nvx-tech-spark" />
          <circle cx="166" cy="9" r="2.4" fill="#6ee7b7" className="nvx-tech-spark nvx-tech-spark--2" />
          <circle cx="176" cy="17" r="1.5" fill="#f5d0fe" className="nvx-tech-spark" />
        </g>
      </svg>
      <span className="nvx-brand-badge">
        <svg viewBox="0 0 56 56" className="nvx-gear-check-svg" fill="none">
          <defs>
            <linearGradient id="nvxGearGrad" x1="10%" y1="5%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="45%" stopColor="#38bdf8" />
              <stop offset="75%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
            <linearGradient id="nvxCheckGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="55%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
            <filter id="nvxBadgeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Vòng bánh răng công nghệ xoay chậm đồng bộ */}
          <g className="nvx-gear-ring" filter="url(#nvxBadgeGlow)">
            {/* 12 răng cưa tròn đều quanh vòng */}
            <circle
              cx="27"
              cy="29"
              r="18.5"
              stroke="url(#nvxGearGrad)"
              strokeWidth="4.6"
              strokeDasharray="4.8 4.88"
              strokeLinecap="round"
            />
            {/* Vòng lõi bánh răng sáng mịn */}
            <circle
              cx="27"
              cy="29"
              r="15.2"
              stroke="url(#nvxGearGrad)"
              strokeWidth="3.6"
            />
          </g>

          {/* Dấu tích V sắc nét vươn ra góc trên phải như mẫu */}
          <path
            className="nvx-check-swoosh"
            d="M15.5 29.5 L24.2 38.2 C25.2 39.2 26.8 39.1 27.7 37.9 L49.5 11.2 C50.3 10.2 49.1 9.1 48.1 9.9 L26.5 31.2 L19.2 24.8 C17.6 23.4 14 27.9 15.5 29.5 Z"
            fill="url(#nvxCheckGrad)"
            stroke="#38bdf8"
            strokeWidth="0.9"
            strokeLinejoin="round"
            filter="url(#nvxBadgeGlow)"
          />
        </svg>
      </span>
    </span>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Local state
  const [searchTerm, setSearchTerm] = useState('');
  const [showOtherMenu, setShowOtherMenu] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openAccordions, setOpenAccordions] = useState({});
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('user_theme') || 'dark');
  const navListRef = useRef(null);
  const pillRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('user_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Cập nhật vị trí viên kính bóng iOS trượt mượt theo mục đang chọn */
  useEffect(() => {
    const syncPill = () => {
      const list = navListRef.current;
      const pill = pillRef.current;
      if (!list || !pill) return;
      const activeEl = list.querySelector('.nvx-link.is-active');
      if (!activeEl) {
        pill.style.opacity = '0';
        return;
      }
      const listRect = list.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      pill.style.width = `${itemRect.width}px`;
      pill.style.transform = `translate3d(${itemRect.left - listRect.left}px, 0, 0)`;
      pill.style.opacity = '1';
    };

    syncPill();
    window.addEventListener('resize', syncPill, { passive: true });
    return () => window.removeEventListener('resize', syncPill);
  }, [location.pathname]);

  const closeAllMenus = () => {
    setDrawerOpen(false);
    setShowOtherMenu(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/tra-cuu?q=${encodeURIComponent(searchTerm.trim())}`);
      closeAllMenus();
    }
  };

  const closeDrawer = () => setDrawerOpen(false);

  const toggleAccordion = (key) => {
    setOpenAccordions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const otherPaths = ['/gia-nong-san', '/lich-hop', '/bau-cu', '/video', '/chuyen-muc'];
  const isOtherActive = otherPaths.some(p => location.pathname.startsWith(p));
  const pathLower = location.pathname.toLowerCase();
  const darkCyberPrefixes = [
    '/ban-do',
    '/thu-vien-anh',
    '/huong-dan-bhxh',
    '/bau-cu',
    '/thien-tai',
    '/duoi-nuoc',
    '/chay-rung',
    '/te-nan',
    '/huong-dan-vneid',
    '/an-toan-giao-thong',
    '/phong-chong-lua-dao',
  ];
  const isCyberDark =
    theme === 'dark' || darkCyberPrefixes.some((prefix) => pathLower.startsWith(prefix));

  return (
    <header className={`nvx-header ${scrolled ? 'is-scrolled' : ''} ${isCyberDark ? 'nvx-header--cyber' : ''}`}>
      <div className="nvx-bar">

        {/* ── BRAND ── */}
        <Link to="/" className="nvx-brand" onClick={closeDrawer} aria-label="Trang chủ VHXH">
          <BrandMark />
        </Link>

        {/* ── DESKTOP NAV (iOS Liquid Glass Dock) ── */}
        <nav className="nvx-nav" aria-label="Điều hướng chính">
          <ul className="nvx-nav-list" ref={navListRef}>
            <span className="nvx-ios-pill" ref={pillRef} aria-hidden="true" />
            <li>
              <Link to="/" className={`nvx-link ${isActive('/') ? 'is-active' : ''}`}>Trang chủ</Link>
            </li>

            <li><Link to="/chuyen-doi-so" className={`nvx-link ${isActive('/chuyen-doi-so') ? 'is-active' : ''}`}>Chuyển đổi số</Link></li>
            <li><Link to="/Ban-do" className={`nvx-link ${isActive('/Ban-do') || isActive('/ban-do') ? 'is-active' : ''}`}>Bản đồ</Link></li>
            <li><Link to="/thu-vien-anh" className={`nvx-link ${isActive('/thu-vien-anh') ? 'is-active' : ''}`}>Thư viện</Link></li>

            <li
              className={`nvx-has-dropdown ${showOtherMenu ? 'is-open' : ''}`}
              onMouseEnter={() => setShowOtherMenu(true)}
              onMouseLeave={() => setShowOtherMenu(false)}
            >
              <button
                type="button"
                className={`nvx-link ${isOtherActive ? 'is-active' : ''}`}
                onClick={() => setShowOtherMenu((v) => !v)}
                aria-expanded={showOtherMenu}
              >
                Khác <ChevronDown size={14} className="nvx-caret" />
              </button>
              {showOtherMenu && (
                <ul className="nvx-dropdown nvx-dropdown--right" onClick={closeAllMenus}>
                  <li>
                    <Link to="/gia-nong-san" className={isActive('/gia-nong-san') ? 'is-current' : ''}>
                      <span className="nvx-dd-ico nvx-dd-ico--green"><Sprout size={16} /></span>
                      <span className="nvx-dd-text">Giá nông sản hôm nay</span>
                      <ChevronRight size={14} className="nvx-dd-arrow" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/lich-hop" className={isActive('/lich-hop') ? 'is-current' : ''}>
                      <span className="nvx-dd-ico nvx-dd-ico--cyan"><Calendar size={16} /></span>
                      <span className="nvx-dd-text">Lịch họp Ủy ban</span>
                      <ChevronRight size={14} className="nvx-dd-arrow" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/bau-cu" className={isActive('/bau-cu') ? 'is-current' : ''}>
                      <span className="nvx-dd-ico nvx-dd-ico--amber"><Vote size={16} /></span>
                      <span className="nvx-dd-text">Tuyên truyền Bầu cử</span>
                      <ChevronRight size={14} className="nvx-dd-arrow" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/video" className={isActive('/video') ? 'is-current' : ''}>
                      <span className="nvx-dd-ico nvx-dd-ico--pink"><PlayCircle size={16} /></span>
                      <span className="nvx-dd-text">Kênh Video</span>
                      <ChevronRight size={14} className="nvx-dd-arrow" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/chuyen-muc" className={isActive('/chuyen-muc') ? 'is-current' : ''}>
                      <span className="nvx-dd-ico nvx-dd-ico--purple"><LayoutGrid size={16} /></span>
                      <span className="nvx-dd-text">Tất cả Chuyên mục</span>
                      <ChevronRight size={14} className="nvx-dd-arrow" />
                    </Link>
                  </li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        {/* ── RIGHT CONTROLS (THEME TOGGLE + MOBILE MENU TOGGLE) ── */}
        <div className="nvx-actions">
          {/* 3D GLOSSY DARK / LIGHT MODE TOGGLE (SYNCED WITH ADMIN) */}
          <button
            type="button"
            className={`nvx-theme-toggle ${theme === 'dark' ? 'is-dark' : 'is-light'}`}
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Chế độ tối đang bật — bấm để chuyển sáng' : 'Chế độ sáng đang bật — bấm để chuyển tối'}
          >
            <span className="nvx-theme-icon nvx-theme-icon--moon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </span>
            <span className="nvx-theme-icon nvx-theme-icon--sun" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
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
            <span className="nvx-theme-knob" />
          </button>

          {/* MOBILE TOGGLE */}
          <button
            type="button"
            className="nvx-icon-btn nvx-menu-toggle"
            onClick={() => setDrawerOpen(!drawerOpen)}
            title="Danh mục menu"
            aria-label="Mở menu di động"
          >
            {drawerOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {/* ── MOBILE DRAWER ── */}
      {drawerOpen && (
        <div className="nvx-drawer-overlay" onClick={closeDrawer}>
          <aside className="nvx-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="nvx-drawer-head">
              <span className="nvx-drawer-title">Danh mục trang</span>
              <button type="button" onClick={closeDrawer} className="nvx-drawer-close" aria-label="Đóng menu">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSearch} className="nvx-drawer-search">
              <input
                type="text"
                placeholder="Tìm kiếm thông tin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" aria-label="Tìm kiếm"><Search size={16} /></button>
            </form>

            <ul className="nvx-drawer-menu">
              <li><Link to="/" onClick={closeDrawer} className={isActive('/') ? 'is-active' : ''}><Home size={17} /> <span>Trang chủ</span></Link></li>

              <li><Link to="/chuyen-doi-so" onClick={closeDrawer} className={isActive('/chuyen-doi-so') ? 'is-active' : ''}><Settings size={17} /> <span>Chuyển đổi số</span></Link></li>
              <li><Link to="/Ban-do" onClick={closeDrawer} className={isActive('/Ban-do') ? 'is-active' : ''}><MapPin size={17} /> <span>Bản đồ</span></Link></li>
              <li><Link to="/thu-vien-anh" onClick={closeDrawer} className={isActive('/thu-vien-anh') ? 'is-active' : ''}><BookOpen size={17} /> <span>Thư viện tài liệu</span></Link></li>

              <li>
                <button type="button" className="nvx-acc-head" onClick={() => toggleAccordion('other')}>
                  <span><Sliders size={17} /> Chuyên mục khác</span>
                  <ChevronDown size={16} className={`nvx-acc-icon ${openAccordions['other'] ? 'is-open' : ''}`} />
                </button>
                {openAccordions['other'] && (
                  <ul className="nvx-acc-sub">
                    <li><Link to="/gia-nong-san" onClick={closeDrawer}>Giá nông sản hôm nay</Link></li>
                    <li><Link to="/lich-hop" onClick={closeDrawer}>Lịch họp Ủy ban</Link></li>
                    <li><Link to="/bau-cu" onClick={closeDrawer}>Tuyên truyền Bầu cử</Link></li>
                    <li><Link to="/video" onClick={closeDrawer}>Kênh Video</Link></li>
                    <li><Link to="/chuyen-muc" onClick={closeDrawer}>Tất cả Chuyên mục</Link></li>
                  </ul>
                )}
              </li>
            </ul>
          </aside>
        </div>
      )}
    </header>
  );
}
