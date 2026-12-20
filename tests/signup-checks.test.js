// Sign-up helpers (client/src/pages/auth/signupChecks.ts): the "Did you mean …?"
// email check and the strength meter under a new password.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const load = () => import(pathToFileURL(path.join(__dirname, "..", "client", "src", "pages", "auth", "signupChecks.ts")).href);

test("a slip from a common mail domain is offered, real domains never", async () => {
  const { emailTypo } = await load();
  assert.equal(emailTypo("asha@gmial.com"), "asha@gmail.com");
  assert.equal(emailTypo("asha@gmail.co"), "asha@gmail.com");
  assert.equal(emailTypo("Asha@Hotmial.com"), "asha@hotmail.com");
  assert.equal(emailTypo("asha@outlok.com"), "asha@outlook.com");
  assert.equal(emailTypo("asha@gmail.com"), null);
  assert.equal(emailTypo("asha@ymail.com"), null, "ymail is Yahoo's own");
  assert.equal(emailTypo("asha@yahoo.co.in"), null);
  assert.equal(emailTypo("asha@iitb.ac.in"), null, "a college domain is left alone");
  assert.equal(emailTypo("not an email"), null);
  assert.equal(emailTypo(""), null);
});

test("the strength meter: too short is 0, length and variety raise it, runs lower it", async () => {
  const { passwordScore, SCORE_WORDS } = await load();
  assert.equal(passwordScore("short"), 0);
  assert.equal(passwordScore("abcdefgh"), 1);
  assert.equal(passwordScore("aaaaaaaaaaaa"), 1, "a repeated run");
  assert.ok(passwordScore("tulip orbit quartz") >= 3, "a long phrase");
  assert.equal(passwordScore("tulip-orbit-Quartz-71"), 4);
  assert.ok(passwordScore("Abc12345!") < passwordScore("Abc1-tulip-orbit!"));
  assert.equal(SCORE_WORDS.length, 5);
});
