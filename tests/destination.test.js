const test = require("node:test");
const assert = require("node:assert/strict");
const compare = require("../website/destination.js");
test("compares normalized hosts without trusting prefixes or suffix tricks", () => {
  assert.equal(compare("a.example", "HTTPS://A.Example./").same, true);
  assert.equal(compare("help.a.example","a.example").sub,true);
  for(const host of ["a.example.other.test","bada.example"]) {
    const result = compare(host,"a.example");
    assert.ok(!result.sub && !result.same);
  }
  for (const ref of ["", "a.example@other.test","a.example/logout","x","..", "a.example?foo", "https://a.example:8443"]) {
    assert.equal(compare("a.example",ref),null);
  }
});
