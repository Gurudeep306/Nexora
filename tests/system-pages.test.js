// Nexora Ink system pages (docs/redesign/06 D1, D2).
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { errorHtml, newRef } = require("../src/error-page");

test("the error page says it is our fault, offers a way back and a reference", () => {
  const html = errorHtml({ ref: "NG-ABC123" });
  assert.match(html, /Something broke on our side\./);
  assert.match(html, /<a class="er-btn" href="">Try again<\/a>/);
  assert.match(html, /href="\/">Go home/);
  assert.match(html, /<code>NG-ABC123<\/code>/);
  assert.doesNotMatch(html, /<script/i, "works with no script");
  assert.match(html, /prefers-color-scheme: dark/);
  assert.match(newRef(), /^NG-[0-9A-F]{6}$/);
});

test("the reference cannot carry markup", () => {
  assert.doesNotMatch(errorHtml({ ref: '"><script>x</script>' }), /<script>x/);
});

test("the server sends the error page only to page loads, never to API calls", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "server.js"), "utf8");
  const at = src.indexOf('require("./error-page")');
  assert.ok(at > 0, "the error handler uses src/error-page.js");
  const guard = src.slice(src.lastIndexOf("if (status >= 500", at), at);
  assert.match(guard, /!req\.path\.startsWith\("\/api\/"\)/);
  assert.match(guard, /text\\\/html/);
});

test("the 404 suggests real pages near a mistyped address", async () => {
  const { closestPages, editDistance } = await import(pathToFileURL(path.join(__dirname, "..", "client/src/pages/system/nearest.ts")).href);
  assert.strictEqual(editDistance("kitten", "sitting"), 3);
  const pages = [
    { label: "DSA course", hint: "Learn", to: "/courses/dsa" },
    { label: "Courses", hint: "Learn", to: "/courses" },
    { label: "GATE PYQs", hint: "GATE", to: "/gate/pyqs" },
  ];
  const near = closestPages("/courses/dsa/binary-serch", pages);
  assert.strictEqual(near[0].to, "/courses/dsa");
  assert.deepStrictEqual(closestPages("/gate/pyq", pages).map((p) => p.to), ["/gate/pyqs"]);
  assert.deepStrictEqual(closestPages("/zzzzzzzzzz", pages), []);
});
