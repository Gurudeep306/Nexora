// The languages course's multi-file programs: how a recorded output is compared with a real one.
const test = require("node:test");
const assert = require("node:assert");

const load = () => import("../scripts/languages/lesson-format.mjs");

test("a recorded output has to match the real one exactly", async () => {
  const { saysTheSame } = await load();
  assert.ok(saysTheSame("to pay: 126\n", "to pay: 126\n"));
  assert.ok(saysTheSame("", ""));
  assert.ok(!saysTheSame("", "a warning\n"));
  assert.ok(!saysTheSame("to pay: 126\n", "to pay: 1260\n"));
  assert.ok(!saysTheSame("to pay: 126\n", "ready\nto pay: 126\n"));
  assert.ok(!saysTheSame("a.b (c)\n", "aXb (c)\n"), "dots and brackets are plain text");
});

test("… stands for text in one line, and alone for any number of lines", async () => {
  const { saysTheSame } = await load();
  assert.ok(saysTheSame("Ran 3 tests in …s\n\nOK\n", "Ran 3 tests in 0.001s\n\nOK\n"));
  assert.ok(!saysTheSame("Ran 3 tests in …s\n\nOK\n", "Ran 3 tests\nin 0.001s\n\nOK\n"));
  assert.ok(saysTheSame("Traceback\n…\nNameError: x\n", "Traceback\n  one\n  two\nNameError: x\n"));
  assert.ok(saysTheSame("Traceback\n…\nNameError: x\n", "Traceback\nNameError: x\n"));
  assert.ok(!saysTheSame("Traceback\n…\nNameError: x\n", "Traceback\n  one\nNameError: y\n"));
});
