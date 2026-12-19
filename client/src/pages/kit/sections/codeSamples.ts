/* One 40-line program in seven languages for /kit#code-theme (01 §12.3): the
   same binary search with a small test, so the three highlighters can be
   compared line by line. */
export const CODE_LANGS = ['cpp', 'java', 'python', 'js', 'c', 'go', 'rust'] as const
export type SampleLang = (typeof CODE_LANGS)[number]

const pad = (lines: string[]) => [...lines, ...Array.from({ length: Math.max(0, 40 - lines.length) }, () => '')].slice(0, 40).join('\n').trimEnd()

export const SAMPLES: Record<SampleLang, string> = {
  cpp: pad([
    '#include <iostream>', '#include <vector>', 'using namespace std;', '',
    '/* Binary search: the first index whose value is >= x. */',
    'int lowerBound(const vector<int>& a, int x) {', '    int lo = 0, hi = (int)a.size();',
    '    while (lo < hi) {', '        int mid = lo + (hi - lo) / 2;', '        if (a[mid] < x) lo = mid + 1;',
    '        else hi = mid;', '    }', '    return lo;', '}', '',
    'struct Case { vector<int> a; int x; int want; };', '',
    'int main() {', '    vector<Case> cases = {', '        {{1, 3, 5, 7}, 5, 2},', '        {{1, 3, 5, 7}, 8, 4},',
    '        {{}, 1, 0},', '    };', '    bool ok = true;', '    for (const auto& c : cases) {',
    '        int got = lowerBound(c.a, c.x);', '        if (got != c.want) {', '            cout << "fail: " << got << "\\n";',
    '            ok = false;', '        }', '    }', '    cout << (ok ? "all passed" : "some failed") << endl;',
    '    return ok ? 0 : 1; // 0 means success', '}',
  ]),
  java: pad([
    'import java.util.List;', '', '/** Binary search: the first index whose value is >= x. */', 'public class Search {',
    '    static int lowerBound(int[] a, int x) {', '        int lo = 0, hi = a.length;', '        while (lo < hi) {',
    '            int mid = lo + (hi - lo) / 2;', '            if (a[mid] < x) lo = mid + 1;', '            else hi = mid;',
    '        }', '        return lo;', '    }', '', '    record Case(int[] a, int x, int want) {}', '',
    '    public static void main(String[] args) {', '        List<Case> cases = List.of(',
    '            new Case(new int[]{1, 3, 5, 7}, 5, 2),', '            new Case(new int[]{1, 3, 5, 7}, 8, 4),',
    '            new Case(new int[]{}, 1, 0)', '        );', '        boolean ok = true;', '        for (Case c : cases) {',
    '            int got = lowerBound(c.a(), c.x());', '            if (got != c.want()) {',
    '                System.out.println("fail: " + got);', '                ok = false;', '            }', '        }',
    '        System.out.println(ok ? "all passed" : "some failed");', '        System.exit(ok ? 0 : 1); // 0 means success',
    '    }', '}',
  ]),
  python: pad([
    'from dataclasses import dataclass', '', '', 'def lower_bound(a: list[int], x: int) -> int:',
    '    """Binary search: the first index whose value is >= x."""', '    lo, hi = 0, len(a)', '    while lo < hi:',
    '        mid = (lo + hi) // 2', '        if a[mid] < x:', '            lo = mid + 1', '        else:', '            hi = mid',
    '    return lo', '', '', '@dataclass', 'class Case:', '    a: list[int]', '    x: int', '    want: int', '', '',
    'def main() -> int:', '    cases = [', '        Case([1, 3, 5, 7], 5, 2),', '        Case([1, 3, 5, 7], 8, 4),', '        Case([], 1, 0),',
    '    ]', '    ok = True', '    for c in cases:', '        got = lower_bound(c.a, c.x)', '        if got != c.want:',
    '            print(f"fail: {got}")', '            ok = False', '    print("all passed" if ok else "some failed")',
    '    return 0 if ok else 1  # 0 means success', '', '', 'if __name__ == "__main__":', '    raise SystemExit(main())',
  ]),
  js: pad([
    "'use strict'", '', '/** Binary search: the first index whose value is >= x. */', 'function lowerBound(a, x) {',
    '  let lo = 0', '  let hi = a.length', '  while (lo < hi) {', '    const mid = lo + ((hi - lo) >> 1)',
    '    if (a[mid] < x) lo = mid + 1', '    else hi = mid', '  }', '  return lo', '}', '', 'class Case {',
    '  constructor(a, x, want) {', '    this.a = a', '    this.x = x', '    this.want = want', '  }', '}', '',
    'const cases = [', '  new Case([1, 3, 5, 7], 5, 2),', '  new Case([1, 3, 5, 7], 8, 4),', '  new Case([], 1, 0),', ']', '',
    'let ok = true', 'for (const c of cases) {', '  const got = lowerBound(c.a, c.x)', '  if (got !== c.want) {',
    '    console.log(`fail: ${got}`)', '    ok = false', '  }', '}', "console.log(ok ? 'all passed' : 'some failed')",
    'process.exitCode = ok ? 0 : 1 // 0 means success',
  ]),
  c: pad([
    '#include <stdio.h>', '#include <stdbool.h>', '', '/* Binary search: the first index whose value is >= x. */',
    'int lower_bound(const int *a, int n, int x) {', '    int lo = 0, hi = n;', '    while (lo < hi) {',
    '        int mid = lo + (hi - lo) / 2;', '        if (a[mid] < x) lo = mid + 1;', '        else hi = mid;', '    }',
    '    return lo;', '}', '', 'typedef struct {', '    int a[4];', '    int n, x, want;', '} Case;', '', 'int main(void) {',
    '    Case cases[] = {', '        {{1, 3, 5, 7}, 4, 5, 2},', '        {{1, 3, 5, 7}, 4, 8, 4},', '        {{0}, 0, 1, 0},', '    };',
    '    bool ok = true;', '    for (size_t i = 0; i < sizeof cases / sizeof cases[0]; i++) {', '        const Case *c = &cases[i];',
    '        int got = lower_bound(c->a, c->n, c->x);', '        if (got != c->want) {', '            printf("fail: %d\\n", got);',
    '            ok = false;', '        }', '    }', '    puts(ok ? "all passed" : "some failed");', '    return ok ? 0 : 1; /* 0 means success */', '}',
  ]),
  go: pad([
    'package main', '', 'import (', '\t"fmt"', '\t"os"', ')', '', '// lowerBound: the first index whose value is >= x.',
    'func lowerBound(a []int, x int) int {', '\tlo, hi := 0, len(a)', '\tfor lo < hi {', '\t\tmid := lo + (hi-lo)/2',
    '\t\tif a[mid] < x {', '\t\t\tlo = mid + 1', '\t\t} else {', '\t\t\thi = mid', '\t\t}', '\t}', '\treturn lo', '}', '',
    'type testCase struct {', '\ta       []int', '\tx, want int', '}', '', 'func main() {', '\tcases := []testCase{',
    '\t\t{[]int{1, 3, 5, 7}, 5, 2},', '\t\t{[]int{1, 3, 5, 7}, 8, 4},', '\t\t{nil, 1, 0},', '\t}', '\tok := true',
    '\tfor _, c := range cases {', '\t\tif got := lowerBound(c.a, c.x); got != c.want {', '\t\t\tfmt.Println("fail:", got)',
    '\t\t\tok = false', '\t\t}', '\t}', '\tif !ok { os.Exit(1) } // 0 means success',
  ]),
  rust: pad([
    '/// Binary search: the first index whose value is >= x.', 'fn lower_bound(a: &[i32], x: i32) -> usize {',
    '    let (mut lo, mut hi) = (0usize, a.len());', '    while lo < hi {', '        let mid = lo + (hi - lo) / 2;',
    '        if a[mid] < x {', '            lo = mid + 1;', '        } else {', '            hi = mid;', '        }', '    }', '    lo', '}', '',
    'struct Case {', '    a: Vec<i32>,', '    x: i32,', '    want: usize,', '}', '', 'fn main() {', '    let cases = vec![',
    '        Case { a: vec![1, 3, 5, 7], x: 5, want: 2 },', '        Case { a: vec![1, 3, 5, 7], x: 8, want: 4 },',
    '        Case { a: vec![], x: 1, want: 0 },', '    ];', '    let mut ok = true;', '    for c in &cases {',
    '        let got = lower_bound(&c.a, c.x);', '        if got != c.want {', '            println!("fail: {}", got);',
    '            ok = false;', '        }', '    }', '    println!("{}", if ok { "all passed" } else { "some failed" });',
    '    std::process::exit(if ok { 0 } else { 1 }); // 0 means success', '}',
  ]),
}
