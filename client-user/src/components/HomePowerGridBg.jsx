import { useId } from 'react';
import './HomePowerGridBg.css';

const GRID_NODES = [
  [180, 120], [320, 210], [640, 140], [980, 210], [1260, 130],
  [140, 390], [420, 340], [740, 410], [1080, 350], [1320, 430],
  [240, 650], [560, 580], [880, 660], [1200, 590],
  [380, 820], [960, 810],
];

// 26 chấm sáng nhỏ nhấp nháy khắp toàn bộ màn hình (deterministic, mượt nhẹ)
const TWINKLE_DOTS = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  left: `${((i * 39 + 7) % 94) + 3}%`,
  top: `${((i * 29 + 11) % 90) + 5}%`,
  size: 2.5 + (i % 4) * 1.1,
  dur: `${2.2 + (i % 5) * 0.65}s`,
  delay: `${-((i * 0.73) % 4.5)}s`,
  tone: i % 3 === 0 ? 'cyan' : i % 3 === 1 ? 'violet' : 'white',
}));

export default function HomePowerGridBg({ variant = 'dark' }) {
  const uid = useId().replace(/:/g, '');
  const cyanId = `hpgCyan-${uid}`;
  const violetId = `hpgViolet-${uid}`;
  const glowId = `hpgGlow-${uid}`;

  return (
    <div className={`hpg-root hpg-root--${variant}`} aria-hidden="true">
      {/* Lưới tọa độ công nghệ mảnh phát sáng */}
      <div className="hpg-mesh" />

      {/* Tia quét năng lượng chéo mềm mại */}
      <div className="hpg-scan-beam" />

      {/* Mạng lưới dây điện thông minh + xung dòng điện chạy liên tục */}
      <svg
        className="hpg-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id={cyanId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={variant === 'light' ? '#0284c7' : '#00e5ff'} stopOpacity="0" />
            <stop offset="35%" stopColor={variant === 'light' ? '#06b6d4' : '#00e5ff'} stopOpacity="0.95" />
            <stop offset="65%" stopColor={variant === 'light' ? '#2563eb' : '#ffffff'} stopOpacity="1" />
            <stop offset="85%" stopColor="#3b82f6" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={violetId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0" />
            <stop offset="40%" stopColor={variant === 'light' ? '#7c3aed' : '#8b5cf6'} stopOpacity="0.95" />
            <stop offset="65%" stopColor={variant === 'light' ? '#0284c7' : '#38bdf8'} stopOpacity="1" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
          </linearGradient>

          <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation={variant === 'light' ? '2.4' : '3.6'} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Hệ thống đường dẫn mạch điện nền */}
        <g className="hpg-base-lines">
          <path d="M-40 120 H180 L320 210 H570 L640 140 H910 L980 210 H1180 L1260 130 H1480" />
          <path d="M-40 390 H140 L210 340 H420 L490 410 H740 L810 350 H1080 L1160 430 H1480" />
          <path d="M-40 650 H240 L310 580 H560 L640 660 H880 L960 590 H1200 L1280 660 H1480" />
          <path d="M-40 820 H380 L460 750 H890 L960 810 H1480" />

          <path d="M180 -30 V120 L140 180 V390 L240 490 V650 L180 730 V930" />
          <path d="M640 -30 V140 L740 240 V410 L640 510 V660 L710 750 V930" />
          <path d="M1080 -30 V140 L980 210 V350 L1080 450 V590 L960 710 V930" />
          <path d="M1260 -30 V130 L1320 210 V430 L1200 590 V930" />
        </g>

        {/* 8 dòng xung điện chạy liên tục ngược xuôi */}
        <g filter={`url(#${glowId})`}>
          <path
            className="hpg-pulse hpg-pulse--1"
            d="M-40 120 H180 L320 210 H570 L640 140 H910 L980 210 H1180 L1260 130 H1480"
            stroke={`url(#${cyanId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--2"
            d="M1480 430 H1160 L1080 350 H810 L740 410 H490 L420 340 H210 L140 390 H-40"
            stroke={`url(#${violetId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--3"
            d="M-40 650 H240 L310 580 H560 L640 660 H880 L960 590 H1200 L1280 660 H1480"
            stroke={`url(#${cyanId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--4"
            d="M1480 810 H960 L890 750 H460 L380 820 H-40"
            stroke={`url(#${violetId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--v1"
            d="M180 -30 V120 L140 180 V390 L240 490 V650 L180 730 V930"
            stroke={`url(#${cyanId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--v2"
            d="M710 930 V750 L640 660 V510 L740 410 V240 L640 140 V-30"
            stroke={`url(#${violetId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--v3"
            d="M1080 -30 V140 L980 210 V350 L1080 450 V590 L960 710 V930"
            stroke={`url(#${cyanId})`}
          />
          <path
            className="hpg-pulse hpg-pulse--v4"
            d="M1200 930 V590 L1320 430 V210 L1260 130 V-30"
            stroke={`url(#${violetId})`}
          />
        </g>

        {/* 16 điểm nút trạm mạng phát sáng & tỏa sóng điện từ */}
        <g filter={`url(#${glowId})`}>
          {GRID_NODES.map(([cx, cy], idx) => (
            <g key={`${cx}-${cy}`} className={`hpg-node hpg-node--${(idx % 4) + 1}`}>
              <circle cx={cx} cy={cy} r="11" className="hpg-node-ring" />
              <circle cx={cx} cy={cy} r="3.8" className="hpg-node-dot" />
            </g>
          ))}
        </g>
      </svg>

      {/* 26 chấm sáng nhỏ nhấp nháy tinh tế khắp toàn giao diện */}
      <div className="hpg-twinkle-layer">
        {TWINKLE_DOTS.map((dot) => (
          <span
            key={dot.id}
            className={`hpg-twinkle hpg-twinkle--${dot.tone}`}
            style={{
              left: dot.left,
              top: dot.top,
              '--tw-size': `${dot.size}px`,
              '--tw-dur': dot.dur,
              '--tw-delay': dot.delay,
            }}
          />
        ))}
      </div>

      {/* 8 hạt năng lượng plasma trôi chậm */}
      <span className="hpg-particle hpg-particle--1" />
      <span className="hpg-particle hpg-particle--2" />
      <span className="hpg-particle hpg-particle--3" />
      <span className="hpg-particle hpg-particle--4" />
      <span className="hpg-particle hpg-particle--5" />
      <span className="hpg-particle hpg-particle--6" />
      <span className="hpg-particle hpg-particle--7" />
      <span className="hpg-particle hpg-particle--8" />
    </div>
  );
}
