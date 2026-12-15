import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, ChevronDown, Film, Play, Sparkles, Volume2 } from 'lucide-react';
import { getApiUrl, useRealtimeSync } from '../utils/apiConfig';
import './HomeVideoShowcase.css';

const FALLBACK_VIDEOS = [
  {
    id: 'vid-hero',
    title: 'Giới thiệu Chuyên trang Văn hóa – Xã hội xã Đăk Pxi',
    desc: 'Gần dân – Hiểu dân – Vì dân. Chung tay xây dựng xã Đăk Pxi chuyển đổi số, văn minh và phát triển bền vững.',
    tag: 'Nổi bật',
    src: '/video/hero.mp4',
    poster: '/huong-dan/suckhoe_step2.jpg',
  },
  {
    id: 'vid-bhyt',
    title: 'Hướng dẫn tra cứu & sử dụng Bảo hiểm y tế trực tuyến',
    desc: 'Các bước kiểm tra giá trị thẻ BHYT, thời hạn sử dụng và quyền lợi khám chữa bệnh ngay trên điện thoại.',
    tag: 'BHYT',
    src: '/video/huongdan-bhyt.mp4',
    poster: '/huong-dan/suckhoe_step2.jpg',
  },
  {
    id: 'vid-khaisinh',
    title: 'Hướng dẫn thủ tục đăng ký khai sinh trực tuyến',
    desc: 'Quy trình chuẩn bị giấy tờ và nộp hồ sơ đăng ký khai sinh nhanh chóng, không cần đi lại nhiều lần.',
    tag: 'Thủ tục',
    src: '/video/huongdan-khai-sinh.mp4',
    poster: '/huong-dan/suckhoe_step2.jpg',
  },
  {
    id: 'vid-kethon',
    title: 'Hướng dẫn thủ tục đăng ký kết hôn tại xã',
    desc: 'Chi tiết thành phần hồ sơ, trình tự thực hiện và lưu ý khi đăng ký kết hôn trực tuyến.',
    tag: 'Thủ tục',
    src: '/video/huongdan-ket-hon.mp4',
    poster: '/huong-dan/suckhoe_step2.jpg',
  },
  {
    id: 'vid-sodo',
    title: 'Hướng dẫn thủ tục đất đai – Cấp đổi Sổ đỏ',
    desc: 'Thông tin cần biết về hồ sơ, quy trình tiếp nhận và trả kết quả thủ tục hành chính lĩnh vực đất đai.',
    tag: 'Đất đai',
    src: '/video/huongdan-so-do.mp4',
    poster: '/huong-dan/suckhoe_step2.jpg',
  },
  {
    id: 'vid-duoinuoc',
    title: 'Tuyên truyền kỹ năng phòng chống đuối nước',
    desc: 'Kỹ năng nhận biết nguy cơ và xử lý an toàn để bảo vệ trẻ em, học sinh và bà con mùa mưa lũ.',
    tag: 'Tuyên truyền',
    src: '/video/duoi_nuoc1.mp4',
    poster: '/huong-dan/suckhoe_step2.jpg',
  },
];

function getYouTubeEmbedUrl(url = '') {
  const m = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? `https://www.youtube.com/embed/${m[1]}?rel=0` : null;
}

