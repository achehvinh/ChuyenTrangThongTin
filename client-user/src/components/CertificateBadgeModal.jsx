import React, { useState } from "react";
import "./CertificateBadgeModal.css";

export default function CertificateBadgeModal({
  open,
  onClose,
  citizenName = "Công dân tích cực",
  village = "Xã Đăk Pxi",
  achievementTitle = "Khảo sát trực tuyến",
  badgeLabel = "CÔNG DÂN SỐ TIÊN PHONG",
}) {
  const [downloading, setDownloading] = useState(false);

  if (!open) return null;

  const todayStr = new Date().toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // Xuất ảnh Chứng nhận độ nét cao (1000x680 PNG) để chia sẻ lên Zalo / Facebook
  const handleDownloadCertificate = () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      const W = 1000;
      const H = 680;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      // Nền xanh đêm hoàng gia
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#090f24");
      bg.addColorStop(0.5, "#121c42");
      bg.addColorStop(1, "#1e1548");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Viền vàng kim ngoài + trong
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 8;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = "rgba(253, 230, 138, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      // Huy hiệu tròn vàng kim
      const sealGrad = ctx.createRadialGradient(W / 2 - 12, 120, 8, W / 2, 135, 50);
      sealGrad.addColorStop(0, "#fef08a");
      sealGrad.addColorStop(0.6, "#f59e0b");
      sealGrad.addColorStop(1, "#b45309");
      ctx.fillStyle = sealGrad;
      ctx.beginPath();
      ctx.arc(W / 2, 135, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 44px 'Segoe UI Emoji', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🏆", W / 2, 151);

      // Nhãn trên
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("CHUYÊN TRANG VĂN HÓA – XÃ HỘI XÃ ĐĂK PXI", W / 2, 224);

      // Tiêu đề chứng nhận
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 36px 'Times New Roman', serif";
      ctx.fillText(`CHỨNG NHẬN ${badgeLabel}`, W / 2, 278);

      // Tên công dân
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 46px 'Times New Roman', serif";
      ctx.fillText(citizenName || "Công dân tích cực", W / 2, 355);

      // Thôn cư trú
      ctx.fillStyle = "#6ee7b7";
      ctx.font = "bold 24px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`📍 ${village || "Xã Đăk Pxi"}`, W / 2, 405);

      // Nội dung ghi nhận (tự ngắt tối đa 2 dòng)
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "22px 'Times New Roman', serif";
      const text = `Đã hoàn thành xuất sắc: "${achievementTitle}", góp phần tích cực vào chuyển đổi số cộng đồng.`;
      const words = text.split(/\s+/);
      const lines = [];
      let cur = "";
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > W - 180 && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      lines.slice(0, 2).forEach((ln, i) => {
        ctx.fillText(ln, W / 2, 470 + i * 34);
      });

      // Chân trang
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 18px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`Ngày cấp: ${todayStr}  •  Xác thực điện tử trực tuyến`, W / 2, 600);

      const link = document.createElement("a");
      link.download = `Chung-nhan-${(citizenName || "cong-dan").replace(/\s+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="cbm-backdrop" onClick={onClose}>
      <div className="cbm-shell" onClick={(e) => e.stopPropagation()}>
        <div className="cbm-card" role="dialog" aria-modal="true">
          <div className="cbm-inner-border">
            <div className="cbm-seal">🏆</div>
            <div className="cbm-eyebrow">CHỨNG NHẬN ĐIỆN TỬ • XÃ ĐĂK PXI</div>
            <h2 className="cbm-heading">{badgeLabel}</h2>
            <div className="cbm-name">{citizenName}</div>
            <span className="cbm-village">📍 {village}</span>
            <p className="cbm-desc">
              Ghi nhận đã hoàn thành tích cực <strong>"{achievementTitle}"</strong>, chung tay
              xây dựng cộng đồng số văn minh và phát triển.
            </p>
            <div className="cbm-meta">
              <span>📅 Ngày cấp: {todayStr}</span>
              <span>✅ Xác thực trực tuyến</span>
            </div>
          </div>
        </div>

        <div className="cbm-actions">
          <button
            type="button"
            className="cbm-btn cbm-btn--gold"
            disabled={downloading}
            onClick={handleDownloadCertificate}
          >
            {downloading ? "⏳ Đang tạo ảnh..." : "📥 Tải ảnh Chứng nhận (Zalo/FB)"}
          </button>
          <button type="button" className="cbm-btn" onClick={onClose}>
            Đóng lại
          </button>
        </div>
      </div>
    </div>
  );
}
