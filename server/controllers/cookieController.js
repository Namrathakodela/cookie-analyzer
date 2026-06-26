const CookieInfo = require("../models/CookieInfo");
const Analysis = require("../models/Analysis");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getCookieByName(req, res) {
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Cookie name is required"
      });
    }

    const nameRegex = new RegExp(`^${escapeRegex(name)}$`, "i");

    const cookieInfo = await CookieInfo.findOne({
      name: nameRegex
    }).lean();

    if (cookieInfo) {
      return res.status(200).json({
        success: true,
        source: "CookieInfo",
        cookie: cookieInfo
      });
    }

    const analysis = await Analysis.findOne({
      "cookies.name": nameRegex
    })
      .sort({ analyzedAt: -1 })
      .lean();

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Cookie not found in analysis history"
      });
    }

    const matchedCookie = analysis.cookies.find(
      (cookie) => cookie.name.toLowerCase() === name.toLowerCase()
    );

    return res.status(200).json({
      success: true,
      source: "Analysis",
      cookie: matchedCookie
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cookie information"
    });
  }
}

module.exports = {
  getCookieByName
};
