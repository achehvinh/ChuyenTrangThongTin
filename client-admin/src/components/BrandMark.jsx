import React from "react";

/**
 * BrandMark VHXH đồng bộ 100% với client-user (Navbar.jsx)
 * Logo chữ V-H-X-H chuyển sắc công nghệ + huy hiệu bánh răng xoay động
 */
export default function BrandMark({ compact = false }) {
  return (
    <span className={`adm-brand-mark ${compact ? "adm-brand-mark--compact" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 182 56" className="adm-brand-dp">
        <defs>
          <linearGradient id="admColV" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="admColH1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="admColX" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id="admColH2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <filter id="admTechGlow" x="-20%" y="-25%" width="140%" height="150%">
            <feGaussianBlur stdDeviation="1.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g
          fontFamily="'Be Vietnam Pro', 'Inter', Arial, sans-serif"
          fontWeight="900"
          fontSize="41"
          paintOrder="stroke fill"
          strokeWidth="1.5"
          filter="url(#admTechGlow)"
        >
          <text x="14" y="40" fill="url(#admColV)" stroke="#e0f2fe" className="adm-letter adm-letter--1">V</text>
          <text x="50" y="40" fill="url(#admColH1)" stroke="#fae8ff" className="adm-letter adm-letter--2">H</text>
          <text x="90" y="40" fill="url(#admColX)" stroke="#d1fae5" className="adm-letter adm-letter--3">X</text>
          <text x="128" y="40" fill="url(#admColH2)" stroke="#fef9c3" className="adm-letter adm-letter--4">H</text>
        </g>

        <g filter="url(#admTechGlow)">
          <path
            d="M28 48 H112 L122 43 H166"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="adm-circuit-flow"
          />
          <circle cx="169" cy="43" r="2.8" fill="#0d3b8e" stroke="#fef08a" strokeWidth="1.6" />
          <circle cx="94" cy="8" r="2" fill="#67e8f9" className="adm-tech-spark" />
          <circle cx="164" cy="10" r="2.2" fill="#6ee7b7" className="adm-tech-spark adm-tech-spark--2" />
        </g>
      </svg>

      <span className="adm-brand-gear">
        <svg viewBox="0 0 56 56" fill="none">
          <defs>
            <linearGradient id="admGearGrad" x1="10%" y1="5%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
          <circle
            cx="28"
            cy="28"
            r="18"
            stroke="url(#admGearGrad)"
            strokeWidth="3.2"
            strokeDasharray="6 4"
            className="adm-gear-spin"
          />
          <circle cx="28" cy="28" r="12" fill="rgba(56, 189, 248, 0.16)" stroke="#7dd3fc" strokeWidth="1.4" />
          <path
            d="M22.5 28.5L26.2 32.2L34 24"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );
}
