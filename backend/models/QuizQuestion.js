const mongoose = require("mongoose");

const quizQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Vui lòng nhập nội dung câu hỏi"],
      trim: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2 && arr.length <= 4,
        message: "Câu hỏi cần có từ 2 đến 4 đáp án",
      },
    },
    correct: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    explain: {
      type: String,
      default: "",
      trim: true,
    },
    topic: {
      type: String,
      default: "An toàn nguồn nước",
      trim: true,
    },
    emoji: {
      type: String,
      default: "🌊",
      trim: true,
    },
    order: {
      type: Number,
      default: 1,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("QuizQuestion", quizQuestionSchema);
