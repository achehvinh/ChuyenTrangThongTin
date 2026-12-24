const express = require("express");
const router = express.Router();
const { authAdmin } = require("../middleware/auth");
const {
  getQuizQuestions,
  createQuizQuestion,
  updateQuizQuestion,
  deleteQuizQuestion,
  submitQuizResult,
  getAllQuizResults,
  updateQuizResult,
  deleteQuizResult,
  clearAllQuizResults,
} = require("../controllers/quizController");

// Công khai cho trẻ em & người dân tham gia cuộc thi
router.get("/questions", getQuizQuestions);
router.post("/submit", submitQuizResult);

// Quản trị Ngân hàng câu hỏi (bắt buộc đăng nhập Admin)
router.post("/questions", authAdmin, createQuizQuestion);
router.put("/questions/:id", authAdmin, updateQuizQuestion);
router.delete("/questions/:id", authAdmin, deleteQuizQuestion);

// Quản trị Kết quả & Thành tích (bắt buộc đăng nhập Admin)
router.get("/results", authAdmin, getAllQuizResults);
router.post("/results", authAdmin, submitQuizResult);
router.put("/results/:id", authAdmin, updateQuizResult);
router.delete("/results/:id", authAdmin, deleteQuizResult);
router.delete("/results", authAdmin, clearAllQuizResults);

module.exports = router;
