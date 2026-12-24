const jwt = require("jsonwebtoken");
const ActivityLog = require("../models/ActivityLog");
const { getJwtSecret } = require("../config/security");

const ROLE_GROUPS = {
  ADMIN_ONLY: new Set(["admin"]),
  EDITOR_OR_ADMIN: new Set(["admin", "editor", "truongphong", "phophong", "canbo"]),
};

/**
 * Middleware kiểm tra JWT & phân quyền RBAC nghiêm ngặt ở Backend.
 * Không cho phép GUEST hoặc USER truy cập các API quản trị.
 */
function requireRoles(allowedSet = ROLE_GROUPS.EDITOR_OR_ADMIN) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return res.status(401).json({
        success: false,
        code: "AUTH_REQUIRED",
        message: "Yêu cầu đăng nhập bằng tài khoản Quản trị hoặc Biên tập viên.",
      });
    }

    try {
      const decoded = jwt.verify(token, getJwtSecret());
      if (!decoded || !allowedSet.has(decoded.role)) {
        return res.status(403).json({
          success: false,
          code: "FORBIDDEN_ROLE",
          message: "Tài khoản của bạn không có quyền thực hiện thao tác này.",
        });
      }
      req.authUser = {
        id: decoded.id || null,
        username: decoded.username || "admin",
        fullName: decoded.fullName || decoded.username || "Quản trị viên",
        role: decoded.role,
      };
      req.user = req.authUser;
      return next();
    } catch {
      return res.status(401).json({
        success: false,
        code: "INVALID_TOKEN",
        message: "Phiên đăng nhập đã hết hạn hoặc không hợp lệ.",
      });
    }
  };
}

/**
 * Ghi nhật ký thao tác thật vào MongoDB ActivityLog
 */
async function recordActivity({
  actorName = "Hệ thống",
  actorRole = "admin",
  action = "UPDATE",
  entity = "system",
  targetTitle = "",
  description = "",
}) {
  try {
    await ActivityLog.create({
      actorName: String(actorName || "Quản trị viên").slice(0, 120),
      actorRole: String(actorRole || "admin").slice(0, 40),
      action: String(action || "UPDATE").slice(0, 40),
      entity: String(entity || "system").slice(0, 60),
      taskTitle: String(targetTitle || "").slice(0, 240),
      description: String(description || `${action} ${entity}: ${targetTitle}`).slice(0, 500),
    });
  } catch (err) {
    console.warn("[ActivityLog] Skip write:", err.message);
  }
}

module.exports = {
  ROLE_GROUPS,
  requireRoles,
  requireAdmin: requireRoles(ROLE_GROUPS.ADMIN_ONLY),
  requireEditorOrAdmin: requireRoles(ROLE_GROUPS.EDITOR_OR_ADMIN),
  recordActivity,
};
