const mongoose = require("mongoose");

const FeedbackSchema = new mongoose.Schema(
  {
    senderName: {
      type: String,
      default: "Người dân ẩn danh",
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 30,
    },
    village: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    topic: {
      type: String,
      default: "Góp ý chung",
      trim: true,
      maxlength: 120,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2500,
    },
    status: {
      type: String,
      enum: ["pending", "resolved"],
      default: "pending",
      index: true,
    },
    adminReply: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2500,
    },
    repliedBy: {
      type: String,
      default: "",
    },
    repliedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", FeedbackSchema);
