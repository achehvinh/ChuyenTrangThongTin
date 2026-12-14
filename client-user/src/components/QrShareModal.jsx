import React, { useState, useEffect } from "react";
import "./QrShareModal.css";

function buildQrImageUrl(targetUrl) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&ecc=H&format=png&data=${encodeURIComponent(
    targetUrl
  )}`;
}

export default function QrShareModal({
  open,
  onClose,
  url = "",
  title = "Chia sẻ nhanh bằng mã QR",
  badge = "MÃ QR CHIA SẺ 1 CHẠM",
}) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !url) return null;

  const qrSrc = buildQrImageUrl(url);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("Sao chép đường dẫn bên dưới:", url);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${title} — Quét QR hoặc bấm link để truy cập ngay:`,
          url,
        });
        return;
      } catch {
        // Người dùng hủy chia sẻ
      }
    }
    await handleCopy();
  };

  // Tạo ảnh poster QR sắc nét (có tiêu đề + QR + hướng dẫn quét Zalo) để in hoặc gửi nhóm Zalo
  const handleDownloadPoster = async () => {
    setDownloading(true);
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = qrSrc;
      });

      const canvas = document.createElement("canvas");
      const W = 720;
      const H = 900;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      // Nền gradient hiện đại
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#0b1126");
      bg.addColorStop(0.55, "#15214a");
      bg.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Thanh sáng trên đầu
      const topBar = ctx.createLinearGradient(0, 0, W, 0);
      topBar.addColorStop(0, "#06b6d4");
      topBar.addColorStop(0.5, "#3b82f6");
      topBar.addColorStop(1, "#a855f7");
      ctx.fillStyle = topBar;
      ctx.fillRect(0, 0, W, 12);

      // Nhãn danh mục
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(badge.toUpperCase(), W / 2, 74);

      // Tiêu đề (tự xuống dòng tối đa 2 dòng)
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px 'Segoe UI', Arial, sans-serif";
      const words = String(title).split(/\s+/);
      const lines = [];
      let line = "";
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > W - 96 && line) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      lines.slice(0, 2).forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, 130 + idx * 42);
      });

      // Khung trắng bo góc chứa QR
      const qrBoxSize = 440;
      const qrBoxX = (W - qrBoxSize) / 2;
      const qrBoxY = 230;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
      ctx.fill();

      ctx.drawImage(img, qrBoxX + 26, qrBoxY + 26, qrBoxSize - 52, qrBoxSize - 52);

      // Hướng dẫn quét Zalo
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "bold 24px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("Quét mã bằng Zalo hoặc Camera điện thoại", W / 2, 748);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "18px 'Segoe UI', Arial, sans-serif";
      const shortUrl = url.length > 62 ? `${url.slice(0, 59)}...` : url;
      ctx.fillText(shortUrl, W / 2, 794);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 18px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("CHUYÊN TRANG VĂN HÓA – XÃ HỘI XÃ ĐĂK PXI", W / 2, 850);

      const link = document.createElement("a");
      const safeName = String(title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-")
        .slice(0, 40);
      link.download = `QR-${safeName || "dakpxi"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      window.open(qrSrc, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="qrm-backdrop" onClick={onClose}>
      <div
        className="qrm-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="qrm-top">
          <span className="qrm-badge">📱 {badge}</span>
          <button
            type="button"
            className="qrm-close"
            onClick={onClose}
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        <h3 className="qrm-title">{title}</h3>

        <div className="qrm-qr-stage">
          <span className="qrm-corner qrm-corner--tl" />
          <span className="qrm-corner qrm-corner--tr" />
          <span className="qrm-corner qrm-corner--bl" />
          <span className="qrm-corner qrm-corner--br" />
          <img src={qrSrc} alt={`Mã QR: ${title}`} className="qrm-qr-img" />
          <span className="qrm-laser" aria-hidden="true" />
        </div>

        <p className="qrm-hint">
          Bà con mở Zalo hoặc Camera điện thoại quét mã để truy cập ngay
        </p>

        <div className="qrm-url-box">
          <span className="qrm-url-text" title={url}>
            {url}
          </span>
        </div>

        <div className="qrm-actions">
          <button
            type="button"
            className={`qrm-btn ${copied ? "qrm-btn--ok" : ""}`}
            onClick={handleCopy}
          >
            {copied ? "✅ Đã chép" : "📋 Chép link"}
          </button>

          <button
            type="button"
            className="qrm-btn qrm-btn--primary"
            disabled={downloading}
            onClick={handleDownloadPoster}
          >
            {downloading ? "⏳ Tạo ảnh..." : "📥 Tải QR"}
          </button>

          <button type="button" className="qrm-btn" onClick={handleShare}>
            🚀 Chia sẻ
          </button>
        </div>
      </div>
    </div>
  );
}
