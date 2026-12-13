import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  HeartPulse,
  LayoutGrid,
  List,
  Megaphone,
  Music,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Sprout,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import HomePowerGridBg from '../components/HomePowerGridBg';
import { getApiUrl, getBackendServerUrl, useRealtimeSync } from '../utils/apiConfig';
import './Thuvienanh.css';

const CATEGORIES = [
  { id: 'Tất cả', label: 'Tất cả', Icon: Sparkles, color: '#22d3ee' },
  { id: 'Tin tức & Chỉ đạo', label: 'Tin tức & Chỉ đạo', Icon: Megaphone, color: '#f472b6' },
  { id: 'BHYT & Y tế', label: 'BHYT & Y tế', Icon: HeartPulse, color: '#34d399' },
  { id: 'An toàn & Cảnh báo', label: 'An toàn & Cảnh báo', Icon: ShieldAlert, color: '#60a5fa' },
  { id: 'Nông nghiệp & Đời sống', label: 'Nông nghiệp & Đời sống', Icon: Sprout, color: '#facc15' },
  { id: 'Văn hóa & Thể thao', label: 'Văn hóa & Thể thao', Icon: Music, color: '#c084fc' },
];

const normalizeCategory = (raw = '') => {
  const s = String(raw).toLowerCase();
  if (s.includes('bhyt') || s.includes('y tế')) return 'BHYT & Y tế';
  if (s.includes('an toàn') || s.includes('cảnh báo') || s.includes('an-toan')) return 'An toàn & Cảnh báo';
  if (s.includes('nông nghiệp') || s.includes('đời sống')) return 'Nông nghiệp & Đời sống';
  if (s.includes('văn hóa') || s.includes('thể thao')) return 'Văn hóa & Thể thao';
  return 'Tin tức & Chỉ đạo';
};

const parseViDate = (dateStr = '') => {
  const parts = String(dateStr).split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts.map(Number);
    if (!Number.isNaN(d) && !Number.isNaN(m) && !Number.isNaN(y)) {
      return new Date(y, m - 1, d).getTime();
    }
  }
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? 0 : parsed;
};

/* ─────────────────────────────────────────────────────────────
   DANH SÁCH BÀI VIẾT QUAN TRỌNG VÀ HÌNH ẢNH MINH HỌA XÃ ĐĂK PXI
   (Giữ nguyên 100% dữ liệu bài viết & hình ảnh hiện có)
   ───────────────────────────────────────────────────────────── */
