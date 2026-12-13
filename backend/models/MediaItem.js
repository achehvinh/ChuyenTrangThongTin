const mongoose = require("mongoose");

const MediaItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      default: "Văn hóa xã",
      trim: true,
    },
    mediaType: {
      type: String,
      enum: ["image", "infographic", "document", "video"],
      default: "image",
    },
    url: {
      type: String,
      default: "",
      trim: true,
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

module.exports = mongoose.model("MediaItem", MediaItemSchema);
