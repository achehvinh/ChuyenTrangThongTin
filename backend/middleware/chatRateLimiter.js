// Giới hạn tần suất gửi yêu cầu (Rate Limiter) cho POST /api/chat
// Mặc định: tối đa 20 lượt / 60 giây cho mỗi IP.

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;
const ipHits = new Map();

// Dọn dẹp định kỳ các IP hết hạn để tránh rò rỉ bộ nhớ
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of ipHits.entries()) {
    const valid = timestamps.filter((t) => now - t < WINDOW_MS);
    if (valid.length === 0) {
      ipHits.delete(ip);
    } else {
      ipHits.set(ip, valid);
    }
  }
}, WINDOW_MS).unref();

function chatRateLimiter(req, res, next) {
  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.ip ||
    req.socket?.remoteAddress ||
    'unknown';

  const now = Date.now();
  const timestamps = (ipHits.get(clientIp) || []).filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return res.status(429).json({
      success: false,
      code: 'RATE_LIMIT_EXCEEDED',
      reply: 'Bạn đang gửi tin nhắn quá nhanh. Vui lòng đợi khoảng 1 phút rồi thử lại nhé!',
    });
  }

  timestamps.push(now);
  ipHits.set(clientIp, timestamps);
  return next();
}

module.exports = chatRateLimiter;
