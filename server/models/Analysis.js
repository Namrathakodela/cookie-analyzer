const mongoose = require("mongoose");

const CookieSnapshotSchema = new mongoose.Schema(
  {
    name: String,
    valuePreview: String,
    domain: String,
    path: String,
    type: String,
    purpose: String,
    expiry: String,
    httpOnly: Boolean,
    secure: Boolean,
    sameSite: String,
    thirdParty: Boolean,
    persistent: Boolean,
    riskScore: Number,
    riskLevel: String,
    reasons: [String]
  },
  { _id: false }
);

const AnalysisSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true
    },
    analyzedAt: {
      type: Date,
      default: Date.now
    },
    riskScore: {
      type: Number,
      required: true
    },
    riskLevel: {
      type: String,
      enum: ["Safe", "Moderate", "High"],
      required: true
    },
    totalCookies: {
      type: Number,
      required: true
    },
    summary: {
      essential: { type: Number, default: 0 },
      analytics: { type: Number, default: 0 },
      marketing: { type: Number, default: 0 },
      functional: { type: Number, default: 0 },
      unknown: { type: Number, default: 0 },
      thirdParty: { type: Number, default: 0 },
      persistent: { type: Number, default: 0 },
      typeBreakdown: {
        type: Map,
        of: Number,
        default: {}
      }
    },
    gdpr: {
      compliant: { type: Boolean, default: true },
      issues: [String],
      disclaimer: String,
      automatedEstimate: { type: Boolean, default: true }
    },
    cookies: [CookieSnapshotSchema]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Analysis", AnalysisSchema);
