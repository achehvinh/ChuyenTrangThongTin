import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FEATURES } from '../data';
import { getApiUrl, useRealtimeSync } from '../utils/apiConfig';
import VoiceReaderButton from '../components/VoiceReaderButton';
import './ChuyenMucPage.css';

const CARD_ACCENTS = [
  {
    main: '#3b82f6',
    soft: 'rgba(59, 130, 246, 0.16)',
    grad: 'linear-gradient(135deg, #2563eb, #06b6d4)',
  },
  {
    main: '#0891b2',
    soft: 'rgba(8, 145, 178, 0.16)',
    grad: 'linear-gradient(135deg, #0891b2, #38bdf8)',
  },
  {
    main: '#0284c7',
    soft: 'rgba(2, 132, 199, 0.16)',
    grad: 'linear-gradient(135deg, #0284c7, #22d3ee)',
  },
  {
    main: '#ea580c',
    soft: 'rgba(234, 88, 12, 0.16)',
    grad: 'linear-gradient(135deg, #ea580c, #f59e0b)',
  },
  {
    main: '#e11d48',
    soft: 'rgba(225, 29, 72, 0.16)',
    grad: 'linear-gradient(135deg, #e11d48, #f43f5e)',
  },
  {
    main: '#7c3aed',
    soft: 'rgba(124, 58, 237, 0.16)',
    grad: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
  },
  {
    main: '#059669',
    soft: 'rgba(5, 150, 105, 0.16)',
    grad: 'linear-gradient(135deg, #059669, #10b981)',
  },
  {
    main: '#4f46e5',
    soft: 'rgba(79, 70, 229, 0.16)',
    grad: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
  },
];

