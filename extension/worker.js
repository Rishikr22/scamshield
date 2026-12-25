importScripts("check.js");
async function update(id, url) {
  const on = await chrome.permissions.contains({ permissions: ["tabs"] });
  const r = on && url && check(url);
  const text = r && r.score >= 25 ? (r.score >= 60 ? "!!" : "!") : "";
  try {
    await chrome.action.setBadgeBackgroundColor({
      tabId: id,
      color: text === "!!" ? "#ba243d" : "#985400",
    });
    await chrome.action.setBadgeText({ tabId: id, text });
  } catch {} // Tab may have closed.
}
chrome.tabs.onUpdated.addListener((id, c) => {
  if (c.url) update(id, c.url);
});
async function refresh() {
  for (const t of await chrome.tabs.query({})) update(t.id, t.url);
}
chrome.permissions.onAdded.addListener(refresh);
chrome.permissions.onRemoved.addListener(refresh);
chrome.runtime.onStartup.addListener(refresh);
