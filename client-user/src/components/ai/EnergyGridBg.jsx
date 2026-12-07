/* Nền mạng lưới điện thông minh Digital Energy AI (SVG + CSS nhẹ mượt 60fps) */
export default function EnergyGridBg() {
  return (
    <div className="cw-energy-grid-bg" aria-hidden="true">
      <svg className="cw-grid-svg" viewBox="0 0 460 150" preserveAspectRatio="none" fill="none">
        <g stroke="#00BFFF" strokeWidth="1" strokeOpacity="0.28">
          <path d="M0 32 H110 L132 54 H260 L282 32 H460" />
          <path d="M0 84 H86 L108 62 H214 L236 84 H350 L372 62 H460" />
          <path d="M0 124 H150 L176 98 H312 L338 124 H460" />
        </g>
        <g className="cw-grid-pulse-lines" stroke="#00BFFF" strokeWidth="2" strokeLinecap="round">
          <path d="M0 32 H110 L132 54 H260 L282 32 H460" />
          <path d="M0 84 H86 L108 62 H214 L236 84 H350 L372 62 H460" />
        </g>
        <g fill="#00BFFF">
          <circle className="cw-grid-node cw-gn--1" cx="110" cy="32" r="2.8" />
          <circle className="cw-grid-node cw-gn--2" cx="260" cy="54" r="3" />
          <circle className="cw-grid-node cw-gn--3" cx="214" cy="62" r="2.6" />
          <circle className="cw-grid-node cw-gn--2" cx="350" cy="84" r="3" />
          <circle className="cw-grid-node cw-gn--1" cx="176" cy="98" r="2.6" />
        </g>
      </svg>
      <span className="cw-data-dot cw-dd--1" />
      <span className="cw-data-dot cw-dd--2" />
      <span className="cw-data-dot cw-dd--3" />
      <span className="cw-data-dot cw-dd--4" />
    </div>
  );
}
