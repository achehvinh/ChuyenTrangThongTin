import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardCheck,
  LayoutGrid,
  Monitor,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import './QuickAccessSection.css';

const QUICK_ITEMS = [
  {
    id: 'dvc',
    side: 'left',
    theme: 'blue',
    badge: '417 thủ tục',
    title: 'Thủ tục & Giấy tờ',
    cta: 'Xem ngay',
    path: '/thu-tuc-hanh-chinh',
    Icon: Monitor,
  },
  {
    id: 'bhyt',
    side: 'right',
    theme: 'orange',
    badge: 'Bảo hiểm y tế',
    title: 'Kiểm tra thẻ BHYT',
    cta: 'Xem hướng dẫn',
    path: '/huong-dan-bhxh',
    Icon: ShieldCheck,
  },
  {
    id: 'chuyen-muc',
    side: 'right',
    theme: 'teal',
    badge: 'Tin tức xã',
    title: 'Tuyên truyền & Đời sống',
    cta: 'Xem tin bài',
    path: '/chuyen-muc',
    Icon: LayoutGrid,
  },
  {
    id: 'khao-sat',
    side: 'left',
    theme: 'blue',
    badge: 'Ý kiến bà con',
    title: 'Góp ý & Khảo sát xã',
    cta: 'Tham gia ngay',
    path: '/khao-sat',
    Icon: ClipboardCheck,
  },
];

export default function QuickAccessSection() {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const [visible] = useState(true);

  return (
    <section
      id="truy-cap-nhanh"
      ref={sectionRef}
      className={`qax-section ${visible ? 'is-visible' : ''}`}
      aria-labelledby="qax-heading"
    >
      <div className="qax-head">
        <h2 id="qax-heading" className="qax-title">
          Truy cập nhanh
        </h2>
        <p className="qax-subtitle">
          Chọn nhanh mục bà con cần xem
        </p>
      </div>

      <div className="qax-grid">
        {QUICK_ITEMS.map(({ id, side, theme, badge, title, cta, path, Icon }, idx) => (
          <button
            key={id}
            type="button"
            className={`qax-card qax-card--${theme} qax-from-${side}`}
            style={{ '--qax-delay': `${idx * 160}ms` }}
            onClick={() => navigate(path)}
          >
            <span className="qax-card-glow" aria-hidden="true" />

            <div className="qax-card-top">
              <div className="qax-icon-box">
                <Icon size={28} strokeWidth={2.1} />
              </div>
              <span className="qax-badge">{badge}</span>
            </div>

            <div className="qax-card-body">
              <h3 className="qax-card-title">{title}</h3>
            </div>

            <div className="qax-card-foot">
              <span className="qax-cta">
                {cta} <ArrowRight size={17} className="qax-arrow" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
