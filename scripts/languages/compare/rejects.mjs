/*
  Programs each compiler must refuse: one for every "won't compile" in
  compare-data.ts, with the code exactly as shown there. `ok` is the same
  program without the mistake; it must compile, so a refusal is never a typo.
*/
const go = (body) => `package main\n\nfunc use(v ...any) {}\n\nfunc main() {\n${body}\n}\n`
const rust = (body) => `#![allow(unused)]\nfn main() {\n${body}\n}\n`
const java = (body) => `import java.util.*;\nimport java.util.function.*;\npublic class Main { public static void main(String[] args) {\n${body}\n} }\n`
const c = (body) => `#include <string>\n#include <cstdio>\nint main() {\n${body}\n}\n`.replace(/#include <string>\n|cstdio/g, (m) => (m === 'cstdio' ? 'stdio.h' : ''))

export const REJECTS = {
  change: { rust: { bad: rust('let x = 5;\nx = 6;'), ok: rust('let mut x = 5;\nx = 6;') } },
  retype: {
    cpp: { bad: c('int x = 5;\nx = "six";'), ok: c('int x = 5;\nx = 6;') },
    java: { bad: java('int x = 5;\nx = "six";'), ok: java('int x = 5;\nx = 6;') },
    go: { bad: go('x := 5\nx = "six"\nuse(x)'), ok: go('x := 5\nx = 6\nuse(x)') },
    rust: { bad: rust('let mut x = 5;\nx = "six";'), ok: rust('let mut x = 5;\nx = 6;') },
  },
  textplus: {
    go: { bad: go('use("1" + 2)'), ok: go('use("1" + "2")') },
    rust: { bad: rust('let s = "1" + 2;'), ok: rust('let s = "1".to_string() + "2";') },
  },
  zero: {
    java: { bad: java('int x = 0;\nif (x) System.out.println();'), ok: java('int x = 0;\nif (x != 0) System.out.println();') },
    go: { bad: go('x := 0\nif x {\n}'), ok: go('x := 0\nif x != 0 {\n}') },
    rust: { bad: rust('let x = 0;\nif x {\n}'), ok: rust('let x = 0;\nif x != 0 {\n}') },
  },
  after: {
    c: { bad: c('int ok = 1;\nif (ok) { int y = 1; }\nprintf("%d", y);'), ok: c('int ok = 1;\nif (ok) { int y = 1; }\nprintf("%d", ok);') },
    cpp: { bad: c('int ok = 1;\nif (ok) { int y = 1; }\nprintf("%d", y);'), ok: c('int ok = 1;\nif (ok) { int y = 1; }\nprintf("%d", ok);') },
    java: { bad: java('boolean ok = true;\nif (ok) { int y = 1; }\nSystem.out.println(y);'), ok: java('boolean ok = true;\nif (ok) { int y = 1; }\nSystem.out.println(ok);') },
    go: { bad: go('ok := true\nif ok { y := 1 }\nuse(y)'), ok: go('ok := true\nif ok { y := 1; use(y) }\nuse(ok)') },
    rust: { bad: rust('let ok = true;\nif ok { let y = 1; }\nprintln!("{}", y);'), ok: rust('let ok = true;\nif ok { let y = 1; }\nprintln!("{}", ok);') },
  },
  shadow: { java: { bad: java('int x = 1;\nif (args.length == 0) { int x = 2; }'), ok: java('int x = 1;\nif (args.length == 0) { int y = 2; }') } },
  alias: {
    c: { bad: c('int a[2] = {1, 2}, b[2];\nb = a;'), ok: c('int a[2] = {1, 2}, b[2];\nb[0] = a[0];') },
    rust: { bad: rust('let mut a = vec![1, 2];\nlet mut b;\nb = a;\nb[0] = 9;\nprintln!("{}", a[0]);'), ok: rust('let mut a = vec![1, 2];\nlet mut b;\nb = a;\nb[0] = 9;\nprintln!("{}", b[0]);') },
  },
  remember: {
    java: {
      bad: java('List<Supplier<Integer>> fs = new ArrayList<>();\nfor (int i = 0; i < 3; i++) fs.add(() -> i);'),
      ok: java('List<Supplier<Integer>> fs = new ArrayList<>();\nfor (int i = 0; i < 3; i++) fs.add(() -> 1);'),
    },
  },
  negative: {
    go: { bad: go('a := []int{1, 2, 3}\nuse(a[-1])'), ok: go('a := []int{1, 2, 3}\nuse(a[1])') },
    rust: { bad: rust('let a = vec![1, 2, 3];\nprintln!("{}", a[-1]);'), ok: rust('let a = vec![1, 2, 3];\nprintln!("{}", a[1]);') },
  },
  setchar: {
    go: { bad: go('s := "hello"\ns[0] = \'J\'\nuse(s)'), ok: go('s := []byte("hello")\ns[0] = \'J\'\nuse(s)') },
    rust: { bad: rust("let mut s = String::from(\"hello\");\ns[0] = 'J';"), ok: rust("let mut s = vec!['h', 'e'];\ns[0] = 'J';") },
  },
}
