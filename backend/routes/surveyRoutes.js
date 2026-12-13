const express = require("express");
const jwt = require("jsonwebtoken");
const surveyController = require("../controllers/surveyController");

const router = express.Router();

const ALLOWED_ADMIN_ROLES = new Set(["admin", "truongphong", "phophong", "canbo"]);

/**
 * Middleware xác thực nghiêm ngặt quyền Admin/Cán bộ được phân công ở Backend
 * Không dùng fallback tự động để đảm bảo không lộ dữ liệu quản trị trái phép
 */
function requireSurveyAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Yêu cầu đăng nhập bằng tài khoản Quản trị viên để truy cập chức năng này.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "bhyt_dakpxi_secret");
    if (!decoded || !ALLOWED_ADMIN_ROLES.has(decoded.role)) {
      return res.status(403).json({
        success: false,
        message: "Tài khoản của bạn không có quyền quản trị khảo sát.",
      });
    }
    req.adminUser = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.",
    });
  }
}

// ── PUBLIC ROUTES (NGƯỜI DÂN THAM GIA KHẢO SÁT) ──
router.get("/public", surveyController.getPublicSurveys);
router.get("/public/:id", surveyController.getPublicSurveyById);
router.post("/public/:id/responses", surveyController.submitPublicResponse);

// ── PROTECTED ADMIN ROUTES (QUẢN TRỊ KHẢO SÁT) ──
router.get("/admin/overview", requireSurveyAdmin, surveyController.getAdminOverview);
router.get("/admin", requireSurveyAdmin, surveyController.getAdminSurveys);
router.get("/admin/:id", requireSurveyAdmin, surveyController.getAdminSurveyById);
router.post("/admin", requireSurveyAdmin, surveyController.createSurvey);
router.put("/admin/:id", requireSurveyAdmin, surveyController.updateSurvey);
router.patch("/admin/:id/status", requireSurveyAdmin, surveyController.updateSurveyStatus);
router.post("/admin/:id/duplicate", requireSurveyAdmin, surveyController.duplicateSurvey);
router.delete("/admin/:id", requireSurveyAdmin, surveyController.deleteSurvey);
router.get("/admin/:id/analytics", requireSurveyAdmin, surveyController.getSurveyAnalytics);

module.exports = router;
