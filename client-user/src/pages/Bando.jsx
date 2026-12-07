import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Cpu,
  Crosshair,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutGrid,
  Leaf,
  Map,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Monitor,
  Navigation,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import HomePowerGridBg from '../components/HomePowerGridBg';
import './Bando.css';

// 12 địa điểm thật của xã Đăk Pxi — giữ nguyên 100% dữ liệu tọa độ & thông tin gốc
const LOCATIONS = [
  {
    id: 1,
    name: 'HĐND xã Đăk Pxi',
    desc: 'Cơ quan đại diện cho ý chí và nguyện vọng của nhân dân xã Đăk Pxi',
    category: 'Hành chính',
    sidebarKey: 'dia-phuong',
    rating: '4.2 ★ (18)',
    address: 'Long, Đăk, Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Hội đồng nhân dân xã Đăk Pxi, Kon Tum',
  },
  {
    id: 2,
    name: 'Văn phòng HĐND - UBND Xã Đăk Pxi',
    desc: 'Trụ sở quản lý, điều hành và tiếp công dân xã Đăk Pxi',
    category: 'Hành chính',
    sidebarKey: 'dia-phuong',
    rating: '3.9 ★ (37)',
    address: 'Long, Đăk, Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'UBND xã Đăk Pxi, Đăk Hà, Kon Tum',
  },
  {
    id: 3,
    name: 'Phòng Kinh tế Xã Đăk Pxi',
    desc: 'Tham mưu quản lý phát triển kinh tế, nông lâm nghiệp và tài chính xã',
    category: 'Hành chính',
    sidebarKey: 'dia-phuong',
    rating: '4.0 ★ (12)',
    address: 'Long, Đăk, Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Bộ phận Kinh tế UBND xã Đăk Pxi, Kon Tum',
  },
  {
    id: 4,
    name: 'Phòng Văn hóa - Xã hội Xã Đăk Pxi',
    desc: 'Quản lý văn hóa, xã hội, thông tin tuyên truyền và các chính sách an sinh',
    category: 'Hành chính',
    sidebarKey: 'van-hoa',
    rating: '4.5 ★ (24)',
    address: 'Long, Đăk, Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Phòng Văn hóa Xã hội xã Đăk Pxi, Kon Tum',
  },
  {
    id: 5,
    name: 'Trung tâm Phục vụ hành chính công xã Đăk Pxi',
    desc: 'Bộ phận Một cửa tiếp nhận và trả kết quả thủ tục hành chính',
    category: 'Dịch vụ công',
    sidebarKey: 'dich-vu-cong',
    rating: '4.4 ★ (45)',
    address: 'Long, Đăk, Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Bộ phận Một cửa UBND xã Đăk Pxi, Kon Tum',
  },
  {
    id: 6,
    name: 'Trạm Y tế xã Đăk Pxi',
    desc: 'Cơ sở y tế chăm sóc sức khỏe ban đầu và sơ cấp cứu phục vụ nhân dân',
    category: 'Y tế',
    sidebarKey: 'doi-song',
    rating: '4.6 ★ (52)',
    address: 'Thôn Pa Cheng, Xã Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trạm y tế xã Đăk Pxi, Đăk Hà, Kon Tum',
  },
  {
    id: 7,
    name: 'Trung tâm cung ứng Dịch vụ công ích xã Đăk Pxi',
    desc: 'Đơn vị cung cấp dịch vụ hạ tầng, môi trường và công ích xã',
    category: 'Dịch vụ công',
    sidebarKey: 'chuyen-doi-so',
    rating: '4.1 ★ (15)',
    address: 'Long, Đăk, Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trung tâm dịch vụ công ích xã Đăk Pxi, Kon Tum',
  },
  {
    id: 8,
    name: 'Trường Mầm Non Hoa Hướng Dương',
    desc: 'Cơ sở mầm non chăm sóc và giáo dục mầm non chất lượng cho các bé',
    category: 'Giáo dục',
    sidebarKey: 'doi-song',
    rating: '4.8 ★ (29)',
    address: 'Thôn 2, Xã Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trường Mầm non Hoa Hướng Dương, Đăk Pxi, Kon Tum',
  },
  {
    id: 9,
    name: 'Trường Mầm Non Sao Mai',
    desc: 'Trường mầm non uy tín chăm sóc các cháu thiếu nhi xã Đăk Pxi',
    category: 'Giáo dục',
    sidebarKey: 'doi-song',
    rating: '4.7 ★ (31)',
    address: 'Thôn Pa Cheng, Xã Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trường Mầm non Sao Mai, Đăk Pxi, Kon Tum',
  },
  {
    id: 10,
    name: 'Trường Tiểu Học Xã Đăk Pxi',
    desc: 'Cơ sở giáo dục tiểu học phục vụ học sinh tiểu học trên địa bàn xã',
    category: 'Giáo dục',
    sidebarKey: 'doi-song',
    rating: '4.5 ★ (40)',
    address: 'Thôn Pa Cheng, Xã Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trường Tiểu học Đăk Pxi, Đăk Hà, Kon Tum',
  },
  {
    id: 11,
    name: 'Trường TH - THCS Nguyễn Tất Thành',
    desc: 'Trường liên cấp Tiểu học & THCS Nguyễn Tất Thành xã Đăk Pxi',
    category: 'Giáo dục',
    sidebarKey: 'van-hoa',
    rating: '4.6 ★ (58)',
    address: 'Thôn 3, Xã Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trường TH và THCS Nguyễn Tất Thành, Đăk Pxi, Kon Tum',
  },
  {
    id: 12,
    name: 'Trường THCS Xã Đăk Pxi',
    desc: 'Trường trung học cơ sở xã Đăk Pxi đào tạo học sinh THCS',
    category: 'Giáo dục',
    sidebarKey: 'doi-song',
    rating: '4.4 ★ (33)',
    address: 'Thôn Pa Cheng, Xã Đăk Pxi, Kon Tum, Việt Nam',
    searchQuery: 'Trường THCS Đăk Pxi, Đăk Hà, Kon Tum',
  },
];

