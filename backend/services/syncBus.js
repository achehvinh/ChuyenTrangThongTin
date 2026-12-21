const socketService = require("./socketService");

// Lưu mốc thời gian cập nhật gần nhất cho từng thực thể (hỗ trợ cả Socket.IO lẫn Polling Serverless)
const syncVersions = {
  surveys: Date.now(),
  chuyen_muc: Date.now(),
  media: Date.now(),
  videos: Date.now(),
  tthc: Date.now(),
  feedbacks: Date.now(),
  posts: Date.now(),
  notices: Date.now(),
  quiz: Date.now(),
  activity: Date.now(),
};

/**
 * Phát tín hiệu đồng bộ Realtime cho toàn bộ kết nối Admin & User
 */
function broadcastSync(entity, action = "update", meta = {}) {
  const now = Date.now();
  if (entity && Object.prototype.hasOwnProperty.call(syncVersions, entity)) {
    syncVersions[entity] = now;
  }
  syncVersions.activity = now;

  try {
    const io = socketService.getIO();
    if (io) {
      io.emit("sync:update", {
        entity,
        action,
        timestamp: now,
        meta,
      });
    }
  } catch {
    // Trên Vercel Serverless không chạy WebSocket server dài hạn → client dùng /api/v1/sync/version
  }
}

function getSyncVersions() {
  return { ...syncVersions };
}

module.exports = {
  broadcastSync,
  getSyncVersions,
};
