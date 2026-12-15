import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ChatWindow from './ai/ChatWindow';
import './FloatingChatBot.css';

const FloatingChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem('user_ai_dock_collapsed') === '1'
  );

  const toggleCollapse = (e) => {
    e.stopPropagation();
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('user_ai_dock_collapsed', next ? '1' : '0');
      if (next) setIsOpen(false);
      return next;
    });
  };

  return (
    <div className={`chatbot-wrapper ${isCollapsed && !isOpen ? 'is-collapsed' : ''}`}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="chatbot-popup"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'bottom right' }}
          >
            <ChatWindow
              onMinimize={() => setIsOpen(false)}
              onClose={() => setIsOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {isCollapsed && !isOpen ? (
        <button
          type="button"
          className="chatbot-edge-tab"
          onClick={toggleCollapse}
          title="Mở lại Trợ lý AI"
          aria-label="Mở lại Trợ lý AI"
        >
          <span>‹</span>
        </button>
      ) : (
        <div className="chatbot-dock-shell">
          {!isOpen && (
            <button
              type="button"
              className="chatbot-collapse-btn"
              onClick={toggleCollapse}
              title="Thu gọn Trợ lý AI vào mép màn hình"
              aria-label="Thu gọn Trợ lý AI"
            >
              ›
            </button>
          )}
          <button
            type="button"
            className={`chatbot-robot-widget ${isOpen ? 'is-open' : ''}`}
            onClick={() => setIsOpen((prev) => !prev)}
            title="Mở Trợ lý AI hỗ trợ 24/7"
            aria-label="Mở Trợ lý AI hỗ trợ 24/7"
          >
        {/* Bong bóng thoại chếch trên bên phải đầu robot */}
        {!isOpen && (
          <span className="robot-speech-bubble" aria-hidden="true">
            <span className="robot-bubble-ai">AI</span>
            <span className="robot-bubble-sub">Hỗ trợ 24/7</span>
          </span>
        )}

        {/* Vòng xoáy năng lượng Hologram 3D xoay liên tục quanh Robot */}
        <span className="robot-energy-vortex" aria-hidden="true">
          <span className="robot-vortex-tilt">
            <span className="robot-ring robot-ring--outer" />
            <span className="robot-ring robot-ring--mid" />
            <span className="robot-ring robot-ring--inner" />
            <span className="robot-ring-dot robot-ring-dot--1" />
            <span className="robot-ring-dot robot-ring-dot--2" />
          </span>
          <span className="robot-vortex-portal">
            <span className="robot-portal-ring" />
          </span>
        </span>

        {/* Nhân vật Robot 3D clay/glossy tông tím pastel → tím đậm */}
        <span className="robot-float-stage" aria-hidden="true">
          <svg
            className="robot-svg"
            viewBox="0 0 130 148"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Gradient 3D clay đầu & chi tiết sáng */}
              <radialGradient id="rbHeadGrad" cx="38%" cy="24%" r="72%">
                <stop offset="0%" stopColor="#FAF5FF" />
                <stop offset="45%" stopColor="#DDD6FE" />
                <stop offset="82%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#7C3AED" />
              </radialGradient>

              {/* Màn hình mặt tím đậm 3D */}
              <linearGradient id="rbScreenGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#5B21B6" />
                <stop offset="55%" stopColor="#3B0764" />
                <stop offset="100%" stopColor="#2E1065" />
              </linearGradient>

              {/* Tai & khớp tím đậm glossy */}
              <radialGradient id="rbEarGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#C4B5FD" />
                <stop offset="55%" stopColor="#8B5CF6" />
                <stop offset="100%" stopColor="#5B21B6" />
              </radialGradient>

              {/* Thân trên tím rực glossy */}
              <radialGradient id="rbTorsoGrad" cx="42%" cy="22%" r="75%">
                <stop offset="0%" stopColor="#C4B5FD" />
                <stop offset="42%" stopColor="#8B5CF6" />
                <stop offset="85%" stopColor="#6D28D9" />
                <stop offset="100%" stopColor="#4C1D95" />
              </radialGradient>

              {/* Phần yếm dưới thân tím pastel */}
              <linearGradient id="rbBellyGrad" x1="30%" y1="0%" x2="70%" y2="100%">
                <stop offset="0%" stopColor="#F5F3FF" />
                <stop offset="55%" stopColor="#DDD6FE" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>

              {/* Cánh tay 3D */}
              <linearGradient id="rbArmGrad" x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#EDE9FE" />
                <stop offset="52%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#6D28D9" />
              </linearGradient>

              {/* Nút ngực & đèn đáy phát sáng xanh nhạt */}
              <radialGradient id="rbCyanGlow" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#CFFAFE" />
                <stop offset="100%" stopColor="#38BDF8" />
              </radialGradient>

              {/* Vầng sáng xanh dưới đáy */}
              <radialGradient id="rbBottomLight" cx="50%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </radialGradient>

              {/* Filter phát sáng cho mắt & nút ngực */}
              <filter id="rbGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Đổ bóng mềm tổng thể */}
              <filter id="rbDropShadow" x="-20%" y="-15%" width="140%" height="140%">
                <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#4C1D95" floodOpacity="0.28" />
              </filter>
            </defs>

            {/* Ánh sáng xanh nhẹ tỏa dưới đáy thân */}
            <ellipse cx="68" cy="133" rx="22" ry="7.5" fill="url(#rbBottomLight)" />

            <g filter="url(#rbDropShadow)">
              {/* ── TAY TRÁI (ĐƯA LÊN VẪY CHÀO KHI HOVER) ── */}
              <g className="robot-arm-wave">
                <path
                  d="M42 93 C30 89, 17 79, 12 71 C9 66, 14 61, 20 63 C28 66, 39 74, 46 82 Z"
                  fill="url(#rbArmGrad)"
                />
                {/* Highlight bóng 3D trên tay */}
                <path
                  d="M17 66 C23 68, 31 73, 37 78"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.65"
                />
              </g>

              {/* ── TAY PHẢI (THẢ TỰ NHIÊN) ── */}
              <g className="robot-arm-rest">
                <path
                  d="M92 84 C101 87, 107 98, 106 110 C105 116, 98 117, 95 112 C92 106, 90 96, 87 90 Z"
                  fill="url(#rbArmGrad)"
                />
                <path
                  d="M99 91 C102 96, 103 103, 102 108"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.5"
                />
              </g>

              {/* ── THÂN TRÒN LƠ LỬNG KHÔNG CHÂN ── */}
              {/* Khối thân chính */}
              <path
                d="M40 94 C40 79, 51 74, 68 74 C85 74, 96 79, 96 94 C96 115, 84 130, 68 130 C52 130, 40 115, 40 94 Z"
                fill="url(#rbTorsoGrad)"
              />
              {/* Yếm sáng tím pastel phía dưới thân */}
              <path
                d="M41.5 99 C48 99, 54 103, 57 110 C60 116, 63 118, 68 118 C73 118, 76 116, 79 110 C82 103, 88 99, 94.5 99 C93 117, 82 129, 68 129 C54 129, 43 117, 41.5 99 Z"
                fill="url(#rbBellyGrad)"
              />
              {/* Đèn phát sáng xanh nhạt dưới đáy */}
              <path
                d="M55 127.5 C59 131.5, 77 131.5, 81 127.5 C76 125.5, 60 125.5, 55 127.5 Z"
                fill="url(#rbCyanGlow)"
                filter="url(#rbGlow)"
              />
              {/* Nút tròn phát sáng màu xanh nhạt giữa ngực */}
              <circle cx="68" cy="94" r="7.2" fill="url(#rbCyanGlow)" filter="url(#rbGlow)" />
              <circle cx="66" cy="92" r="2.2" fill="#FFFFFF" opacity="0.9" />

              {/* Bóng đổ nhẹ từ đầu xuống cổ */}
              <ellipse cx="68" cy="77" rx="18" ry="4" fill="#4C1D95" opacity="0.35" />

              {/* ── ĂNG-TEN TRÊN ĐỈNH ĐẦU ── */}
              <ellipse cx="68" cy="27" rx="9" ry="3.5" fill="url(#rbEarGrad)" />
              <line x1="68" y1="26" x2="68" y2="15" stroke="#8B5CF6" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="68" cy="12" r="5.5" fill="url(#rbEarGrad)" />
              <circle cx="66.3" cy="10.2" r="1.8" fill="#FFFFFF" opacity="0.85" />

              {/* ── HAI TAI TRÒN HAI BÊN ── */}
              <ellipse cx="32" cy="52" rx="6.5" ry="11" fill="url(#rbEarGrad)" />
              <ellipse cx="104" cy="52" rx="6.5" ry="11" fill="url(#rbEarGrad)" />
              <path d="M105 46 C107 49, 107 55, 105 58" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

              {/* ── ĐẦU TRÒN BO GÓC 3D CLAY ── */}
              <rect x="34" y="25" width="68" height="53" rx="25" fill="url(#rbHeadGrad)" />
              {/* Vệt sáng bóng glossy trên trán */}
              <ellipse cx="60" cy="32" rx="18" ry="4.5" fill="#FFFFFF" opacity="0.55" />

              {/* ── MÀN HÌNH MẶT TÍM ĐẬM ── */}
              <rect
                x="42"
                y="36"
                width="52"
                height="32"
                rx="13"
                fill="url(#rbScreenGrad)"
                stroke="#8B5CF6"
                strokeWidth="1.6"
              />
              {/* Phản chiếu kính nhẹ góc trên mặt */}
              <path
                d="M49 40 H85"
                stroke="#C4B5FD"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.28"
              />

              {/* ── HAI MẮT PHÁT SÁNG TRẮNG XANH + MIỆNG CƯỜI THÂN THIỆN ── */}
              <g className="robot-eyes" filter="url(#rbGlow)">
                <circle cx="57" cy="50" r="5.2" fill="#E0F7FF" />
                <circle cx="79" cy="50" r="5.2" fill="#E0F7FF" />
                <circle cx="55.5" cy="48.5" r="1.6" fill="#FFFFFF" />
                <circle cx="77.5" cy="48.5" r="1.6" fill="#FFFFFF" />
              </g>

              <path
                d="M62.5 57.5 Q68 62.5 73.5 57.5"
                stroke="#E0F7FF"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
                filter="url(#rbGlow)"
              />
            </g>
          </svg>
        </span>

        {/* Bóng mặt đất co giãn theo nhịp bay */}
        <span className="robot-ground-shadow" aria-hidden="true" />
      </button>
        </div>
      )}
    </div>
  );
};

export default FloatingChatBot;
