const dns = require("node:dns").promises;
const net = require("node:net");

function normalizeHostname(hostname) {
  return hostname.replace(/^\[/, "").replace(/\]$/, "").replace(/\.$/, "").toLowerCase();
}

function isPrivateIPv4(ip) {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) {
    return true;
  }

  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 192 && b === 2) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51) ||
    (a === 203 && b === 0) ||
    a >= 224
  );
}

function isPrivateIPv6(ip) {
  const normalized = ip.toLowerCase();

  return (
    normalized === "::1" ||
    normalized === "::" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80") ||
    normalized.startsWith("::ffff:127.") ||
    normalized.startsWith("::ffff:10.") ||
    normalized.startsWith("::ffff:192.168.") ||
    normalized.includes("localhost")
  );
}

function isPrivateIp(ip) {
  const ipType = net.isIP(ip);

  if (ipType === 4) {
    return isPrivateIPv4(ip);
  }

  if (ipType === 6) {
    return isPrivateIPv6(ip);
  }

  return false;
}

function isInternalHostname(hostname) {
  const host = normalizeHostname(hostname);

  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host === "metadata.google.internal"
  );
}

function hasUnsupportedProtocol(input) {
  const protocolMatch = input.match(/^([a-zA-Z][a-zA-Z\d+\-.]*):\/\//);
  if (!protocolMatch) return false;

  const protocol = protocolMatch[1].toLowerCase();
  return protocol !== "http" && protocol !== "https";
}

function normalizeUrlInput(input) {
  if (!input || typeof input !== "string") {
    throw new Error("URL is required");
  }

  const trimmed = input.trim();

  if (!trimmed) {
    throw new Error("URL is required");
  }

  if (hasUnsupportedProtocol(trimmed)) {
    throw new Error("Only http and https URLs are allowed");
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

async function validateAndNormalizeUrl(input) {
  const normalizedInput = normalizeUrlInput(input);

  let parsedUrl;

  try {
    parsedUrl = new URL(normalizedInput);
  } catch (error) {
    throw new Error("Invalid URL format");
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Only http and https URLs are allowed");
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw new Error("URLs with username or password are not allowed");
  }

  const hostname = normalizeHostname(parsedUrl.hostname);

  if (!hostname) {
    throw new Error("URL hostname is required");
  }

  if (isInternalHostname(hostname)) {
    throw new Error("Internal network URLs are not allowed");
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error("Private, local, or internal IP addresses are not allowed");
    }

    return parsedUrl.toString();
  }

  const results = await Promise.allSettled([
    dns.resolve4(hostname),
    dns.resolve6(hostname)
  ]);

  const resolvedIps = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      resolvedIps.push(...result.value);
    }
  }

  if (resolvedIps.length === 0) {
    throw new Error("Unable to resolve URL host");
  }

  const blockedIp = resolvedIps.find((ip) => isPrivateIp(ip));

  if (blockedIp) {
    throw new Error("URL resolves to a private or internal network address");
  }

  return parsedUrl.toString();
}

function isBlockedRequestUrl(requestUrl) {
  try {
    const parsedUrl = new URL(requestUrl);
    const hostname = normalizeHostname(parsedUrl.hostname);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return true;
    }

    if (isInternalHostname(hostname)) {
      return true;
    }

    if (net.isIP(hostname) && isPrivateIp(hostname)) {
      return true;
    }

    return false;
  } catch (error) {
    return true;
  }
}

module.exports = {
  validateAndNormalizeUrl,
  isBlockedRequestUrl,
  isPrivateIp
};
