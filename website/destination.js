// Compare literal hostnames locally. A match never changes the warning score.
function compareDestination(host, reference) {
  let expected;
  const text = reference.trim();
  if (!text || /[\s\\@?#]/.test(text)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    if (!["https:", "http:"].includes(url.protocol) || url.pathname !== "/" ||
        url.port || url.username || url.password) return null;
    expected = url.hostname.toLowerCase().replace(/\.$/, "");
  } catch { return null; }
  if ((!expected.includes(".") && !expected.startsWith("[")) ||
      expected.includes("..") || expected.startsWith(".") || expected.endsWith(".")) return null;
  const same = host === expected;
  const sub = !/^\d+\.\d+\.\d+\.\d+$/.test(expected) && host.endsWith("." + expected);
  return { expected, same, sub };
}
if (typeof module !== "undefined") module.exports = compareDestination;
