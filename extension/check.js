function check(raw) {
  let s = raw.trim(),
    u;
  if (!s || s.length > 16384 || /[\u0000-\u001f]/.test(s)) return null;
  const inferred = !/^[a-z][\w+.-]*:/i.test(s);
  if (inferred && !/^[^\s/?#]+\.[^\s/?#]+/.test(s)) return null;
  try {
    u = new URL(inferred ? "https://" + s : s);
  } catch {
    return null;
  }
  if (!["http:", "https:"].includes(u.protocol)) return null;
  const host = u.hostname.replace(/\.$/, "").toLowerCase(),
    parts = host.split(".");
  let score = 0,
    reasons = [];
  function add(n, en) {
    score += n;
    reasons.push(en);
  }
  if (u.username || u.password)
    add(65, "Text before @ can disguise the actual host.");
  if (u.protocol === "http:") add(25, "HTTP leaves traffic unencrypted.");
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith("["))
    add(25, "An IP address replaces a domain name.");
  if (parts.some((p) => p.startsWith("xn--")))
    add(25, "International characters can resemble other letters.");
  if (
    [
      "bit.ly",
      "tinyurl.com",
      "t.co",
      "is.gd",
      "cutt.ly",
      "rb.gy",
      "shorturl.at",
      "goo.gl",
    ].includes(host.replace(/^www\./, ""))
  )
    add(25, "A short link hides the final address.");
  if (parts.length >= 5)
    add(15, "Several subdomains make the address harder to read.");
  if (
    /(?:^|[.-])(verify|kyc|unlock|urgent|reward|refund|giveaway|prize|claim|lottery|freegift)(?:[.-]|$)/.test(
      host,
    )
  )
    add(25, "The domain uses urgency or reward language.");
  for (const brand of [
    "google",
    "microsoft",
    "paypal",
    "amazon",
    "apple",
    "flipkart",
    "paytm",
    "instagram",
    "facebook",
  ]) {
    const normalized = host.replaceAll("0", "o").replaceAll("1", "l");
    if (
      normalized.split(/[.-]/).includes(brand) &&
      !["com", "in", "co.in", "co.uk", "de", "fr", "com.au", "ca"].some((end) =>
        ("." + host).endsWith("." + brand + "." + end),
      )
    ) {
      add(40, "Check the spelling and ownership of this brand name.");
      break;
    }
  }
  if (/\.(exe|apk|msi|scr|bat|cmd|ps1)$/i.test(u.pathname))
    add(35, "This address points to an installer or script.");
  return { host, score: Math.min(score, 100), reasons, inferred };
}
if (typeof module !== "undefined") module.exports = check;