export default function ChuyenMucPage() {
  const navigate = useNavigate();
  const [visibleFeatures, setVisibleFeatures] = useState(FEATURES);

  const loadTopics = useCallback(() => {
    const apiBase = getApiUrl();
    axios
      .get(`${apiBase}/chuyen-muc/public`)
      .then((res) => {
        if (!res.data?.success || !Array.isArray(res.data.data)) return;
        const activeFromDb = res.data.data;
        const localByPath = new Map(FEATURES.map((f) => [f.path, f]));
        const synced = activeFromDb.map((item) => {
          const localMatch = localByPath.get(item.path);
          return {
            title: item.title || localMatch?.title || '',
            desc: item.desc || localMatch?.desc || '',
            path: item.path,
            image: item.image || localMatch?.image || '',
          };
        });
        setVisibleFeatures(synced);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  // Tự động đồng bộ Realtime khi Admin tạm ẩn hoặc kích hoạt chuyên mục
  useRealtimeSync('chuyen_muc', loadTopics);

  return (
    <div className="cmz-page">
      {/* Mạng lưới điện & xung năng lượng chuyển động liên tục khắp giao diện */}
      <div className="cmz-ambient" aria-hidden="true">
        <span className="cmz-orb cmz-orb--1" />
        <span className="cmz-orb cmz-orb--2" />

        <svg
          className="cmz-power-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="cmzBoltCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="45%" stopColor="#06b6d4" stopOpacity="0.95" />
              <stop offset="70%" stopColor="#6366f1" stopOpacity="1" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cmzBoltViolet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0" />
              <stop offset="50%" stopColor="#2563eb" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
            <filter id="cmzNetGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Đường dây nền tĩnh mạng lưới điện thông minh */}
          <g className="cmz-net-base">
            <path d="M-40 140 H260 L330 210 H690 L760 140 H1120 L1190 210 H1480" />
            <path d="M-40 380 H190 L260 310 H540 L620 390 H980 L1050 320 H1480" />
            <path d="M-40 620 H310 L390 540 H760 L840 620 H1160 L1240 550 H1480" />
            <path d="M-40 810 H240 L310 740 H680 L760 810 H1120 L1200 740 H1480" />
            <path d="M260 -20 V140 L330 210 V470 L260 540 V920" />
            <path d="M760 -20 V140 L690 210 V540 L760 620 V920" />
            <path d="M1190 -20 V210 L1120 280 V550 L1190 620 V920" />
          </g>

          {/* Dòng xung điện chạy liên tục dọc các tuyến dây */}
          <g filter="url(#cmzNetGlow)">
            <path
              className="cmz-pulse-line cmz-pulse-line--1"
              d="M-40 140 H260 L330 210 H690 L760 140 H1120 L1190 210 H1480"
              stroke="url(#cmzBoltCyan)"
            />
            <path
              className="cmz-pulse-line cmz-pulse-line--2"
              d="M1480 320 H1050 L980 390 H620 L540 310 H260 L190 380 H-40"
              stroke="url(#cmzBoltViolet)"
            />
            <path
              className="cmz-pulse-line cmz-pulse-line--3"
              d="M-40 620 H310 L390 540 H760 L840 620 H1160 L1240 550 H1480"
              stroke="url(#cmzBoltCyan)"
            />
            <path
              className="cmz-pulse-line cmz-pulse-line--4"
              d="M1480 740 H1200 L1120 810 H760 L680 740 H310 L240 810 H-40"
              stroke="url(#cmzBoltViolet)"
            />
            <path
              className="cmz-pulse-line cmz-pulse-line--v1"
              d="M260 -20 V140 L330 210 V470 L260 540 V920"
              stroke="url(#cmzBoltCyan)"
            />
            <path
              className="cmz-pulse-line cmz-pulse-line--v2"
              d="M760 920 V620 L690 540 V210 L760 140 V-20"
              stroke="url(#cmzBoltViolet)"
            />
            <path
              className="cmz-pulse-line cmz-pulse-line--v3"
              d="M1190 -20 V210 L1120 280 V550 L1190 620 V920"
              stroke="url(#cmzBoltCyan)"
            />
          </g>

          {/* Các điểm nút mạng lưới điện phát sáng & tỏa sóng */}
          <g className="cmz-net-nodes" filter="url(#cmzNetGlow)">
            {[
              [260, 140],
              [330, 210],
              [760, 140],
              [1190, 210],
              [260, 310],
              [620, 390],
              [1050, 320],
              [310, 620],
              [760, 540],
              [1160, 620],
              [310, 740],
              [760, 810],
              [1200, 740],
            ].map(([cx, cy], i) => (
              <g key={`${cx}-${cy}`} className={`cmz-node-group cmz-node-group--${(i % 4) + 1}`}>
                <circle cx={cx} cy={cy} r="10" className="cmz-node-ring" />
                <circle cx={cx} cy={cy} r="4.2" className="cmz-node-core" />
              </g>
            ))}
          </g>
        </svg>

        {/* Các hạt năng lượng nhỏ bay chậm khắp màn hình */}
        <span className="cmz-spark cmz-spark--1" />
        <span className="cmz-spark cmz-spark--2" />
        <span className="cmz-spark cmz-spark--3" />
        <span className="cmz-spark cmz-spark--4" />
        <span className="cmz-spark cmz-spark--5" />
        <span className="cmz-spark cmz-spark--6" />
      </div>

      <div className="cmz-container">
        {/* ── HEADER TIÊU ĐỀ ── */}
        <motion.header
          className="cmz-header"
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="cmz-title">CHUYÊN MỤC DÀNH CHO BÀ CON</h1>
          <p className="cmz-subtitle">
            Cập nhật thông tin tuyên truyền, hướng dẫn pháp luật, kỹ năng và chính sách
          </p>
          <div className="cmz-divider" aria-hidden="true">
            <span />
          </div>
        </motion.header>

        {/* ── LƯỚI 1 HÀNG 2 DANH MỤC SO LE (TRÁI-TRÊN / PHẢI-DƯỚI) ── */}
        <section className="cmz-stagger-grid" aria-label="Danh sách chuyên mục">
          {visibleFeatures.length === 0 ? (
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '40px 20px',
                opacity: 0.8,
              }}
            >
              Hiện các chuyên mục đang được cập nhật. Bà con vui lòng quay lại sau!
            </div>
          ) : (
            visibleFeatures.map((feature, idx) => {
              const isRightCol = idx % 2 === 1;
              const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
              const numLabel = String(idx + 1).padStart(2, '0');

              return (
                <motion.article
                  key={feature.path || idx}
                  className={`cmz-card ${isRightCol ? 'cmz-card--right' : 'cmz-card--left'}`}
                  style={{
                    '--cmz-accent': accent.main,
                    '--cmz-soft': accent.soft,
                    '--cmz-grad': accent.grad,
                  }}
                  initial={{ opacity: 0, x: isRightCol ? 56 : -56, y: 18 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{
                    duration: 0.55,
                    delay: isRightCol ? 0.12 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => navigate(feature.path)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(feature.path);
                    }
                  }}
                >
                  {/* Vệt ánh sáng quét ngang khi hover */}
                  <span className="cmz-sheen" aria-hidden="true" />

                  {/* Khung ảnh tỷ lệ rộng hiện đại */}
                  <div className="cmz-media">
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="cmz-img"
                      loading="lazy"
                    />
                    <div className="cmz-img-vignette" aria-hidden="true" />

                    <span className="cmz-badge">
                      <Sparkles size={12} />
                      <span>CHUYÊN MỤC</span>
                    </span>

                    <span className="cmz-num-chip">{numLabel}</span>

                    {/* Thanh năng lượng trượt ngang chân ảnh khi hover */}
                    <span className="cmz-accent-bar" aria-hidden="true" />
                  </div>

                  {/* Nội dung chuyên mục */}
                  <div className="cmz-body">
                    <div className="cmz-text-group">
                      <h2 className="cmz-card-title">{feature.title}</h2>
                      <p className="cmz-card-desc">{feature.desc}</p>
                    </div>

                    <div className="cmz-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <span className="cmz-cta">
                        <span>Xem chi tiết chuyên mục</span>
                        <ArrowRight size={16} className="cmz-cta-arrow" />
                      </span>
                      <VoiceReaderButton
                        id={`cmz-${feature.path || idx}`}
                        title={feature.title}
                        text={`Chuyên mục ${feature.title}. ${feature.desc || ''}`}
                        label="Nghe đọc"
                        size="sm"
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
