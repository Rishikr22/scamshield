const check = require("../extension/check.js");
const test = require("node:test");
const assert = require("node:assert/strict");
for (const [url, score] of [
  ["https://google.com", 0],
  ["http://example.org", 25],
  ["https://example.org@evil.example", 65],
  ["https://bit.ly/test", 25],
  ["https://127.0.0.1/a.exe", 60],
  ["https://例子.test", 25],
  ["https://paypa1.test", 40],
  ["file:///a", undefined],
  ["chrome://extensions/", undefined],
  ["https://amazon.in", 0],
  ["http://paypal.verify-prize.example", 90],
  ["javascript:alert(1)", undefined],
])
  test(url, () => assert.equal(check(url)?.score, score));
