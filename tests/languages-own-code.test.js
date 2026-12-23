// What a project's review counts in the student's own program (client/src/learn/ownCode.ts).
const test = require("node:test");
const assert = require("node:assert");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

const load = () => import(pathToFileURL(path.join(__dirname, "../client/src/learn/ownCode.ts")).href);

/** The same small program everywhere: `sum` takes a list, main prints twice. */
const PROGRAMS = {
  python: `def total(x):\n    q = 0  # a = 1\n    for amount in x:\n        q += amount\n    return q\n\nprint("def f(z): }")\n`,
  js: `function total(x) {\n  let q = 0 // let a = 1\n  for (const amount of x) q += amount\n  return q\n}\nconsole.log('} let z = 1')\n`,
  go: `package main\n\nfunc total(x []int) int {\n\tq := 0 // a := 1\n\tfor _, amount := range x {\n\t\tq += amount\n\t}\n\treturn q\n}\n`,
  rust: `fn total(x: &[i32]) -> i32 {\n    let mut q = 0; // let a = 1;\n    for amount in x {\n        q += amount;\n    }\n    q\n}\n`,
  java: `public class Main {\n    static int total(int[] x) {\n        int q = 0; // int a = 1;\n        for (int amount : x) q += amount;\n        return q;\n    }\n}\n`,
  c: `int total(const int x[], int n) {\n    int q = 0; /* int a = 1; */\n    for (int i = 0; i < n; i++) q += x[i];\n    return q;\n}\n`,
  cpp: `int total(const std::vector<int>& numbers) {\n    int q = 0; // int a = 1;\n    for (int x : numbers) q += x;\n    return q;\n}\n`,
};

test("the longest function and names of one letter are found in every language", async () => {
  const { lookAt } = await load();
  for (const [lang, code] of Object.entries(PROGRAMS)) {
    const own = lookAt(code, lang);
    assert.strictEqual(own.longest.name, "total", lang);
    assert.deepStrictEqual([...own.letters].sort(), ["q", "x"], `${lang}: only names the program makes, none from comments or texts`);
    assert.strictEqual(own.twice, null, lang);
  }
});

test("a brace or a quote inside a text does not end a function", async () => {
  const { lookAt } = await load();
  const code = `fn main() {\n    let open = '{';\n    let text = "}} \\" }";\n    println!("{open}{text}");\n}\n\nfn first<'a>(words: &'a str) -> &'a str {\n    words\n}\n`;
  assert.deepStrictEqual(lookAt(code, "rust").longest, { name: "main", lines: 5 });
});

test("lines said twice are given by their numbers; short or lone loop lines are not", async () => {
  const { lookAt } = await load();
  const twice = `line = input()\nwords = line.split()\namount = int(words[2])\nprint(amount)\nline = input()\nwords = line.split()\namount = int(words[2])\n`;
  assert.deepStrictEqual(lookAt(twice, "python").twice, { first: 1, second: 5, lines: 3 });
  assert.strictEqual(lookAt(`i += 1\ni += 1\n`, "python").twice, null);
  assert.strictEqual(lookAt(`for number in range(1, 1000):\n    print(1)\nfor number in range(1, 1000):\n    print(2)\n`, "python").twice, null);
});

test("counters, places on a map and comparisons need no longer name", async () => {
  const { lookAt } = await load();
  assert.deepStrictEqual(lookAt(`for (let i = 0; i < n; i++) {}\nlet [r, c] = find(grid)\nnames.sort((a, b) => a - b)\n`, "js").letters, []);
});
