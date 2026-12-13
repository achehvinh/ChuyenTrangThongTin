const mongoose = require("mongoose");

const AnswerItemSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      required: true,
      trim: true,
    },
    questionType: {
      type: String,
      required: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: false }
);

const SurveyResponseSchema = new mongoose.Schema(
  {
    surveyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Survey",
      required: true,
      index: true,
    },
    respondentName: {
      type: String,
      default: "Người tham gia ẩn danh",
      trim: true,
      maxlength: 120,
    },
    respondentVillage: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    fingerprint: {
      type: String,
      required: true,
      index: true,
    },
    answers: {
      type: [AnswerItemSchema],
      default: [],
    },
    answeredCount: {
      type: Number,
      default: 0,
    },
    totalQuestions: {
      type: Number,
      default: 0,
    },
    completionRate: {
      type: Number,
      default: 100,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

SurveyResponseSchema.index({ surveyId: 1, fingerprint: 1 });

module.exports = mongoose.model("SurveyResponse", SurveyResponseSchema);
