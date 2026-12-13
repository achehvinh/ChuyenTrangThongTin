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
    title: 'Dịch vụ công trực tuyến',
    desc: 'Tra cứu nhanh danh mục thủ tục hành chính, quét mã QR và xem hướng dẫn nộp hồ sơ trực tuyến.',
    cta: 'Truy cập ngay',
    path: '/thu-tuc-hanh-chinh',
    Icon: Monitor,
  },
  {
    id: 'bhyt',
    side: 'right',
    theme: 'orange',
    badge: 'Bảo hiểm y tế',
    title: 'Hướng dẫn tra cứu BHYT',
    desc: 'Hướng dẫn chi tiết cách kiểm tra giá trị sử dụng thẻ BHYT, mức hưởng và quyền lợi khám chữa bệnh.',
    cta: 'Xem hướng dẫn',
    path: '/huong-dan-bhxh',
    Icon: ShieldCheck,
  },
  {
    id: 'chuyen-muc',
    side: 'right',
    theme: 'teal',
    badge: 'Thông tin thiết yếu',
    title: 'Tất cả chuyên mục',
    desc: 'Tổng hợp đầy đủ các chuyên mục tuyên truyền, an toàn giao thông, phòng chống thiên tai và đời sống.',
    cta: 'Khám phá ngay',
    path: '/chuyen-muc',
    Icon: LayoutGrid,
  },
  {
    id: 'khao-sat',
    side: 'left',
    theme: 'blue',
    badge: 'Ý kiến người dân',
    title: 'Khảo sát trực tuyến',
    desc: 'Tham gia trả lời các phiếu khảo sát công khai và đóng góp ý kiến nâng cao chất lượng phục vụ tại xã.',
    cta: 'Tham gia ngay',
    path: '/khao-sat',
    Icon: ClipboardCheck,
  },
];

export default function QuickAccessSection() {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="truy-cap-nhanh"
      ref={sectionRef}
      className={`qax-section ${visible ? 'is-visible' : ''}`}
      aria-labelledby="qax-heading"
    >
      <div className="qax-head">
        <span className="qax-eyebrow">
          <Sparkles size={14} /> Tiện ích số Đăk Pxi
        </span>
        <h2 id="qax-heading" className="qax-title">
          Truy cập nhanh
        </h2>
        <p className="qax-subtitle">
          Chọn nhanh các dịch vụ công và chuyên mục hỗ trợ thiết yếu dành cho bà con
        </p>
      </div>

      <div className="qax-grid">
        {QUICK_ITEMS.map(({ id, side, theme, badge, title, desc, cta, path, Icon }, idx) => (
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
              <p className="qax-card-desc">{desc}</p>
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
