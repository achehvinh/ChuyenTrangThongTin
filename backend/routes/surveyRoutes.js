const express = require("express");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const surveyController = require("../controllers/surveyController");
const Survey = require("../models/Survey");
const { broadcastSync } = require("../services/syncBus");
const { recordActivity } = require("../middleware/rbac");
const { getJwtSecret } = require("../config/security");
const {
  extractTextFromDocxBuffer,
  generateSurveyDraftFromText,
} = require("../services/docxSurveyService");

const uploadDocx = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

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
    const decoded = jwt.verify(token, getJwtSecret());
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
router.post(
  "/admin/generate-from-docx",
  requireSurveyAdmin,
  uploadDocx.single("file"),
  async (req, res) => {
    try {
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng chọn file Word (.docx) hoặc file văn bản (.txt).",
        });
      }

      const fileName = Buffer.from(req.file.originalname || "khao-sat.docx", "latin1").toString("utf8");
      const instruction = String(req.body?.instruction || "").trim();
      const autoSave = String(req.body?.autoSave || "preview").trim(); // preview | draft | active

      const extractedText = extractTextFromDocxBuffer(req.file.buffer, fileName);
      const { draft, model } = await generateSurveyDraftFromText({
        text: extractedText,
        instruction,
        fileName,
      });

      if (autoSave === "draft" || autoSave === "active") {
        const created = await Survey.create({
          ...draft,
          status: autoSave,
          startDate: new Date(),
          createdBy: req.adminUser?.username || "admin",
        });

        broadcastSync("surveys", autoSave === "active" ? "publish" : "create", {
          id: created._id,
        });
        await recordActivity({
          actorName: req.adminUser?.fullName || req.adminUser?.username,
          actorRole: req.adminUser?.role || "admin",
          action: "CREATE_SURVEY_AI",
          entity: "surveys",
          targetTitle: created.title,
          description: `AI tự động tạo khảo sát "${created.title}" (${created.questions.length} câu hỏi) từ file ${fileName}`,
        });

        return res.status(201).json({
          success: true,
          message:
            autoSave === "active"
              ? `AI đã tạo và xuất bản ngay khảo sát "${created.title}" (${created.questions.length} câu hỏi) sang trang Người dân!`
              : `AI đã tạo bản nháp khảo sát "${created.title}" (${created.questions.length} câu hỏi)!`,
          model,
          draft,
          survey: created,
        });
      }

      return res.json({
        success: true,
        message: `AI đã phân tích xong file "${fileName}" thành ${draft.questions.length} câu hỏi khảo sát.`,
        model,
        fileName,
        draft,
      });
    } catch (err) {
      console.error("POST /surveys/admin/generate-from-docx error:", err);
      return res.status(400).json({
        success: false,
        message: err.message || "Không thể tạo khảo sát từ file Word này.",
      });
    }
  }
);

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
