import { ArrowRight, FileText, PlayCircle, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCatalogProcedures } from '../utils/procedureUtils';
import './HomeHero.css';

const QUICK_TOPICS = [
  { label: 'Đăng ký khai sinh', path: '/thu-tuc-hanh-chinh?q=khai+sinh', tag: 'Thủ tục', keywords: 'khai sinh tre em ho tich' },
  { label: 'Hướng dẫn BHYT', path: '/huong-dan-bhxh', tag: 'Chuyên mục', keywords: 'bhyt bao hiem y te the bhxh tra cuu' },
  { label: 'Cài đặt VNeID mức 2', path: '/huong-dan-vneid', tag: 'Chuyên mục', keywords: 'vneid dinh danh dien tu cccd muc 2' },
  { label: 'Đăng ký kết hôn', path: '/thu-tuc-hanh-chinh?q=kết+hôn', tag: 'Thủ tục', keywords: 'ket hon giay xac nhan tinh trang hon nhan' },
  { label: 'Thủ tục đất đai / Sổ đỏ', path: '/thu-tuc-hanh-chinh?q=đất+đai', tag: 'Thủ tục', keywords: 'dat dai so do giay chung nhan quyen su dung dat' },
  { label: 'Khảo sát trực tuyến', path: '/khao-sat', tag: 'Tiện ích', keywords: 'khao sat lay y kien nguoi dan' },
  { label: 'Phòng chống lừa đảo', path: '/phong-chong-lua-dao', tag: 'Chuyên mục', keywords: 'lua dao mang gia danh an ninh mang' },
  { label: 'An toàn giao thông', path: '/an-toan-giao-thong', tag: 'Chuyên mục', keywords: 'an toan giao thong mu bao hiem xe may' },
  { label: 'Kênh Video hướng dẫn', path: '/video', tag: 'Video', keywords: 'video clip huong dan tuyen truyen' },
  { label: 'Tất cả 417 thủ tục', path: '/thu-tuc-hanh-chinh', tag: 'Dịch vụ công', keywords: 'thu tuc hanh chinh dich vu cong 417' },
];

function stripAccents(str = '') {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export default function HomeHero() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [openDrop, setOpenDrop] = useState(false);
  const searchWrapRef = useRef(null);
  const inputRef = useRef(null);

  const allProcedures = useMemo(() => {
    try {
      return getCatalogProcedures() || [];
    } catch {
      return [];
    }
  }, []);

  // Đóng dropdown khi bấm ra ngoài hoặc nhấn Escape
  useEffect(() => {
    const onDocClick = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setOpenDrop(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenDrop(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const searchResults = useMemo(() => {
    const norm = stripAccents(q);
    if (!norm) return [];

    const matchedTopics = QUICK_TOPICS.filter(
      (t) => stripAccents(t.label).includes(norm) || stripAccents(t.keywords).includes(norm)
    )
      .slice(0, 3)
      .map((t) => ({
        id: `topic-${t.path}`,
        title: t.label,
        badge: t.tag,
        path: t.path,
        isTopic: true,
      }));

    const matchedProcs = allProcedures
      .filter((p) => {
        const hay = stripAccents(`${p.title || ''} ${p.code || ''} ${p.group_name || ''} ${p.summary || ''}`);
        return hay.includes(norm);
      })
      .slice(0, 6)
      .map((p) => ({
        id: `proc-${p.id || p.code}`,
        title: p.title,
        badge: p.group_name || 'Thủ tục hành chính',
        path: `/thu-tuc-hanh-chinh?q=${encodeURIComponent(p.title)}`,
        isTopic: false,
      }));

    return [...matchedTopics, ...matchedProcs].slice(0, 7);
  }, [q, allProcedures]);

  const goPath = (path) => {
    setOpenDrop(false);
    navigate(path);
  };

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) {
      inputRef.current?.focus();
      setOpenDrop(true);
      return;
    }

    // Nếu khớp chính xác với 1 chuyên mục nổi bật đầu tiên thì chuyển thẳng
    if (searchResults.length > 0 && searchResults[0].isTopic && searchResults.length <= 2) {
      goPath(searchResults[0].path);
      return;
    }

    setOpenDrop(false);
    navigate(`/thu-tuc-hanh-chinh?q=${encodeURIComponent(term)}`);
  };

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="hh-hero" aria-label="Ảnh bìa và tìm kiếm nhanh">
      <div className="hh-stage" aria-hidden="true">
        <div className="hh-bg" />
      </div>

      <div className="hh-inner">
        <div className="hh-copy">
          <div className="hh-cta-group">
            <button type="button" className="hh-cta" onClick={() => scrollToSection('truy-cap-nhanh')}>
              <span>Bắt đầu ngay</span> <ArrowRight size={18} />
            </button>
            <button type="button" className="hh-cta-glass" onClick={() => scrollToSection('video-huong-dan')}>
              <PlayCircle size={19} /> <span>Xem video hướng dẫn</span>
            </button>
          </div>
        </div>
      </div>

      <div className="hh-search-wrap" ref={searchWrapRef}>
        <form className="hh-search" onSubmit={submit} role="search">
          <Search size={19} className="hh-search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={q}
            onFocus={() => setOpenDrop(true)}
            onChange={(e) => {
              setQ(e.target.value);
              setOpenDrop(true);
            }}
            placeholder="Bạn cần làm giấy tờ, thủ tục gì hôm nay...?"
            aria-label="Tìm kiếm thủ tục"
            autoComplete="off"
          />
          {q && (
            <button
              type="button"
              className="hh-search-clear"
              onClick={() => {
                setQ('');
                inputRef.current?.focus();
              }}
              aria-label="Xóa từ khóa"
            >
              <X size={15} />
            </button>
          )}
          <button type="submit">Tìm kiếm</button>
        </form>

        {openDrop && (
          <div className="hh-search-dropdown" role="listbox" aria-label="Gợi ý tìm kiếm">
            {q.trim() ? (
              searchResults.length > 0 ? (
                <>
                  <div className="hh-drop-head">
                    <span>Kết quả phù hợp ({searchResults.length})</span>
                    <button
                      type="button"
                      className="hh-drop-all"
                      onClick={() => goPath(`/thu-tuc-hanh-chinh?q=${encodeURIComponent(q.trim())}`)}
                    >
                      Xem tất cả →
                    </button>
                  </div>
                  <div className="hh-drop-list">
                    {searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="hh-drop-item"
                        onClick={() => goPath(item.path)}
                      >
                        <span className="hh-drop-ico">
                          {item.isTopic ? <Sparkles size={14} /> : <FileText size={14} />}
                        </span>
                        <span className="hh-drop-text">
                          <strong>{item.title}</strong>
                          <small>{item.badge}</small>
                        </span>
                        <ArrowRight size={14} className="hh-drop-arr" />
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="hh-drop-empty">
                  <span>Không thấy kết quả trực tiếp cho "{q}".</span>
                  <button
                    type="button"
                    className="hh-drop-all"
                    onClick={() => goPath(`/thu-tuc-hanh-chinh?q=${encodeURIComponent(q.trim())}`)}
                  >
                    Tìm trong 417 thủ tục →
                  </button>
                </div>
              )
            ) : (
              <>
                <div className="hh-drop-head">
                  <span>Gợi ý tìm kiếm nhanh</span>
                </div>
                <div className="hh-drop-chips">
                  {QUICK_TOPICS.slice(0, 8).map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      className="hh-drop-chip"
                      onClick={() => goPath(item.path)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
