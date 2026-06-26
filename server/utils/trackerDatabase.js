const knownTrackers = [
  {
    provider: "Google Analytics",
    category: "Analytics",
    cookieNames: ["_ga", "_gid", "_gat"],
    domainKeywords: ["google-analytics.com", "googletagmanager.com"],
    purpose: "Google Analytics tracking and visitor measurement"
  },
  {
    provider: "Meta/Facebook",
    category: "Marketing",
    cookieNames: ["_fbp", "fr"],
    domainKeywords: ["facebook.com", "facebook.net", "meta.com"],
    purpose: "Meta/Facebook advertising and retargeting"
  },
  {
    provider: "Google Ads",
    category: "Marketing",
    cookieNames: ["IDE", "test_cookie"],
    domainKeywords: ["doubleclick.net", "googleadservices.com"],
    purpose: "Google Ads advertising and conversion tracking"
  },
  {
    provider: "Microsoft Clarity",
    category: "Analytics",
    cookieNames: ["_clck", "_clsk"],
    domainKeywords: ["clarity.ms"],
    purpose: "Microsoft Clarity user behavior analytics"
  },
  {
    provider: "Hotjar",
    category: "Analytics",
    cookieNames: ["_hjSession", "_hjIncludedInSessionSample"],
    domainKeywords: ["hotjar.com"],
    purpose: "Hotjar session analytics and behavior tracking"
  },
  {
    provider: "Amazon Ads",
    category: "Marketing",
    cookieNames: ["ad-id", "ad-privacy"],
    domainKeywords: ["amazon-adsystem.com"],
    purpose: "Amazon advertising and ad personalization"
  },
  {
    provider: "Generic Advertising Tracker",
    category: "Marketing",
    cookieNames: ["ads", "ad_storage", "tracking_id", "visitor_id"],
    domainKeywords: ["ads", "adservice", "tracker", "tracking"],
    purpose: "Generic advertising or tracking cookie"
  }
];

function findKnownTracker(cookieName = "", domain = "") {
  const lowerName = cookieName.toLowerCase();
  const lowerDomain = domain.toLowerCase();

  return knownTrackers.find((tracker) => {
    const nameMatch = tracker.cookieNames.some(
      (name) => name.toLowerCase() === lowerName
    );

    const domainMatch = tracker.domainKeywords.some((keyword) =>
      lowerDomain.includes(keyword.toLowerCase())
    );

    return nameMatch || domainMatch;
  });
}

module.exports = {
  knownTrackers,
  findKnownTracker
};
