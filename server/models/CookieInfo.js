const mongoose = require("mongoose");

const CookieInfoSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    domain: {
      type: String,
      default: ""
    },
    type: {
      type: String,
      default: "Unknown"
    },
    purpose: {
      type: String,
      default: "Unknown cookie purpose"
    },
    risk: {
      score: {
        type: Number,
        default: 0
      },
      level: {
        type: String,
        enum: ["Safe", "Moderate", "High"],
        default: "Safe"
      },
      reasons: [String]
    },
    gdprCompliant: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

CookieInfoSchema.index({ name: 1, domain: 1 }, { unique: true });

module.exports = mongoose.model("CookieInfo", CookieInfoSchema);
