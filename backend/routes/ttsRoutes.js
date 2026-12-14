const express = require("express");
const https = require("https");

const router = express.Router();

/**
 * GET /api/v1/tts/speak?text=...&lang=vi
 * Proxy phát âm tiếng Việt chuẩn, rõ ràng (audio/mpeg) giúp máy tính & điện thoại
 * không cần cài gói giọng đọc hệ thống vẫn nghe tiếng Việt tự nhiên, dễ hiểu.
 */
router.get("/speak", (req, res) => {
  const rawText = String(req.query.text || "").trim();
  const lang = String(req.query.lang || "vi").trim().slice(0, 10) || "vi";

  if (!rawText) {
    return res.status(400).json({ success: false, message: "Thiếu nội dung cần đọc." });
  }

  // Giới hạn an toàn mỗi đoạn <= 200 ký tự (frontend tự chia câu mượt mà)
  const text = rawText.slice(0, 200);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(
    lang
  )}&client=tw-ob&q=${encodeURIComponent(text)}`;

  const request = https.get(
    url,
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      timeout: 8000,
    },
    (upstream) => {
      if (upstream.statusCode !== 200) {
        upstream.resume();
        return res.status(502).json({
          success: false,
          message: "Không thể tải giọng đọc lúc này.",
        });
      }

      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Cache-Control", "public, max-age=86400");
      upstream.pipe(res);
    }
  );

  request.on("timeout", () => {
    request.destroy();
    if (!res.headersSent) {
      res.status(504).json({ success: false, message: "Hết thời gian kết nối giọng đọc." });
    }
  });

  request.on("error", () => {
    if (!res.headersSent) {
      res.status(502).json({ success: false, message: "Lỗi kết nối máy chủ giọng đọc." });
    }
  });
});

module.exports = router;