const SIDEBAR_CATEGORIES = [
  { id: 'all', label: 'Địa điểm nổi bật', Icon: MapPin },
  { id: 'dia-phuong', label: 'Thông tin địa phương', Icon: Info },
  { id: 'dich-vu-cong', label: 'Dịch vụ công', Icon: Monitor },
  { id: 'chuyen-doi-so', label: 'Chuyển đổi số', Icon: Cpu },
  { id: 'van-hoa', label: 'Du lịch - Văn hóa', Icon: ImageIcon },
  { id: 'doi-song', label: 'Đời sống', Icon: Heart },
];

export default function BanDo() {
  const mapWrapRef = useRef(null);

  const [activeCat, setActiveCat] = useState('all');
  const [selectedLoc, setSelectedLoc] = useState(LOCATIONS[1]);
  const [searchTerm, setSearchTerm] = useState('');
  const [mapType, setMapType] = useState('k'); // 'm' = bản đồ, 'k' = vệ tinh (khớp ảnh mẫu)
  const [zoom, setZoom] = useState(15);
  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [catListOpen, setCatListOpen] = useState(true);

  const filteredLocations = LOCATIONS.filter((loc) => {
    const matchCat =
      activeCat === 'all' ||
      loc.sidebarKey === activeCat ||
      (activeCat === 'chuyen-doi-so' && loc.category === 'Dịch vụ công');
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      loc.name.toLowerCase().includes(q) ||
      loc.category.toLowerCase().includes(q) ||
      loc.address.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const getMapEmbedUrl = () => {
    const query = userCoords
      ? `${userCoords.lat},${userCoords.lng}`
      : encodeURIComponent(`${selectedLoc.name}, Đăk Pxi, Đăk Hà, Kon Tum`);
    return `https://maps.google.com/maps?q=${query}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
  };

  const directMapUrl = userCoords
    ? `https://www.google.com/maps/dir/${userCoords.lat},${userCoords.lng}/${encodeURIComponent(selectedLoc.searchQuery)}`
    : `https://www.google.com/maps/search/${encodeURIComponent(selectedLoc.searchQuery)}`;

  const handleSelectLocation = (loc) => {
    setUserCoords(null);
    setSelectedLoc(loc);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Trình duyệt của bạn không hỗ trợ định vị GPS.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setZoom(16);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setUserCoords(null);
        setZoom(16);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleToggleFullscreen = () => {
    const el = mapWrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div className="bdx-page">
      {/* ── MẠNG LƯỚI ĐIỆN NEON & CHẤM NHỎ NHẤP NHÁY ── */}
      <HomePowerGridBg variant="dark" />
      <div className="bdx-ambient-grid" aria-hidden="true">
        <span className="bdx-beam bdx-beam--1" />
        <span className="bdx-beam bdx-beam--2" />
        <span className="bdx-spark bdx-spark--1" />
        <span className="bdx-spark bdx-spark--2" />
        <span className="bdx-spark bdx-spark--3" />
        <span className="bdx-spark bdx-spark--4" />
      </div>

      {/* ── 1. HEADER & BANNER CẢNH QUAN DIGITAL ENERGY ── */}
      <header className="bdx-banner">
        <div className="bdx-banner-bg" aria-hidden="true" />
        <div className="bdx-banner-beam" aria-hidden="true" />

        <div className="bdx-banner-inner">
          {/* Tiêu đề chính Banner (không Quốc huy, không UBND xã) */}
          <div className="bdx-banner-title-row">
            <div className="bdx-pin-orb" aria-hidden="true">
              <MapPin size={28} strokeWidth={2.4} />
            </div>
            <div>
              <p className="bdx-banner-kicker">Bản đồ Hành chính &amp; Cảnh quan</p>
              <h1 className="bdx-banner-title">Xã Đắk Pxi</h1>
              <p className="bdx-banner-sub">
                <span className="bdx-sub-line" />
                <span>Khám phá · Tra cứu · Kết nối</span>
                <span className="bdx-sub-line" />
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. BỐ CỤC CHÍNH: SIDEBAR | GOOGLE MAPS RỘNG ── */}
      <div className={`bdx-workspace ${sidebarCollapsed ? 'is-sb-collapsed' : ''}`}>
        {/* ── CỘT TRÁI: SIDEBAR DANH MỤC ── */}
        <aside className={`bdx-sidebar ${sidebarCollapsed ? 'is-collapsed' : ''}`} aria-label="Danh mục bản đồ">
          <div className="bdx-sb-header">
            <button
              type="button"
              className="bdx-sb-title-btn"
              onClick={() => setCatListOpen((v) => !v)}
            >
              <span className="bdx-sb-grid-icon"><LayoutGrid size={17} /></span>
              {!sidebarCollapsed && <span>Danh mục</span>}
              {!sidebarCollapsed && (catListOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />)}
            </button>

            <button
              type="button"
              className="bdx-sb-collapse-btn"
              onClick={() => setSidebarCollapsed((v) => !v)}
              title={sidebarCollapsed ? 'Mở rộng Sidebar' : 'Thu gọn Sidebar'}
              aria-label={sidebarCollapsed ? 'Mở rộng Sidebar' : 'Thu gọn Sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
          </div>

          {catListOpen && (
            <div className="bdx-cat-list">
              {SIDEBAR_CATEGORIES.map(({ id, label, Icon }) => {
                const isActive = activeCat === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`bdx-cat-item ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveCat(id)}
                    title={label}
                  >
                    <span className="bdx-cat-icon"><Icon size={17} /></span>
                    {!sidebarCollapsed && <span className="bdx-cat-label">{label}</span>}
                    {!sidebarCollapsed && isActive && <ChevronRight size={15} className="bdx-cat-arrow" />}
                  </button>
                );
              })}
            </div>
          )}

          {!sidebarCollapsed && (
            <>
              <div className="bdx-sb-divider" />

              {/* Tìm kiếm địa điểm thật */}
              <div className="bdx-loc-search">
                <Search size={15} className="bdx-loc-search-icon" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm nhanh địa điểm..."
                  aria-label="Tìm nhanh địa điểm"
                />
                {searchTerm && (
                  <button type="button" onClick={() => setSearchTerm('')} aria-label="Xóa tìm kiếm">
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Danh sách 12 địa điểm thật */}
              <div className="bdx-loc-list">
                {filteredLocations.map((loc) => {
                  const isSel = selectedLoc.id === loc.id && !userCoords;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      className={`bdx-loc-row ${isSel ? 'is-selected' : ''}`}
                      onClick={() => handleSelectLocation(loc)}
                    >
                      <MapPin size={14} className="bdx-loc-pin" />
                      <span className="bdx-loc-name">{loc.name}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </aside>

        {/* ── CỘT GIỮA: BẢN ĐỒ GOOGLE MAPS THẬT ── */}
        <section className="bdx-map-panel" ref={mapWrapRef} aria-label="Bản đồ Google Maps xã Đắk Pxi">
          {/* Thanh điều khiển kính mờ phía trên bản đồ */}
          <div className="bdx-map-topbar">
            <div className="bdx-map-mode-group">
              <button
                type="button"
                className={`bdx-map-tab ${mapType === 'm' ? 'is-active' : ''}`}
                onClick={() => setMapType('m')}
              >
                <Map size={15} />
                <span>Bản đồ xã Đăk Pxi</span>
              </button>
              <button
                type="button"
                className={`bdx-map-tab ${mapType === 'k' ? 'is-active' : ''}`}
                onClick={() => setMapType('k')}
              >
                <Layers size={15} />
                <span>Vệ tinh</span>
              </button>
            </div>

            <div className="bdx-map-top-right">
              <a
                href={directMapUrl}
                target="_blank"
                rel="noreferrer"
                className="bdx-direct-pill"
                title="Mở chỉ đường trên Google Maps"
              >
                <Navigation size={14} />
                <span>Chỉ đường</span>
                <ExternalLink size={12} />
              </a>

              <button
                type="button"
                className="bdx-map-icon-btn"
                onClick={handleToggleFullscreen}
                title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                aria-label="Toàn màn hình bản đồ"
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            </div>
          </div>

          {/* Khung Google Maps nhúng thật + các nút Zoom / Định vị nổi */}
          <div className="bdx-map-stage">
            {/* Nút Zoom + / − và Reset vị trí bên trái */}
            <div className="bdx-map-controls-left">
              <button
                type="button"
                className="bdx-ctrl-btn"
                onClick={() => setZoom((z) => Math.min(19, z + 1))}
                title="Phóng to"
                aria-label="Phóng to bản đồ"
              >
                <Plus size={18} />
              </button>
              <button
                type="button"
                className="bdx-ctrl-btn"
                onClick={() => setZoom((z) => Math.max(12, z - 1))}
                title="Thu nhỏ"
                aria-label="Thu nhỏ bản đồ"
              >
                <Minus size={18} />
              </button>
              <button
                type="button"
                className="bdx-ctrl-btn bdx-ctrl-btn--glow"
                onClick={() => {
                  setUserCoords(null);
                  setZoom(16);
                }}
                title="Về vị trí đang chọn"
                aria-label="Về vị trí đang chọn"
              >
                <Crosshair size={18} />
              </button>
            </div>

            {/* Thẻ tên địa điểm đang xem gọn ở góc dưới trái */}
            <div className="bdx-selected-pill">
              <Sparkles size={14} className="bdx-sel-spark" />
              <div className="bdx-sel-texts">
                <strong>{userCoords ? 'Vị trí hiện tại của bạn' : selectedLoc.name}</strong>
                <span>{userCoords ? `${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}` : selectedLoc.address}</span>
              </div>
            </div>

            {/* Nút Định vị hiện tại góc dưới phải */}
            <button
              type="button"
              className={`bdx-locate-btn ${locating ? 'is-loading' : ''}`}
              onClick={handleLocateMe}
            >
              <Navigation size={15} />
              <span>{locating ? 'Đang định vị...' : 'Định vị hiện tại'}</span>
            </button>

            <iframe
              key={`${selectedLoc.id}-${mapType}-${zoom}-${userCoords ? `${userCoords.lat},${userCoords.lng}` : 'loc'}`}
              className="bdx-map-iframe"
              src={getMapEmbedUrl()}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={selectedLoc.name}
            />
          </div>
        </section>
      </div>

      {/* ── 3. FOOTER DIGITAL ENERGY — ĐẮK PXI PHÁT TRIỂN BỀN VỮNG ── */}
      <footer className="bdx-footer">
        <div className="bdx-footer-beam" aria-hidden="true" />
        <div className="bdx-footer-inner">
          <div className="bdx-footer-badge">
            <Leaf size={16} />
            <span>Đắk Pxi – Phát triển bền vững</span>
          </div>

          <svg className="bdx-skyline" viewBox="0 0 600 54" fill="none" aria-hidden="true">
            <path
              d="M0 52 L60 28 L125 46 L195 16 L265 44 L310 34 L340 46 L340 24 H358 V46 H370 V14 H392 V46 H406 V28 H426 V46 L485 20 L550 42 L600 30 V54 H0 Z"
              fill="url(#bdxSkyGrad)"
              opacity="0.72"
            />
            <defs>
              <linearGradient id="bdxSkyGrad" x1="0" y1="0" x2="600" y2="0">
                <stop offset="0%" stopColor="#087BFF" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#00BFFF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#087BFF" stopOpacity="0.3" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </footer>
    </div>
  );
}
