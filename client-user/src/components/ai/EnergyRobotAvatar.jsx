import './EnergyRobotAvatar.css';

/**
 * Robot AI 3D phong cách Digital Energy (trắng bạc + xanh điện #00BFFF)
 * @param {'sm' | 'md' | 'lg'} size - Kích thước hiển thị
 * @param {'idle' | 'reacting' | 'thinking'} state - Trạng thái phản hồi sống động
 * @param {boolean} showRings - Hiển thị vòng năng lượng Neon xoay bên dưới
 */
export default function EnergyRobotAvatar({ size = 'md', state = 'idle', showRings = false }) {
  return (
    <span className={`era-wrap era-size--${size} era-state--${state}`} aria-hidden="true">
      {showRings && (
        <span className="era-energy-base">
          <span className="era-ring era-ring--outer" />
          <span className="era-ring era-ring--inner" />
        </span>
      )}

      {state === 'thinking' && <span className="era-think-halo" />}

      <svg className="era-svg" viewBox="0 0 110 120" fill="none">
        <defs>
          {/* Thân & đầu trắng bạc 3D glossy */}
          <radialGradient id="eraSilver" cx="35%" cy="22%" r="75%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#EAF5FF" />
            <stop offset="84%" stopColor="#B8DCFF" />
            <stop offset="100%" stopColor="#60A5FA" />
          </radialGradient>

          {/* Màn hình mặt xanh dương đậm công nghệ */}
          <linearGradient id="eraVisor" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#0A2A6C" />
            <stop offset="55%" stopColor="#061B49" />
            <stop offset="100%" stopColor="#030D26" />
          </linearGradient>

          {/* Tai & chi tiết xanh điện Neon */}
          <linearGradient id="eraNeonBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00BFFF" />
            <stop offset="55%" stopColor="#087BFF" />
            <stop offset="100%" stopColor="#825BFF" />
          </linearGradient>

          <filter id="eraGlow" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Vầng sáng xanh điện dưới đáy thân */}
        <ellipse cx="55" cy="108" rx="22" ry="6" fill="#00BFFF" opacity="0.35" filter="url(#eraGlow)" />

        {/* ── TAY PHẢI (VẪY CHÀO / PHẢN HỒI) ── */}
        <g className="era-arm-right">
          <path
            d="M78 73 C88 68, 96 58, 99 50 C101 45, 106 47, 104 53 C100 64, 91 75, 80 80 Z"
            fill="url(#eraSilver)"
            stroke="#00BFFF"
            strokeWidth="1.2"
          />
          <circle cx="98" cy="52" r="2.2" fill="#00BFFF" filter="url(#eraGlow)" />
        </g>

        {/* ── TAY TRÁI ── */}
        <g className="era-arm-left">
          <path
            d="M32 74 C22 78, 17 87, 18 96 C19 101, 25 102, 27 97 C29 91, 32 84, 36 80 Z"
            fill="url(#eraSilver)"
            stroke="#38BDF8"
            strokeWidth="1.1"
          />
        </g>

        {/* ── THÂN ROBOT 3D TRẮNG BẠC + BIỂU TƯỢNG TIA SÉT NĂNG LƯỢNG ── */}
        <path
          d="M31 74 C31 64, 41 61, 55 61 C69 61, 79 64, 79 74 C79 92, 69 105, 55 105 C41 105, 31 92, 31 74 Z"
          fill="url(#eraSilver)"
          stroke="#7DD3FC"
          strokeWidth="1.2"
        />
        {/* Dải ánh sáng xanh chạy ngang eo */}
        <path
          d="M36 93 Q55 100 74 93"
          stroke="#00BFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
          filter="url(#eraGlow)"
        />
        {/* Lõi năng lượng tia sét giữa ngực */}
        <circle cx="55" cy="79" r="10" fill="url(#eraNeonBlue)" filter="url(#eraGlow)" />
        <path
          d="M56.5 72.5 L51 80 H55 L53.5 86 L59.5 78 H55.5 Z"
          fill="#FFFFFF"
        />

        {/* ── ĐẦU ROBOT (NGHIÊNG NHẸ KHI CHỜ / SUY NGHĨ) ── */}
        <g className="era-head-group">
          {/* Ăng-ten năng lượng */}
          <line x1="55" y1="22" x2="55" y2="11" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="55" cy="9" r="4.8" fill="#00BFFF" filter="url(#eraGlow)" />
          <circle cx="53.6" cy="7.5" r="1.6" fill="#FFFFFF" />

          {/* Tai phát sáng 2 bên */}
          <rect x="17" y="33" width="8" height="20" rx="4" fill="url(#eraNeonBlue)" filter="url(#eraGlow)" />
          <rect x="85" y="33" width="8" height="20" rx="4" fill="url(#eraNeonBlue)" filter="url(#eraGlow)" />

          {/* Khối đầu tròn bo góc 3D */}
          <rect x="22" y="20" width="66" height="47" rx="22" fill="url(#eraSilver)" stroke="#BAE6FD" strokeWidth="1.2" />
          {/* Vệt sáng bóng trên đỉnh đầu */}
          <ellipse cx="48" cy="26.5" rx="16" ry="3.8" fill="#FFFFFF" opacity="0.72" />

          {/* Màn hình mặt kính xanh đậm */}
          <rect x="29" y="28" width="52" height="31" rx="13" fill="url(#eraVisor)" stroke="#00BFFF" strokeWidth="1.6" />

          {/* Mắt phát sáng màu xanh điện #00BFFF */}
          <g className="era-eyes" filter="url(#eraGlow)">
            {state === 'thinking' ? (
              <>
                <circle className="era-think-eye" cx="44" cy="43" r="4.5" fill="#00BFFF" />
                <circle className="era-think-eye era-think-eye--2" cx="66" cy="43" r="4.5" fill="#825BFF" />
                <line x1="48" y1="51" x2="62" y2="51" stroke="#00BFFF" strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d="M38 43 Q44 37 50 43" stroke="#00BFFF" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                <path d="M60 43 Q66 37 72 43" stroke="#00BFFF" strokeWidth="3.4" strokeLinecap="round" fill="none" />
                <path d="M49 49.5 Q55 54.5 61 49.5" stroke="#EAF5FF" strokeWidth="2.4" strokeLinecap="round" fill="none" />
              </>
            )}
          </g>
        </g>
      </svg>
    </span>
  );
}
