const RISK_POINTS = {
  thirdParty: 30,
  longExpiry: 20,
  trackingCookie: 25,
  noHttpOnly: 15,
  noSecureFlag: 10
};

function getRiskLevel(score) {
  if (score <= 30) {
    return "Safe";
  }

  if (score <= 60) {
    return "Moderate";
  }

  return "High";
}

function scoreCookie(cookie) {
  let score = 0;
  const reasons = [];

  if (cookie.thirdParty) {
    score += RISK_POINTS.thirdParty;
    reasons.push("Cookie belongs to a third-party domain");
  }

  if (cookie.longExpiry) {
    score += RISK_POINTS.longExpiry;
    reasons.push("Cookie has a long expiry period");
  }

  if (
    cookie.knownTracker ||
    cookie.type === "Analytics" ||
    cookie.type === "Marketing"
  ) {
    score += RISK_POINTS.trackingCookie;
    reasons.push("Cookie appears to be used for tracking, analytics, or advertising");
  }

  if (!cookie.httpOnly) {
    score += RISK_POINTS.noHttpOnly;
    reasons.push("Cookie is accessible to client-side JavaScript because HttpOnly is missing");
  }

  if (!cookie.secure) {
    score += RISK_POINTS.noSecureFlag;
    reasons.push("Cookie is missing the Secure flag");
  }

  const finalScore = Math.min(score, 100);

  return {
    ...cookie,
    riskScore: finalScore,
    riskLevel: getRiskLevel(finalScore),
    reasons
  };
}

function calculateOverallRisk(cookies) {
  if (!cookies || cookies.length === 0) {
    return {
      riskScore: 0,
      riskLevel: "Safe"
    };
  }

  const total = cookies.reduce((sum, cookie) => sum + cookie.riskScore, 0);
  const average = Math.round(total / cookies.length);

  const highRiskCount = cookies.filter((cookie) => cookie.riskLevel === "High").length;
  const trackerCount = cookies.filter(
    (cookie) => cookie.type === "Analytics" || cookie.type === "Marketing"
  ).length;

  let adjustedScore = average;

  if (highRiskCount >= 3) {
    adjustedScore += 10;
  }

  if (trackerCount >= 5) {
    adjustedScore += 10;
  }

  adjustedScore = Math.min(adjustedScore, 100);

  return {
    riskScore: adjustedScore,
    riskLevel: getRiskLevel(adjustedScore)
  };
}

module.exports = {
  scoreCookie,
  calculateOverallRisk,
  getRiskLevel
};
