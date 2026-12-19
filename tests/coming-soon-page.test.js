// The private-mode page the server draws for direct loads (src/authz/coming-soon.js).
const test = require("node:test");
const assert = require("node:assert");
const { comingSoonHtml } = require("../src/authz/coming-soon");

test("the old page keeps its look while Ink is off", () => {
  const html = comingSoonHtml({ message: "Back soon" });
  assert.match(html, /Coming soon/);
  assert.match(html, /Owner &amp; staff sign in/);
});

test("under Ink the page is the bare frame: mark written once, the stop, one way in", () => {
  const html = comingSoonHtml({ message: "<b>Back</b> soon", ink: true });
  assert.match(html, /Coming soon<span aria-hidden="true">\.<\/span>/);
  assert.match(html, /Have an invite\? <a href="\/auth\?owner=1">Sign in<\/a>/);
  assert.match(html, /&lt;b&gt;Back&lt;\/b&gt; soon/, "the admin's line is escaped");
  assert.doesNotMatch(html, /infinite/, "nothing loops");
  assert.doesNotMatch(html, /d97757/i, "no old clay");
  assert.match(html, /prefers-reduced-motion/);
});
