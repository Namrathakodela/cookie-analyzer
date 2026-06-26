const Analysis = require("../models/Analysis");
const CookieInfo = require("../models/CookieInfo");
const { validateAndNormalizeUrl } = require("../utils/urlValidator");
const { fetchCookies } = require("../utils/cookieFetcher");
const { categorizeCookie } = require("../utils/cookieCategorizer");
const { scoreCookie, calculateOverallRisk } = require("../utils/riskScorer");
const { checkGDPR } = require("../utils/gdprChecker");

function buildSummary(cookies) {
  const summary = {
    essential: 0,
    analytics: 0,
    marketing: 0,
    functional: 0,
    unknown: 0,
    thirdParty: 0,
    persistent: 0,
    typeBreakdown: {}
  };

  for (const cookie of cookies) {
    const typeKey = cookie.type || "Unknown";
    summary.typeBreakdown[typeKey] = (summary.typeBreakdown[typeKey] || 0) + 1;

    if (cookie.type === "Essential") summary.essential += 1;
    if (cookie.type === "Analytics") summary.analytics += 1;
    if (cookie.type === "Marketing") summary.marketing += 1;
    if (cookie.type === "Functional") summary.functional += 1;
    if (cookie.type === "Unknown") summary.unknown += 1;
    if (cookie.thirdParty) summary.thirdParty += 1;
    if (cookie.persistent) summary.persistent += 1;
  }

  return summary;
}

async function upsertCookieInfo(cookies, gdprCompliant) {
  const operations = cookies.map((cookie) =>
    CookieInfo.findOneAndUpdate(
      {
        name: cookie.name,
        domain: cookie.domain
      },
      {
        $set: {
          name: cookie.name,
          domain: cookie.domain,
          type: cookie.type,
          purpose: cookie.purpose,
          risk: {
            score: cookie.riskScore,
            level: cookie.riskLevel,
            reasons: cookie.reasons
          },
          gdprCompliant
        }
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    )
  );

  await Promise.allSettled(operations);
}

async function analyzeWebsite(req, res) {
  try {
    const { url } = req.body;

    const normalizedUrl = await validateAndNormalizeUrl(url);
    const targetHostname = new URL(normalizedUrl).hostname;

    const rawCookies = await fetchCookies(normalizedUrl);

    const cookies = rawCookies
      .map((cookie) => categorizeCookie(cookie, targetHostname))
      .map((cookie) => scoreCookie(cookie))
      .sort((a, b) => b.riskScore - a.riskScore);

    const { riskScore, riskLevel } = calculateOverallRisk(cookies);

    const summary = buildSummary(cookies);
    const gdpr = checkGDPR(cookies);

    const analysis = await Analysis.create({
      url: normalizedUrl,
      analyzedAt: new Date(),
      riskScore,
      riskLevel,
      totalCookies: cookies.length,
      summary,
      gdpr,
      cookies
    });

    await upsertCookieInfo(cookies, gdpr.compliant);

    return res.status(200).json({
      success: true,
      id: analysis._id,
      url: normalizedUrl,
      analyzedAt: analysis.analyzedAt,
      riskScore,
      riskLevel,
      totalCookies: cookies.length,
      summary,
      gdpr,
      cookies
    });
  } catch (error) {
    const isClientError =
      error.message.includes("URL") ||
      error.message.includes("allowed") ||
      error.message.includes("resolve") ||
      error.message.includes("required") ||
      error.message.includes("Invalid");

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      message: error.message || "Failed to analyze website"
    });
  }
}

module.exports = {
  analyzeWebsite
};
