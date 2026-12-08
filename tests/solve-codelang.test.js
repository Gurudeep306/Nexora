// Solve page: when code does not compile, the site says plainly if it is
// written in another language than the one picked (Python pasted under C++),
// and shows the compiler's words without the judge's temporary paths. It
// never guesses: unclear code gets no hint.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

let L;
test.before(async () => {
  L = await import(path.join(__dirname, '..', 'client', 'src', 'components', 'solve', 'codeLang.ts'));
});

const PY = 'n = int(input())\na = sorted(map(int, input().split()))\nfor x in a:\n    print(x)\n';
const CPP = '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  int n; cin >> n;\n  cout << n << "\\n";\n}\n';
const JAVA = 'import java.util.*;\npublic class Main {\n  public static void main(String[] a) {\n    System.out.println(1);\n  }\n}\n';
const JS = 'const lines = require("fs").readFileSync(0, "utf8");\nconsole.log(lines.length);\n';
const C = '#include <stdio.h>\nint main() {\n  int n; scanf("%d", &n);\n  printf("%d\\n", n);\n  return 0;\n}\n';

test('each language is recognised', () => {
  assert.equal(L.guessLang(PY), 'python');
  assert.equal(L.guessLang(CPP), 'cpp');
  assert.equal(L.guessLang(JAVA), 'java');
  assert.equal(L.guessLang(JS), 'javascript');
  assert.equal(L.guessLang(C), 'c');
  assert.equal(L.guessLang('x = 1'), null, 'too little to tell');
});

test('a hint only when the code is plainly another language', () => {
  assert.match(L.mismatchNote(PY, 'cpp'), /looks like Python.*set to C\+\+/);
  assert.match(L.mismatchNote(CPP, 'python3'), /looks like C\+\+.*set to Python/);
  assert.equal(L.mismatchNote(CPP, 'cpp17'), null);
  assert.equal(L.mismatchNote(C, 'cpp'), null, 'C compiles as C++');
  assert.equal(L.mismatchNote('int x;', 'python'), null);
});

test("the judge's temporary paths become line numbers", () => {
  assert.equal(L.compilerText('/tmp/arena_e605e9e9b83b39a0.cpp:1:15: error: x'), 'line 1:15: error: x');
  assert.equal(L.compilerText('/tmp/nx-cpp-ab12/main.cpp:7:3: note: y'), 'line 7:3: note: y');
});
