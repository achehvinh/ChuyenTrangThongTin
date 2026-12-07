import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import HomePowerGridBg from './HomePowerGridBg';
import './CyberTopicShell.css';

// 18 bóng đèn LED nhấp nháy đổi màu liên tục chạy dọc mép trên
const RGB_LIGHTS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  delay: `${-((i * 0.42) % 6)}s`,
  dur: `${3.6 + (i % 4) * 0.7}s`,
}));

// 16 hạt đèn nhỏ nhấp nháy đổi màu khắp toàn bộ màn hình
const FLOATING_RGB_DOTS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${((i * 41 + 5) % 92) + 4}%`,
  top: `${((i * 31 + 9) % 86) + 7}%`,
  size: 4 + (i % 3) * 1.8,
  delay: `${-((i * 0.85) % 5)}s`,
  dur: `${3.2 + (i % 4) * 0.9}s`,
}));

export default function CyberTopicShell({
  topicLabel,
  accent = '#22d3ee',
  hideBack = false,
  children,
}) {
  return (
    <div className="cts-shell" style={{ '--cts-accent': accent }}>
      {/* 1. Mạng lưới điện chuyển động liên tục khắp giao diện */}
      <HomePowerGridBg variant="dark" />

      {/* 2. Dải đèn LED nhấp nháy đổi màu liên tục phía trên */}
      <div className="cts-rgb-strip" aria-hidden="true">
        <div className="cts-rgb-wire" />
        <div className="cts-rgb-bulbs">
          {RGB_LIGHTS.map((b) => (
            <span
              key={b.id}
              className="cts-rgb-bulb"
              style={{ '--b-delay': b.delay, '--b-dur': b.dur }}
            />
          ))}
        </div>
      </div>

      {/* 3. Các chấm đèn nhấp nháy đổi màu trôi khắp không gian */}
      <div className="cts-rgb-dots" aria-hidden="true">
        {FLOATING_RGB_DOTS.map((d) => (
          <span
            key={d.id}
            className="cts-rgb-dot"
            style={{
              left: d.left,
              top: d.top,
              '--d-size': `${d.size}px`,
              '--d-delay': d.delay,
              '--d-dur': d.dur,
            }}
          />
        ))}
      </div>

      {/* 4. Thanh điều hướng gọn phía trên */}
      <div className="cts-topbar">
        {!hideBack && (
          <Link to="/chuyen-muc" className="cts-back-pill">
            <ArrowLeft size={15} />
            <span>Quay lại Chuyên mục</span>
          </Link>
        )}
        {topicLabel && (
          <span className="cts-topic-chip">
            <Sparkles size={13} />
            <span>{topicLabel}</span>
          </span>
        )}
      </div>

      {/* 5. Nội dung chuyên mục đã được chuẩn hóa Dark Glassmorphism dễ đọc */}
      <div className="cts-content">{children}</div>
    </div>
  );
}