const HARDCODED_ARTICLE_PHOTOS = [
  {
    id: 'post-1',
    articleId: '1',
    url: '/images/thuvien/giai-bong-da-dak-pxi.jpg',
    title: 'Giải bóng đá nam 07 người xã Đăk Pxi năm 2026: Sôi nổi, đoàn kết và nâng cao sức khỏe cộng đồng',
    danh_muc: 'Văn hóa & Thể thao',
    unit: 'UBND Xã Đăk Pxi',
    date: '22/07/2026',
    summary: 'Giải bóng đá nam 07 người xã Đăk Pxi năm 2026 khép lại thành công rực rỡ, lan tỏa phong trào rèn luyện thể thao và tinh thần đoàn kết giữa các thôn bản.',
    content: `Giải bóng đá nam 07 người xã Đăk Pxi năm 2026 do UBND xã Đăk Pxi tổ chức đã thu hút đông đảo vận động viên trẻ và bà con nhân dân đến cổ vũ nhiệt tình.

Kết thúc giải đấu, Ban Tổ chức đã trao Cúp vô địch, cờ Giải Nhất cùng huy chương cho đội xuất sắc nhất, góp phần thúc đẩy phong trào rèn luyện thân thể theo gương Bác Hồ vĩ đại trên địa bàn xã.`,
  },
  {
    id: 'post-2',
    articleId: '2',
    url: '/images/thuvien/le-hoi-cay-neu.jpg',
    title: 'Bà con xã Đăk Pxi hân hoan dựng cây nêu truyền thống trong ngày hội văn hóa cộng đồng',
    danh_muc: 'Văn hóa & Thể thao',
    unit: 'Phòng Văn hóa - Xã hội UBND Xã Đăk Pxi',
    date: '20/07/2026',
    summary: 'Đông đảo bà con nhân dân và thanh niên xã Đăk Pxi cùng chung tay dựng cây nêu truyền thống, gìn giữ nét đẹp bản sắc văn hóa buôn làng.',
    content: `Trong không khí rộn ràng của ngày hội văn hóa buôn làng năm 2026, bà con nhân dân các thôn xã Đăk Pxi đã cùng nhau chuẩn bị và thực hiện nghi lễ dựng cây nêu truyền thống.

Hoạt động không chỉ tạo nên không khí vui tươi, phấn khởi mà còn góp phần bảo tồn, phát huy giá trị văn hóa đặc sắc và thắt chặt tình đoàn kết giữa các thế hệ trên địa bàn xã.`,
  },
  {
    id: 'post-3',
    articleId: '3',
    url: '/images/thuvien/kham-suc-khoe-bhyt.png',
    title: 'Trạm Y tế xã Đăk Pxi triển khai khám sức khỏe định kỳ và rà soát cấp mới thẻ BHYT cho người dân',
    danh_muc: 'BHYT & Y tế',
    unit: 'Trạm Y tế Xã Đăk Pxi',
    date: '21/07/2026',
    summary: 'Đội ngũ y bác sĩ tận tình thăm khám, chăm sóc sức khỏe ban đầu cho người cao tuổi và hỗ trợ rà soát quyền lợi thẻ BHYT cho bà con.',
    content: `Trạm Y tế xã Đăk Pxi phối hợp cùng Phòng Văn hóa - Xã hội tổ chức đợt khám sức khỏe định kỳ, tư vấn phòng bệnh cho người cao tuổi và bà con nhân dân các thôn trên địa bàn.

Đồng thời, đơn vị tiến hành rà soát, hỗ trợ cấp đổi thẻ BHYT có mã quyền lợi 100% cho người dân thuộc hộ nghèo, cận nghèo và các đối tượng chính sách năm 2026.`,
  },
  {
    id: 'post-4',
    articleId: '4',
    url: '/images/thuvien/tuyen-truyen-an-toan.jpg',
    title: 'Công an xã Đăk Pxi tổ chức tuyên truyền pháp luật, đảm bảo an ninh trật tự và an toàn cho bà con',
    danh_muc: 'An toàn & Cảnh báo',
    unit: 'Công an Xã Đăk Pxi',
    date: '19/07/2026',
    summary: 'Buổi tuyên truyền thu hút đông đảo bà con tham gia nhằm nâng cao cảnh giác phòng chống lừa đảo, tệ nạn xã hội và đảm bảo an toàn giao thông.',
    content: `Lực lượng Công an xã Đăk Pxi đã trực tiếp xuống cơ sở tổ chức buổi tuyên truyền phổ biến giáo dục pháp luật, cảnh báo các thủ đoạn lừa đảo qua mạng và hướng dẫn kỹ năng đảm bảo an ninh trật tự tại thôn bản.

Hoạt động giúp bà con nắm vững quy định pháp luật, nâng cao ý thức tự phòng ngừa, góp phần xây dựng địa bàn xã Đăk Pxi bình yên, an toàn.`,
  },
  {
    id: 'post-5',
    articleId: '5',
    url: '/images/thuvien/nong-nghiep-ca-phe.jpg',
    title: 'Hỗ trợ nông dân Đăk Pxi chăm sóc vườn cà phê năng suất cao và phát triển kinh tế hộ gia đình',
    danh_muc: 'Nông nghiệp & Đời sống',
    unit: 'Bộ phận Nông nghiệp & Phát triển Nông thôn',
    date: '18/07/2026',
    summary: 'Cán bộ chuyên môn trực tiếp thăm vườn, hướng dẫn kỹ thuật chăm sóc cây cà phê và phòng trừ sâu bệnh giúp bà con nâng cao thu nhập.',
    content: `Bộ phận Nông nghiệp xã Đăk Pxi phối hợp cùng các thôn tổ chức kiểm tra thực tế vườn cây, hướng dẫn bà con kỹ thuật tỉa cành, bón phân và phòng trừ sâu bệnh cho cây cà phê vụ mùa năm 2026.

Bên cạnh đó, bảng giá nông sản Đăk Pxi được cập nhật thường xuyên trên cổng thông tin điện tử của xã giúp bà con chủ động theo dõi thị trường.`,
  },
  {
    id: 'post-6',
    articleId: '6',
    url: '/images/thuvien/khoi-cong-nha-o.jpg',
    title: 'Lễ khởi công xây dựng nhà ở nghĩa tình hỗ trợ gia đình bà Y Ri tại xã Đăk Pxi',
    danh_muc: 'Tin tức & Chỉ đạo',
    unit: 'UBND Xã Đăk Pxi & Công an Tỉnh',
    date: '16/07/2026',
    summary: 'Cán bộ chiến sĩ Công an cùng chính quyền địa phương và bà con chung tay đào móng khởi công xây dựng mái ấm nghĩa tình cho hộ gia đình bà Y Ri.',
    content: `Hưởng ứng phong trào xóa nhà tạm, nhà dột nát và chăm lo an sinh xã hội năm 2026, lực lượng Công an phối hợp cùng chính quyền xã Đăk Pxi đã tổ chức Lễ khởi công xây dựng nhà ở cho gia đình bà Y Ri.

Cán bộ, chiến sĩ đã trực tiếp tham gia ngày công đào móng, vận chuyển vật liệu cùng bà con trong thôn, thể hiện tinh thần tương thân tương ái và trách nhiệm vì nhân dân phục vụ.`,
  },
  {
    id: 'post-7',
    articleId: '7',
    url: '/images/thuvien/kham-benh-tram-y-te.jpg',
    title: 'Tổ chức khám sàng lọc, xét nghiệm sức khỏe miễn phí cho người cao tuổi và bà con xã Đăk Pxi',
    danh_muc: 'BHYT & Y tế',
    unit: 'Trạm Y tế Xã Đăk Pxi',
    date: '21/07/2026',
    summary: 'Các y bác sĩ Trạm Y tế xã Đăk Pxi tiếp đón, ghi nhận hồ sơ khám sàng lọc và lấy mẫu xét nghiệm sức khỏe cho người cao tuổi và bà con nhân dân.',
    content: `Tại Trạm Y tế xã Đăk Pxi, đông đảo bà con nhân dân và người cao tuổi đã đến tham gia chương trình khám sàng lọc, lấy mẫu xét nghiệm và tư vấn chăm sóc sức khỏe ban đầu.

Đội ngũ nhân viên y tế hướng dẫn chu đáo từng khâu đăng ký, kiểm tra thẻ BHYT và lập hồ sơ theo dõi sức khỏe điện tử cho người dân địa phương.`,
  },
];

