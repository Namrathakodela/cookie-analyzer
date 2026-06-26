const Analysis = require("../models/Analysis");

async function getHistory(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);

    const history = await Analysis.find()
      .sort({ analyzedAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch analysis history"
    });
  }
}

module.exports = {
  getHistory
};
