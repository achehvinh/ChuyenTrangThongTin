import React, { useEffect, useRef, useState } from "react";
import "./PremiumExperience.css";

function isAlreadyInstalled() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true
  );
}

export default function PremiumExperience() {
  const scrollBarRef = useRef(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(isAlreadyInstalled);
  const [showGuide, setShowGuide] = useState(false);
  const [dismissedPwa, setDismissedPwa] = useState(
    () => localStorage.getItem("vhxh_pwa_dismissed") === "1"
  );

  // Thanh tiến trình đọc: tắt trên điện thoại để cuộn siêu mượt; trên máy tính cập nhật trực tiếp DOM (không re-render React)
  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth <= 768) return undefined;
    let rafId = null;
    const updateScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      if (scrollBarRef.current) {
        scrollBarRef.current.style.width = `${pct}%`;
      }
      rafId = null;
    };
    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Lắng nghe sự kiện cài đặt PWA gốc từ trình duyệt
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
      setShowGuide(false);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === "accepted") {
          setInstalled(true);
        }
      } catch {
        // ignore
      }
      setDeferredPrompt(null);
      return;
    }
    // Trên iPhone (Safari) hoặc trình duyệt chưa bật prompt tự động → hiện hướng dẫn 2 bước gọn đẹp
    setShowGuide(true);
  };

  const handleDismissPwa = () => {
    setDismissedPwa(true);
    localStorage.setItem("vhxh_pwa_dismissed", "1");
  };

  return (
    <>
      {/* Thanh tiến trình đọc (chỉ chạy trên máy tính, cập nhật trực tiếp qua ref) */}
      <div className="pmx-scroll-track" aria-hidden="true">
        <div ref={scrollBarRef} className="pmx-scroll-bar" style={{ width: "0%" }} />
      </div>

      {/* Nút cài ứng dụng PWA kính mờ gọn gàng góc dưới TRÁI */}
      {!installed && !dismissedPwa && (
        <div className="pmx-pwa-pill" role="region" aria-label="Cài đặt ứng dụng">
          <button
            type="button"
            className="pmx-pwa-install-btn"
            onClick={handleInstall}
          >
            <span className="pmx-pwa-dot">📲</span>
            <span>Cài ứng dụng VHXH</span>
          </button>
          <button
            type="button"
            className="pmx-pwa-close"
            onClick={handleDismissPwa}
            aria-label="Đóng gợi ý cài đặt"
            title="Ẩn"
          >
            ✕
          </button>
        </div>
      )}

      {/* Hộp hướng dẫn cài đặt 2 bước (khi dùng iOS Safari hoặc trình duyệt máy tính) */}
      {showGuide && (
        <div className="pmx-guide-backdrop" onClick={() => setShowGuide(false)}>
          <div
            className="pmx-guide-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="pmx-guide-head">
              <h3>📲 Cài đặt ứng dụng VHXH Đăk Pxi</h3>
              <button
                type="button"
                className="pmx-pwa-close"
                onClick={() => setShowGuide(false)}
              >
                ✕
              </button>
            </div>
            <p className="pmx-guide-desc">
              Đưa Chuyên trang lên màn hình chính điện thoại hoặc máy tính để mở nhanh 1 chạm như ứng dụng:
            </p>
            <div className="pmx-guide-box">
              <strong>📱 Điện thoại Android (Chrome / Edge):</strong>
              <span>Bấm biểu tượng <b>⋮</b> góc trên phải → chọn <b>Thêm vào màn hình chính</b> (hoặc <b>Cài đặt ứng dụng</b>).</span>
            </div>
            <div className="pmx-guide-box">
              <strong>🍎 Điện thoại iPhone (Safari):</strong>
              <span>Bấm nút <b>Chia sẻ (⬆️)</b> ở thanh dưới → chọn <b>Thêm vào MH chính</b> → bấm <b>Thêm</b>.</span>
            </div>
            <div className="pmx-guide-box">
              <strong>💻 Máy tính (Chrome / Edge):</strong>
              <span>Bấm biểu tượng <b>Cài đặt (🖥️↓)</b> ở cuối thanh địa chỉ trình duyệt → chọn <b>Cài đặt</b>.</span>
            </div>
            <button
              type="button"
              className="pmx-guide-ok"
              onClick={() => setShowGuide(false)}
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </>
  );
}
