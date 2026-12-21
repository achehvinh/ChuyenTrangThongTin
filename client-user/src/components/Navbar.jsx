import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Home,
  LayoutGrid,
  MapPin,
  Megaphone,
  Menu,
  PlayCircle,
  Search,
  Settings,
  Sliders,
  Sprout,
  Users,
  Vote,
  X
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

/* Logo cộng đồng Đăk Pxi (không dùng Quốc huy/Quốc kỳ nhà nước) + chữ đỏ trang trọng */
function BrandMark() {
  return (
    <span className="nvx-official-brand">
      <img
        src="/logo-dakpxi.svg"
        alt="Logo Trang Tuyên truyền & Hỗ trợ Xã Đăk Pxi"
        className="nvx-quoc-huy"
      />
      <span className="nvx-official-title">
        TRANG TUYÊN TRUYỀN &amp; HỖ TRỢ XÃ ĐĂK PXI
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
  const navListRef = useRef(null);
  const pillRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('user_theme');
      localStorage.removeItem('user_theme_v2');
    } catch {
      // ignore
    }
  }, []);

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

  const otherPaths = ['/bau-cu', '/video', '/chuyen-muc'];
  const isOtherActive = otherPaths.some(p => location.pathname.startsWith(p));

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  return (
    <>
    <header className={`nvx-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nvx-bar">

        {/* ── BRAND ── */}
        <Link to="/" className="nvx-brand" onClick={closeDrawer} aria-label="Trang chủ VHXH">
          <BrandMark />
        </Link>

        {/* ── DESKTOP NAV (Navy Pill Dock giống mẫu) ── */}
        <nav className="nvx-nav" aria-label="Điều hướng chính">
          <ul className="nvx-nav-list" ref={navListRef}>
            <span className="nvx-ios-pill" ref={pillRef} aria-hidden="true" />
            <li>
              <Link to="/" className={`nvx-link ${isActive('/') ? 'is-active' : ''}`}>
                <Home size={16} strokeWidth={2.2} className="nvx-link-ico" />
                <span>Trang chủ</span>
              </Link>
            </li>

            <li>
              <Link to="/Ban-do" className={`nvx-link ${isActive('/Ban-do') || isActive('/ban-do') ? 'is-active' : ''}`}>
                <Users size={16} strokeWidth={2.1} className="nvx-link-ico" />
                <span>Bản đồ</span>
              </Link>
            </li>
            <li>
              <Link to="/thu-vien-anh" className={`nvx-link ${isActive('/thu-vien-anh') ? 'is-active' : ''}`}>
                <Calendar size={16} strokeWidth={2.1} className="nvx-link-ico" />
                <span>Thư viện</span>
              </Link>
            </li>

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
                <LayoutGrid size={16} strokeWidth={2.1} className="nvx-link-ico" />
                <span>Khác</span>
                <ChevronDown size={14} className="nvx-caret" />
              </button>
              {showOtherMenu && (
                <ul className="nvx-dropdown nvx-dropdown--right" onClick={closeAllMenus}>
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

        {/* ── RIGHT CONTROLS (MOBILE MENU TOGGLE) ── */}
        <div className="nvx-actions">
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
    </header>

      {/* ── MOBILE DRAWER (PORTAL RA BODY ĐỂ KHÔNG BAO GIỜ BỊ ĐÈ KHI CUỘN) ── */}
      {drawerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="nvx-drawer-overlay" style={{ zIndex: 20000 }} onClick={closeDrawer}>
            <aside className="nvx-drawer" onClick={(e) => e.stopPropagation()}>
              <div className="nvx-drawer-head">
                <span className="nvx-drawer-title">Danh mục trang</span>
                <button type="button" onClick={closeDrawer} className="nvx-drawer-close" aria-label="Đóng menu">
                  <X size={20} />
                </button>
              </div>

              <ul className="nvx-drawer-menu">
                <li><Link to="/" onClick={closeDrawer} className={isActive('/') ? 'is-active' : ''}><Home size={17} /> <span>Trang chủ</span></Link></li>

                <li><Link to="/Ban-do" onClick={closeDrawer} className={isActive('/Ban-do') || isActive('/ban-do') ? 'is-active' : ''}><MapPin size={17} /> <span>Bản đồ</span></Link></li>
                <li><Link to="/thu-vien-anh" onClick={closeDrawer} className={isActive('/thu-vien-anh') ? 'is-active' : ''}><BookOpen size={17} /> <span>Thư viện tài liệu</span></Link></li>

                <li>
                  <button type="button" className="nvx-acc-head" onClick={() => toggleAccordion('other')}>
                    <span><Sliders size={17} /> Chuyên mục khác</span>
                    <ChevronDown size={16} className={`nvx-acc-icon ${openAccordions['other'] ? 'is-open' : ''}`} />
                  </button>
                  {openAccordions['other'] && (
                    <ul className="nvx-acc-sub">
                      <li><Link to="/bau-cu" onClick={closeDrawer}>Tuyên truyền Bầu cử</Link></li>
                      <li><Link to="/video" onClick={closeDrawer}>Kênh Video</Link></li>
                      <li><Link to="/chuyen-muc" onClick={closeDrawer}>Tất cả Chuyên mục</Link></li>
                    </ul>
                  )}
                </li>
              </ul>
            </aside>
          </div>,
          document.body
        )}
    </>
  );
}
