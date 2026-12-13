const mongoose = require("mongoose");

const QUESTION_TYPES = [
  "single_choice",
  "multiple_choice",
  "short_text",
  "long_text",
  "star_rating",
  "scale_rating",
  "date",
];

const QuestionSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: QUESTION_TYPES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    options: {
      type: [String],
      default: [],
    },
    scaleMin: {
      type: Number,
      default: 1,
    },
    scaleMax: {
      type: Number,
      default: 10,
    },
    scaleMinLabel: {
      type: String,
      default: "Rất không hài lòng",
    },
    scaleMaxLabel: {
      type: String,
      default: "Rất hài lòng",
    },
    required: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const SurveySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    coverImage: {
      type: String,
      default: "",
      trim: true,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    targetAudience: {
      type: String,
      default: "Toàn thể người dân xã Đăk Pxi",
      trim: true,
      maxlength: 250,
    },
    status: {
      type: String,
      enum: ["draft", "active", "paused", "ended"],
      default: "draft",
      index: true,
    },
    allowDuplicate: {
      type: Boolean,
      default: false,
    },
    questions: {
      type: [QuestionSchema],
      default: [],
    },
    responseCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      username: { type: String, default: "admin" },
      fullName: { type: String, default: "Quản trị viên" },
      role: { type: String, default: "admin" },
    },
  },
  { timestamps: true }
);

SurveySchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Survey", SurveySchema);
module.exports.QUESTION_TYPES = QUESTION_TYPES;
