function checkGDPR(cookies) {
  const issues = [];

  const trackingCookies = cookies.filter(
    (cookie) => cookie.type === "Analytics" || cookie.type === "Marketing"
  );

  const marketingCookies = cookies.filter((cookie) => cookie.type === "Marketing");

  const longExpiryCookies = cookies.filter((cookie) => cookie.longExpiry);

  const thirdPartyCookies = cookies.filter((cookie) => cookie.thirdParty);

  if (trackingCookies.length > 0) {
    issues.push(
      "Analytics or tracking cookies were detected. User consent may be required before placing these cookies."
    );
  }

  if (marketingCookies.length > 0) {
    issues.push(
      "Marketing cookies were detected. These usually require clear opt-in consent in privacy-focused jurisdictions."
    );
  }

  if (longExpiryCookies.length > 0) {
    issues.push(
      "Some cookies have long expiry periods. Review data retention policy and cookie duration."
    );
  }

  if (thirdPartyCookies.length > 0) {
    issues.push(
      "Third-party cookies were detected. Review third-party sharing disclosures in the privacy policy."
    );
  }

  return {
    compliant: issues.length === 0,
    issues,
    automatedEstimate: true,
    disclaimer:
      "This is an automated technical estimate based on detected cookies. It is not legal advice."
  };
}

module.exports = {
  checkGDPR
};
