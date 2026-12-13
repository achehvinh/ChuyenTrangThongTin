const mongoose = require("mongoose");

const VideoItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    desc: {
      type: String,
      default: "",
      trim: true,
    },
    tag: {
      type: String,
      default: "Tuyên truyền",
      trim: true,
      index: true,
    },
    src: {
      type: String,
      required: true,
      trim: true,
    },
    poster: {
      type: String,
      default: "/huong-dan/suckhoe_step2.jpg",
      trim: true,
    },
    duration: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 1,
    },
    featured: {
      type: Boolean,
      default: true,
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("VideoItem", VideoItemSchema);
