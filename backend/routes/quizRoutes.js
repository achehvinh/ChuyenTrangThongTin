const express = require("express");
const router = express.Router();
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

// Ngân hàng câu hỏi (Thêm / Sửa / Xóa)
router.get("/questions", getQuizQuestions);
router.post("/questions", createQuizQuestion);
router.put("/questions/:id", updateQuizQuestion);
router.delete("/questions/:id", deleteQuizQuestion);

// Kết quả & Thành tích (Thêm / Sửa / Xóa)
router.post("/submit", submitQuizResult);
router.post("/results", submitQuizResult);
router.get("/results", getAllQuizResults);
router.put("/results/:id", updateQuizResult);
router.delete("/results/:id", deleteQuizResult);
router.delete("/results", clearAllQuizResults);

module.exports = router;
