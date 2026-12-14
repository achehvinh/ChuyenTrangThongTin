import React from "react";
import "./NeonLoader.css";

const WAVE_BARS = [
  { h: "22px", d: 0 },
  { h: "42px", d: 1 },
  { h: "24px", d: 2 },
  { h: "34px", d: 3 },
  { h: "56px", d: 4 },
  { h: "38px", d: 5 },
  { h: "22px", d: 6 },
];

export default function NeonLoader({
  text = "Đang tải dữ liệu từ hệ thống...",
  sub = "Trải nghiệm mượt mà hơn • Đồng bộ thời gian thực",
  compact = false,
}) {
  return (
    <div
      className={`nld-wrap ${compact ? "nld-wrap--compact" : ""}`}
      role="status"
      aria-live="polite"
    >
      <div className="nld-stage" aria-hidden="true">
        {/* 1. Vòng 8 hạt phát sáng xoay */}
        <div className="nld-ring">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <span key={i} className="nld-ring-dot" style={{ "--i": i }} />
          ))}
        </div>

        <span className="nld-arrow">→</span>

        {/* 2. Sóng năng lượng 7 cột */}
        <div className="nld-wave">
          {WAVE_BARS.map((bar, idx) => (
            <span
              key={idx}
              className="nld-bar"
              style={{ "--h": bar.h, "--d": bar.d }}
            />
          ))}
        </div>

        <span className="nld-arrow">→</span>

        {/* 3. Quả cầu Plasma kính 3D */}
        <div className="nld-orb" />
      </div>

      <div className="nld-copy">
        <div className="nld-title">{text}</div>
        {sub && <div className="nld-sub">{sub}</div>}
      </div>
    </div>
  );
}