const PAGE_SIZE = 8;

export default function ThuVienAnh() {
  const [filter, setFilter] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [page, setPage] = useState(1);
  const [anhPhongTo, setAnhPhongTo] = useState(null);
  const [articlesList, setArticlesList] = useState(HARDCODED_ARTICLE_PHOTOS);
  const [speaking, setSpeaking] = useState(false);

  // Đồng bộ trực tiếp danh sách tư liệu từ MongoDB (/api/v1/media/public) + Realtime
  const fetchSyncedGallery = useCallback(async () => {
    const apiBase = getApiUrl();
    const serverOrigin = getBackendServerUrl();

    try {
      const mediaRes = await axios.get(`${apiBase}/media/public`, { timeout: 8000 });
      if (mediaRes.data?.success && Array.isArray(mediaRes.data.data)) {
        const localByUrl = new Map(HARDCODED_ARTICLE_PHOTOS.map((p) => [p.url, p]));
        const dbPhotos = mediaRes.data.data.map((item) => {
          const fallbackMeta = localByUrl.get(item.url);
          const resolvedUrl =
            item.url && item.url.startsWith('/uploads')
              ? `${serverOrigin}${item.url}`
              : item.url || '/images/thuvien/giai-bong-da-dak-pxi.jpg';

          return {
            id: item._id,
            mediaId: item._id,
            articleId: fallbackMeta?.articleId || item._id,
            url: resolvedUrl,
            title: item.title || fallbackMeta?.title || 'Tư liệu truyền thông xã Đăk Pxi',
            danh_muc: normalizeCategory(item.category),
            unit: fallbackMeta?.unit || 'Chuyên trang Văn hóa - Xã hội Đăk Pxi',
            date: item.createdAt
              ? new Date(item.createdAt).toLocaleDateString('vi-VN')
              : fallbackMeta?.date || '2026',
            summary: item.description || fallbackMeta?.summary || item.title,
            content: fallbackMeta?.content || item.description || item.title,
            views: item.views || 0,
          };
        });
        setArticlesList(dbPhotos);
        return;
      }
    } catch {
      // Fallback sang /bai-viet hoặc dữ liệu mặc định nếu backend chưa phản hồi
    }

    try {
      const res = await axios.get(`${apiBase}/bai-viet`, { timeout: 6000 });
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        const apiPhotos = res.data
          .filter((item) => item.anh_dai_dien)
          .map((item, idx) => ({
            id: `api-post-${item._id || idx}`,
            articleId: item._id,
            url: item.anh_dai_dien.startsWith('http')
              ? item.anh_dai_dien
              : `${serverOrigin}${item.anh_dai_dien}`,
            title: item.tieu_de || 'Bài viết quan trọng xã Đăk Pxi',
            danh_muc: normalizeCategory(item.danh_muc),
            unit: item.tac_gia || 'Chuyên trang Văn hóa - Xã hội Đăk Pxi',
            date: item.createdAt
              ? new Date(item.createdAt).toLocaleDateString('vi-VN')
              : '2026',
            summary: item.mo_ta || item.tieu_de,
            content: item.noi_dung || item.mo_ta || item.tieu_de,
          }));
        if (apiPhotos.length > 0) {
          setArticlesList([...apiPhotos, ...HARDCODED_ARTICLE_PHOTOS]);
        }
      }
    } catch {
      // Giữ HARDCODED_ARTICLE_PHOTOS
    }
  }, []);

  useEffect(() => {
    fetchSyncedGallery();
  }, [fetchSyncedGallery]);

  // Tự động cập nhật ngay khi Admin thêm, sửa, tạm ẩn hoặc xóa ảnh
  useRealtimeSync('media', fetchSyncedGallery);

  // Ghi nhận lượt xem thực tế (USER → ADMIN) mỗi khi người dân mở xem ảnh
  useEffect(() => {
    if (!anhPhongTo?.mediaId) return;
    const apiBase = getApiUrl();
    axios.post(`${apiBase}/media/public/${anhPhongTo.mediaId}/view`).catch(() => {});
  }, [anhPhongTo?.mediaId]);

  // Đóng Lightbox bằng phím ESC + tắt TTS khi đóng popup
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAnhPhongTo(null);
      }
    };
    if (anhPhongTo) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
    };
  }, [anhPhongTo]);

  // Bộ đếm số bài viết theo từng danh mục (cập nhật theo từ khóa tìm kiếm)
  const searchMatchedArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return articlesList;
    return articlesList.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.danh_muc.toLowerCase().includes(q) ||
        a.unit.toLowerCase().includes(q)
    );
  }, [articlesList, search]);

  const categoryCounts = useMemo(() => {
    const counts = { 'Tất cả': searchMatchedArticles.length };
    CATEGORIES.forEach((c) => {
      if (c.id !== 'Tất cả') counts[c.id] = 0;
    });
    searchMatchedArticles.forEach((item) => {
      const key = normalizeCategory(item.danh_muc);
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [searchMatchedArticles]);

  // Lọc theo danh mục + sắp xếp
  const filteredAndSorted = useMemo(() => {
    const byCat =
      filter === 'Tất cả'
        ? searchMatchedArticles
        : searchMatchedArticles.filter((a) => normalizeCategory(a.danh_muc) === filter);

    return [...byCat].sort((a, b) => {
      const diff = parseViDate(b.date) - parseViDate(a.date);
      return sortBy === 'newest' ? diff : -diff;
    });
  }, [searchMatchedArticles, filter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const handleSelectCategory = (catId) => {
    setFilter(catId);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setPage(1);
  };

  const handleToggleSpeak = (item) => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = `Bài viết: ${item.title}. Đơn vị ban hành: ${item.unit}. Tóm tắt nội dung quan trọng: ${item.summary}. Chi tiết: ${item.content}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const handleDownload = async (url, title) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${title.slice(0, 30)}.jpg`;
      a.click();
    } catch {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="tvs-page">
      {/* Mạng lưới điện & chấm nhỏ nhấp nháy khắp giao diện */}
      <HomePowerGridBg variant="dark" />
      {/* Hiệu ứng ánh sáng nền Ambient Glow */}
      <div className="tvs-ambient" aria-hidden="true">
        <span className="tvs-glow tvs-glow--purple" />
        <span className="tvs-glow tvs-glow--cyan" />
      </div>

      <div className="tvs-layout">
        {/* ── SIDEBAR TRÁI (280px Desktop, Horizontal Scroll Mobile) ── */}
        <aside className="tvs-sidebar" aria-label="Danh mục thư viện số">
          <div className="tvs-brand">
            <h1 className="tvs-brand-title">THƯ VIỆN SỐ</h1>
            <p className="tvs-brand-sub">Xã Đăk Pxi</p>
          </div>

          <nav className="tvs-cat-nav" aria-label="Lọc theo danh mục">
            {CATEGORIES.map(({ id, label, Icon, color }) => {
              const isActive = filter === id;
              const count = categoryCounts[id] ?? 0;
              return (
                <button
                  key={id}
                  type="button"
                  className={`tvs-cat-pill ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleSelectCategory(id)}
                >
                  <span className="tvs-cat-left">
                    <span
                      className="tvs-cat-icon"
                      style={!isActive ? { color } : undefined}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="tvs-cat-name">{label}</span>
                  </span>
                  <span className="tvs-cat-count">{count}</span>
                </button>
              );
            })}
          </nav>

          {/* Hộp điều khiển đáy Sidebar: Sắp xếp + Phân trang */}
          <div className="tvs-sidebar-footer">
            <div className="tvs-sf-row">
              <label htmlFor="tvs-sb-sort" className="tvs-sf-label">
                Sắp xếp
              </label>
              <select
                id="tvs-sb-sort"
                className="tvs-select tvs-select--compact"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
              </select>
            </div>

            <div className="tvs-pagination" aria-label="Chuyển trang">
              <button
                type="button"
                className="tvs-page-btn"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Trang trước"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="tvs-page-dots">
                {Array.from({ length: totalPages }, (_, idx) => {
                  const pNum = idx + 1;
                  return (
                    <button
                      key={pNum}
                      type="button"
                      className={`tvs-page-dot ${safePage === pNum ? 'is-active' : ''}`}
                      onClick={() => setPage(pNum)}
                      aria-label={`Trang ${pNum}`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                className="tvs-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Trang sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </aside>

        {/* ── KHU VỰC NỘI DUNG CHÍNH BÊN PHẢI ── */}
        <section className="tvs-main">
          {/* 1. Thanh công cụ trên cùng (Command Bar) */}
          <div className="tvs-command-bar">
            <div className="tvs-search-box">
              <Search size={18} className="tvs-search-icon" />
              <input
                type="text"
                className="tvs-search-input"
                placeholder="Tìm kiếm bài viết, hình ảnh..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Tìm kiếm bài viết, hình ảnh"
              />
              {search && (
                <button
                  type="button"
                  className="tvs-search-clear"
                  onClick={() => handleSearchChange('')}
                  aria-label="Xóa từ khóa"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="tvs-command-actions">
              <div className="tvs-view-toggle" role="group" aria-label="Chế độ hiển thị">
                <button
                  type="button"
                  className={`tvs-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Xem dạng lưới Bento"
                  aria-label="Xem dạng lưới"
                >
                  <LayoutGrid size={17} />
                </button>
                <button
                  type="button"
                  className={`tvs-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="Xem dạng danh sách"
                  aria-label="Xem dạng danh sách"
                >
                  <List size={17} />
                </button>
              </div>

              <select
                className="tvs-select"
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                aria-label="Sắp xếp bài viết"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
              </select>
            </div>
          </div>

          {/* 2. Thanh thông tin phụ (Status Bar) */}
          <div className="tvs-status-bar">
            <span className="tvs-status-left">
              📷 Hiển thị <strong className="tvs-status-count">{filteredAndSorted.length}</strong> bài viết &amp; hình ảnh quan trọng
            </span>
            <span className="tvs-status-right">
              💡 Nhấn vào ảnh bất kỳ để xem chi tiết
            </span>
          </div>

          {/* 3. Lưới Bento Grid hoặc Chế độ Danh sách */}
          {visibleItems.length > 0 ? (
            <div className={viewMode === 'grid' ? 'tvs-bento-grid' : 'tvs-list-view'}>
              {visibleItems.map((item, idx) => {
                const isFeatured = viewMode === 'grid' && safePage === 1 && idx === 0;
                const catLabel = normalizeCategory(item.danh_muc);
                return (
                  <article
                    key={item.id}
                    className={`tvs-card ${isFeatured ? 'is-featured' : ''} ${
                      viewMode === 'list' ? 'is-list' : ''
                    }`}
                    onClick={() => setAnhPhongTo(item)}
                  >
                    <div className="tvs-card-media">
                      <img
                        src={item.url}
                        alt={item.title}
                        className="tvs-card-img"
                        loading="lazy"
                      />
                      <span className="tvs-card-cat-badge">{catLabel}</span>
                      {isFeatured && <span className="tvs-featured-badge">Nổi bật</span>}
                    </div>

                    <div className="tvs-card-body">
                      <h2 className="tvs-card-title">{item.title}</h2>
                      {viewMode === 'list' && (
                        <p className="tvs-card-summary">{item.summary}</p>
                      )}
                      <div className="tvs-card-meta">
                        <span>
                          <Building2 size={13} />
                          {item.unit}
                        </span>
                        <span>
                          <Calendar size={13} />
                          {item.date}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="tvs-empty">
              <div className="tvs-empty-icon">
                <Search size={30} />
              </div>
              <h3>Không tìm thấy bài viết hoặc hình ảnh phù hợp</h3>
              <p>Hãy thử từ khóa khác hoặc đặt lại bộ lọc để xem toàn bộ Thư viện số xã Đăk Pxi.</p>
              <button
                type="button"
                className="tvs-reset-btn"
                onClick={() => {
                  setFilter('Tất cả');
                  setSearch('');
                  setPage(1);
                }}
              >
                <RotateCcw size={16} />
                <span>Xem tất cả thư viện</span>
              </button>
            </div>
          )}
        </section>
      </div>

      {/* ── LIGHTBOX MODAL KÍNH MỜ TỐI ── */}
      {anhPhongTo && (
        <div
          className="tvs-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={anhPhongTo.title}
          onClick={() => setAnhPhongTo(null)}
        >
          <div className="tvs-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="tvs-modal-close"
              onClick={() => setAnhPhongTo(null)}
              aria-label="Đóng cửa sổ"
            >
              <X size={20} />
            </button>

            <div className="tvs-modal-grid">
              <div className="tvs-modal-media">
                <img
                  src={anhPhongTo.url}
                  alt={anhPhongTo.title}
                  className="tvs-modal-img"
                />
                <div className="tvs-modal-caption">
                  Hình ảnh hoạt động chính thức tại Xã Đăk Pxi
                </div>
              </div>

              <div className="tvs-modal-content">
                <div className="tvs-modal-badges">
                  <span className="tvs-modal-cat">
                    {normalizeCategory(anhPhongTo.danh_muc)}
                  </span>
                  <span className="tvs-modal-date">
                    <Calendar size={14} />
                    {anhPhongTo.date}
                  </span>
                </div>

                <h2 className="tvs-modal-title">{anhPhongTo.title}</h2>
                <div className="tvs-modal-unit">
                  <Building2 size={15} />
                  <span>{anhPhongTo.unit}</span>
                </div>

                <div className="tvs-modal-article">
                  <p className="tvs-modal-summary">{anhPhongTo.summary}</p>
                  <div className="tvs-modal-paragraphs">
                    {anhPhongTo.content.split('\n\n').map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </div>

                <div className="tvs-modal-actions">
                  <button
                    type="button"
                    className={`tvs-modal-btn tvs-modal-btn--speak ${speaking ? 'is-speaking' : ''}`}
                    onClick={() => handleToggleSpeak(anhPhongTo)}
                  >
                    {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
                    <span>{speaking ? 'Dừng đọc' : 'Nghe đọc nội dung'}</span>
                  </button>

                  <button
                    type="button"
                    className="tvs-modal-btn tvs-modal-btn--save"
                    onClick={() => handleDownload(anhPhongTo.url, anhPhongTo.title)}
                  >
                    <Download size={16} />
                    <span>Lưu ảnh</span>
                  </button>

                  <button
                    type="button"
                    className="tvs-modal-btn tvs-modal-btn--ghost"
                    onClick={() => setAnhPhongTo(null)}
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
