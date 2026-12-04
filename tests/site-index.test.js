const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const { withDefaultStyle } = require("../src/site-index");

const page = fs.readFileSync(path.join(__dirname, "..", "client", "index.html"), "utf8");

test("the page has the default-style tag the server fills in", () => {
  assert.match(page, /<meta name="nx-default-style" content="" \/>/);
});

test("the admin's default theme is written into the page", () => {
  const html = withDefaultStyle(page, "kanagawa");
  assert.match(html, /<meta name="nx-default-style" content="kanagawa" \/>/);
});

test("no default, or a malformed one, leaves the tag empty", () => {
  for (const v of [null, undefined, "", "Bad Id", '"><script>alert(1)</script>', 42]) {
    const html = withDefaultStyle(page, v);
    assert.match(html, /<meta name="nx-default-style" content="" \/>/);
    assert.doesNotMatch(html, /<script>alert/);
  }
});

test("the first-paint script uses the default only without a theme of one's own", () => {
  assert.match(page, /if \(!raw\) \{[\s\S]*nx-default-style[\s\S]*raw = \{ v: 6, style: site \}/);
});
