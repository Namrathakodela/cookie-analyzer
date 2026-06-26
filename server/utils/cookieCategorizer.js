const { findKnownTracker } = require("./trackerDatabase");

function getBaseDomain(hostname = "") {
  const cleanHost = hostname.replace(/^\./, "").toLowerCase();
  const parts = cleanHost.split(".").filter(Boolean);

  if (parts.length <= 2) {
    return cleanHost;
  }

  return parts.slice(-2).join(".");
}

function formatExpiry(expires) {
  if (!expires || expires === -1) {
    return "Session";
  }

  const date = new Date(expires * 1000);

  if (Number.isNaN(date.getTime())) {
    return "Session";
  }

  return date.toISOString();
}

function isPersistentCookie(expires) {
  if (!expires || expires === -1) {
    return false;
  }

  return expires * 1000 > Date.now();
}

function isLongExpiry(expires) {
  if (!expires || expires === -1) {
    return false;
  }

  const expiryMs = expires * 1000;
  const sixMonthsMs = 1000 * 60 * 60 * 24 * 180;

  return expiryMs - Date.now() > sixMonthsMs;
}

function createValuePreview(value) {
  if (!value) {
    return "[empty]";
  }

  const stringValue = String(value);

  if (stringValue.length <= 4) {
    return `${stringValue.slice(0, 1)}***`;
  }

  return `${stringValue.slice(0, 6)}...`;
}

function detectTypeAndPurpose(cookie, knownTracker) {
  const name = cookie.name || "";
  const lowerName = name.toLowerCase();

  if (knownTracker) {
    return {
      type: knownTracker.category,
      purpose: knownTracker.purpose
    };
  }

  if (
    lowerName.includes("session") ||
    lowerName.includes("sid") ||
    lowerName.includes("csrf") ||
    lowerName.includes("xsrf") ||
    lowerName.includes("auth") ||
    lowerName.includes("token") ||
    lowerName.includes("consent")
  ) {
    return {
      type: "Essential",
      purpose: "Required for session, security, authentication, or consent preference"
    };
  }

  if (
    lowerName.includes("lang") ||
    lowerName.includes("locale") ||
    lowerName.includes("theme") ||
    lowerName.includes("currency") ||
    lowerName.includes("region") ||
    lowerName.includes("preference")
  ) {
    return {
      type: "Functional",
      purpose: "Used to remember user preferences or improve site functionality"
    };
  }

  if (
    lowerName.includes("utm") ||
    lowerName.includes("analytics") ||
    lowerName.includes("measure")
  ) {
    return {
      type: "Analytics",
      purpose: "Likely used for visitor analytics or measurement"
    };
  }

  if (
    lowerName.includes("ad") ||
    lowerName.includes("ads") ||
    lowerName.includes("track") ||
    lowerName.includes("pixel") ||
    lowerName.includes("campaign")
  ) {
    return {
      type: "Marketing",
      purpose: "Likely used for advertising, tracking, or campaign attribution"
    };
  }

  return {
    type: "Unknown",
    purpose: "Unknown cookie purpose"
  };
}

function categorizeCookie(cookie, targetHostname) {
  const cookieDomain = cookie.domain || targetHostname;
  const knownTracker = findKnownTracker(cookie.name, cookieDomain);

  const targetBaseDomain = getBaseDomain(targetHostname);
  const cookieBaseDomain = getBaseDomain(cookieDomain);

  const thirdParty =
    targetBaseDomain &&
    cookieBaseDomain &&
    targetBaseDomain !== cookieBaseDomain;

  const persistent = isPersistentCookie(cookie.expires);
  const longExpiry = isLongExpiry(cookie.expires);

  const { type, purpose } = detectTypeAndPurpose(cookie, knownTracker);

  return {
    name: cookie.name || "Unknown",
    valuePreview: createValuePreview(cookie.value),
    domain: cookieDomain,
    path: cookie.path || "/",
    type,
    purpose,
    expiry: formatExpiry(cookie.expires),
    httpOnly: Boolean(cookie.httpOnly),
    secure: Boolean(cookie.secure),
    sameSite: cookie.sameSite || "Unspecified",
    thirdParty: Boolean(thirdParty),
    persistent,
    longExpiry,
    knownTracker: Boolean(knownTracker),
    trackerProvider: knownTracker ? knownTracker.provider : null
  };
}

module.exports = {
  categorizeCookie,
  getBaseDomain,
  isLongExpiry
};