export default function HomeVideoShowcase() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const viewedIdsRef = useRef(new Set());

  const [videos, setVideos] = useState(FALLBACK_VIDEOS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  const loadVideos = useCallback(async () => {
    try {
      const apiBase = getApiUrl();
      const res = await axios.get(`${apiBase}/videos/public?featured=true`, {
        timeout: 8000,
      });
      if (res.data?.success && Array.isArray(res.data.data)) {
        const synced = res.data.data.map((v) => ({
          id: v._id,
          _id: v._id,
          title: v.title,
          desc: v.desc || '',
          tag: v.tag || 'Tuyên truyền',
          src: v.src,
          poster: v.poster || '/huong-dan/suckhoe_step2.jpg',
        }));
        setVideos(synced);
        setActiveIndex((prev) => (prev >= synced.length ? 0 : prev));
      }
    } catch {
      // Giữ FALLBACK_VIDEOS nếu backend chưa sẵn sàng
    }
  }, []);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  // Đồng bộ Realtime ngay khi Admin thêm, sửa, tạm ẩn hoặc xóa video
  useRealtimeSync('videos', loadVideos);

  const current = videos[activeIndex] || videos[0];

  const trackView = (vid) => {
    if (!vid?._id || viewedIdsRef.current.has(vid._id)) return;
    viewedIdsRef.current.add(vid._id);
    axios.post(`${getApiUrl()}/videos/public/${vid._id}/view`).catch(() => {});
  };

  const handlePlayClick = () => {
    const el = videoRef.current;
    if (!el) return;
    el.play().catch(() => {});
  };

  const handleSelectVideo = (idx) => {
    setActiveIndex(idx);
    setIsPlaying(false);
    const chosen = videos[idx];
    if (chosen && getYouTubeEmbedUrl(chosen.src)) {
      trackView(chosen);
      return;
    }
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current.play().catch(() => {});
      }
    }, 60);
  };

  if (!current) return null;

  const ytEmbed = getYouTubeEmbedUrl(current.src);

  return (
    <section id="video-huong-dan" className="hvs-section" aria-labelledby="hvs-heading">
      <div className={`hvs-shell ${mobileDetailsOpen ? 'is-mobile-expanded' : ''}`}>
        {/* Top bar */}
        <div className="hvs-header">
          <div className="hvs-header-left">
            <span className="hvs-eyebrow">
              <Sparkles size={14} /> Kênh Video Đăk Pxi
            </span>
            <h2 id="hvs-heading" className="hvs-heading">
              Video Hướng dẫn &amp; Tuyên truyền
            </h2>
          </div>

          <button
            type="button"
            className="hvs-all-btn"
            onClick={() => navigate('/video')}
          >
            <span>Xem tất cả video</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Main 2-col Theater */}
        <div className="hvs-grid">
          {/* Left: Cinema Player */}
          <div className="hvs-player-col">
            <div className="hvs-video-frame">
              {ytEmbed ? (
                <iframe
                  key={current.id}
                  src={ytEmbed}
                  title={current.title}
                  className="hvs-video-el"
                  style={{ border: 0 }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    key={current.id}
                    src={current.src}
                    poster={current.poster}
                    controls
                    playsInline
                    preload="metadata"
                    className="hvs-video-el"
                    onPlay={() => {
                      setIsPlaying(true);
                      trackView(current);
                    }}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                  />

                  {!isPlaying && (
                    <button
                      type="button"
                      className="hvs-play-overlay"
                      onClick={handlePlayClick}
                      aria-label={`Phát video: ${current.title}`}
                    >
                      <span className="hvs-play-circle">
                        <Play size={30} fill="#ffffff" color="#ffffff" className="hvs-play-tri" />
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Nút mũi tên thu gọn / mở toàn bộ thông tin & danh sách video (chỉ hiện trên điện thoại) */}
            <button
              type="button"
              className={`hvs-mobile-toggle ${mobileDetailsOpen ? 'is-open' : ''}`}
              onClick={() => setMobileDetailsOpen((v) => !v)}
              aria-expanded={mobileDetailsOpen}
              aria-label={mobileDetailsOpen ? 'Thu gọn thông tin video' : 'Mở thông tin và danh sách video'}
            >
              <span className="hvs-mobile-toggle-left">
                <span className="hvs-mobile-toggle-tag">{current.tag}</span>
                <span className="hvs-mobile-toggle-title">{current.title}</span>
              </span>
              <span className="hvs-mobile-toggle-arrow" aria-hidden="true">
                <ChevronDown size={18} />
              </span>
            </button>

            <div className="hvs-now-bar">
              <div className="hvs-now-meta">
                <span className="hvs-tag">{current.tag}</span>
                <span className="hvs-live-note">
                  <Volume2 size={14} /> Gần dân – Hiểu dân – Vì dân
                </span>
              </div>
              <h3 className="hvs-now-title">{current.title}</h3>
              <p className="hvs-now-desc">{current.desc}</p>
            </div>
          </div>

          {/* Right: Playlist */}
          <aside className="hvs-playlist-col" aria-label="Danh sách video">
            <div className="hvs-playlist-head">
              <Film size={17} />
              <span>Danh sách phát ({videos.length})</span>
            </div>

            <div className="hvs-playlist-list">
              {videos.map((vid, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    className={`hvs-item ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectVideo(idx)}
                  >
                    <span className="hvs-item-num">
                      {isActive ? <Play size={14} fill="currentColor" /> : idx + 1}
                    </span>
                    <span className="hvs-item-info">
                      <span className="hvs-item-title">{vid.title}</span>
                      <span className="hvs-item-tag">{vid.tag}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
