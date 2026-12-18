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
      <div className="cmz-ambient" aria-hidden="true" />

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
