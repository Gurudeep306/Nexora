import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Booleans and conditions — pages 4 and 5: short-circuit evaluation, and
 * truthiness (values that stand in for true and false).
 */

export const shortCircuit: Page = {
  id: 'short-circuit',
  title: 'Short-circuiting',
  summary: 'Why the right side of && and || sometimes never runs, the guard pattern that depends on it, and default values in Python and JavaScript.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `\`&&\` and \`||\` work **left to right** and stop as soon as the answer is known:

- \`a && b\`: if a is false, the whole is false whatever b is, so **b is not evaluated**.
- \`a || b\`: if a is true, the whole is true, so **b is not evaluated**.

This is called **short-circuit evaluation**, and every language here does it.

## The guard pattern

Short-circuiting is not just a speed trick: it lets the left side protect the right side. \`x != 0 && 10 / x >= 2\` never divides by zero, and \`i < n && a[i] > 0\` never reads past the end of the array.`,
    },
    { t: 'viz', algo: 'pl-cond-short', caption: 'Try x = 0: the left side is false, so the division on the right never runs.' },
    {
      t: 'lab',
      title: 'Which side runs?',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>

static int calls = 0;

static bool check(int v) {
    calls++;                         // count how often the right side runs
    return v > 0;
}

int main(void) {
    int a[] = {4, 7, 1};
    int n = 3, i = 5;
    printf("guarded: %d\n", i < n && a[i] > 0);   // a[5] is never read
    bool no = false, yes = true;
    bool r1 = no && check(5);
    printf("calls after false && check: %d\n", calls);
    bool r2 = yes && check(5);
    printf("calls after true && check: %d\n", calls);
    printf("results: %d %d\n", r1, r2);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int calls = 0;

bool check(int v) {
    calls++;
    return v > 0;
}

int main() {
    int a[] = {4, 7, 1};
    int n = 3, i = 5;
    std::cout << std::boolalpha;
    std::cout << "guarded: " << (i < n && a[i] > 0) << "\n";
    bool no = false, yes = true;
    bool r1 = no && check(5);
    std::cout << "calls after false && check: " << calls << "\n";
    bool r2 = yes && check(5);
    std::cout << "calls after true && check: " << calls << "\n";
    std::cout << "results: " << r1 << " " << r2 << "\n";
}
`,
        java: prog`
public class Main {
    static int calls = 0;

    static boolean check(int v) {
        calls++;
        return v > 0;
    }

    public static void main(String[] args) {
        int[] a = {4, 7, 1};
        int i = 5;
        System.out.println("guarded: " + (i < a.length && a[i] > 0));
        boolean no = false, yes = true;
        boolean r1 = no && check(5);
        System.out.println("calls after false && check: " + calls);
        boolean r2 = yes && check(5);
        System.out.println("calls after true && check: " + calls);
        System.out.println("results: " + r1 + " " + r2);
    }
}
`,
        python: prog`
calls = 0

def check(v):
    global calls
    calls += 1
    return v > 0

a = [4, 7, 1]
i = 5
print("guarded:", i < len(a) and a[i] > 0)
r1 = False and check(5)
print("calls after false and check:", calls)
r2 = True and check(5)
print("calls after true and check:", calls)
print("results:", r1, r2)
name = ""
print("hello,", name or "guest")   # or gives the first true value, or the last one
`,
        js: prog`
let calls = 0;

function check(v) {
  calls++;
  return v > 0;
}

const a = [4, 7, 1];
const i = 5;
console.log("guarded:", i < a.length && a[i] > 0);
const no = false, yes = true;
const r1 = no && check(5);
console.log("calls after false && check:", calls);
const r2 = yes && check(5);
console.log("calls after true && check:", calls);
console.log("results:", r1, r2);
const name = "";
console.log("hello,", name || "guest");   // || gives the first truthy value
console.log("count:", 0 ?? 10);           // ?? replaces only null and undefined
`,
        go: prog`
package main

import "fmt"

var calls = 0

func check(v int) bool {
	calls++
	return v > 0
}

func main() {
	a := []int{4, 7, 1}
	i := 5
	fmt.Println("guarded:", i < len(a) && a[i] > 0)
	no, yes := false, true
	r1 := no && check(5)
	fmt.Println("calls after false && check:", calls)
	r2 := yes && check(5)
	fmt.Println("calls after true && check:", calls)
	fmt.Println("results:", r1, r2)
}
`,
        rust: prog`
fn check(v: i32, calls: &mut i32) -> bool {
    *calls += 1;
    v > 0
}

fn main() {
    let a = vec![4, 7, 1]; // a Vec: with a fixed array, rustc spots a[5] at compile time
    let i = 5;
    println!("guarded: {}", i < a.len() && a[i] > 0);
    let mut calls = 0;
    let (no, yes) = (false, true);
    let r1 = no && check(5, &mut calls);
    println!("calls after false && check: {calls}");
    let r2 = yes && check(5, &mut calls);
    println!("calls after true && check: {calls}");
    println!("results: {r1} {r2}");
}
`,
      },
      out: {
        c: 'guarded: 0\ncalls after false && check: 0\ncalls after true && check: 1\nresults: 0 1\n',
        cpp: 'guarded: false\ncalls after false && check: 0\ncalls after true && check: 1\nresults: false true\n',
        java: 'guarded: false\ncalls after false && check: 0\ncalls after true && check: 1\nresults: false true\n',
        python: 'guarded: False\ncalls after false and check: 0\ncalls after true and check: 1\nresults: False True\nhello, guest\n',
        js: 'guarded: false\ncalls after false && check: 0\ncalls after true && check: 1\nresults: false true\nhello, guest\ncount: 0\n',
        go: 'guarded: false\ncalls after false && check: 0\ncalls after true && check: 1\nresults: false true\n',
        rust: 'guarded: false\ncalls after false && check: 0\ncalls after true && check: 1\nresults: false true\n',
      },
      note: 'With i = 5 and only 3 elements, a[i] would be out of bounds; the guard stops before it is read.',
    },
    {
      t: 'only',
      langs: ['python', 'js'],
      blocks: [
        {
          t: 'md',
          md: `## and and or return one of their operands

In Python and JavaScript, \`a or b\` / \`a || b\` does not return true or false: it returns **a if a is truthy, otherwise b**. That makes it a quick way to give a default: \`name or "guest"\`. The catch is that 0 and "" are falsy too, so \`count || 10\` replaces a real count of 0 with 10. JavaScript's \`??\` ("nullish coalescing") replaces only \`null\` and \`undefined\`, which is usually what you meant.`,
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Side effects on the right are not guaranteed to happen',
      md: 'Because the right side may be skipped, never put something that must happen there: in `if (ok && save(file))`, `save` does not run when `ok` is false. Do the work first, then test: `saved = save(file); if (ok && saved)`.',
    },
    { t: 'check', ids: ['pc-sc-skip', 'pc-sc-or', 'pc-sc-guard', 'pc-sc-default'] },
  ],
}

export const truthiness: Page = {
  id: 'truthiness',
  title: 'Truthiness',
  summary: 'Which languages let a number, a string or a list stand in for true or false, what counts as false, and the bugs that follow.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Must the condition of an \`if\` be a boolean? The languages split into two camps:

- **Strict**: Java, Go and Rust accept only a real boolean. \`if (count)\` does not compile; you write \`if (count != 0)\`.
- **Loose**: C, C++, Python and JavaScript accept other values and convert them. A value that counts as true is **truthy**; one that counts as false is **falsy**. In C and C++, zero (and a null pointer) is false and everything else is true. Python and JavaScript have longer lists, and they do not quite agree.`,
    },
    { t: 'viz', algo: 'pl-cond-falsy', caption: 'Most values agree; the empty list and NaN do not.' },
    {
      t: 'lab',
      title: 'True or false?',
      code: {
        c: prog`
#include <stdio.h>

static const char *truth(int v) { return v ? "true" : "false"; }

int main(void) {
    int zero = 0, minus = -1;
    double nothing = 0.0;
    const char *empty = "";          // a pointer to an empty string: not a null pointer
    const char *none = NULL;
    printf("0: %s\n", truth(zero != 0));
    printf("-1: %s\n", truth(minus != 0));
    printf("0.0: %s\n", truth(nothing != 0.0));
    printf("\"\" (a pointer): %s\n", truth(empty != NULL));
    printf("NULL: %s\n", truth(none != NULL));
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    int zero = 0, minus = -1;
    const char* none = nullptr;
    std::string s;                                    // empty
    std::cout << std::boolalpha;
    std::cout << "0: " << static_cast<bool>(zero) << "\n";
    std::cout << "-1: " << static_cast<bool>(minus) << "\n";
    std::cout << "nullptr: " << static_cast<bool>(none) << "\n";
    std::cout << "empty string: " << !s.empty() << "\n";   // if (s) does not compile
}
`,
        java: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        int count = 0;
        String name = "";
        List<Integer> items = new ArrayList<>();
        // if (count) and if (name) do not compile in Java: say what you mean
        System.out.println("count != 0: " + (count != 0));
        System.out.println("!name.isEmpty(): " + !name.isEmpty());
        System.out.println("!items.isEmpty(): " + !items.isEmpty());
    }
}
`,
        python: prog`
for v in [0, -1, 0.0, "", "0", "False", [], [0], None]:
    print(f"{v!r}: {bool(v)}")
`,
        js: prog`
const values = [["0", 0], ["-1", -1], ['""', ""], ['"0"', "0"], ['"false"', "false"], ["[]", []], ["null", null], ["undefined", undefined], ["NaN", NaN]];
for (const [label, v] of values) console.log(${'`'}${'$'}{label}: ${'$'}{Boolean(v)}${'`'});
`,
        go: prog`
package main

import "fmt"

func main() {
	count := 0
	name := ""
	var items []int
	// if count and if name do not compile in Go: say what you mean
	fmt.Println("count != 0:", count != 0)
	fmt.Println("name != \"\":", name != "")
	fmt.Println("len(items) > 0:", len(items) > 0)
}
`,
        rust: prog`
fn main() {
    let count = 0;
    let name = String::new();
    let items: Vec<i32> = Vec::new();
    // if count and if name do not compile in Rust: say what you mean
    println!("count != 0: {}", count != 0);
    println!("!name.is_empty(): {}", !name.is_empty());
    println!("!items.is_empty(): {}", !items.is_empty());
}
`,
      },
      out: {
        c: '0: false\n-1: true\n0.0: false\n"" (a pointer): true\nNULL: false\n',
        cpp: '0: false\n-1: true\nnullptr: false\nempty string: false\n',
        java: 'count != 0: false\n!name.isEmpty(): false\n!items.isEmpty(): false\n',
        python: "0: False\n-1: True\n0.0: False\n'': False\n'0': True\n'False': True\n[]: False\n[0]: True\nNone: False\n",
        js: '0: false\n-1: true\n"": false\n"0": true\n"false": true\n[]: true\nnull: false\nundefined: false\nNaN: false\n',
        go: 'count != 0: false\nname != "": false\nlen(items) > 0: false\n',
        rust: 'count != 0: false\n!name.is_empty(): false\n!items.is_empty(): false\n',
      },
      note: 'In C the lab writes each test out (v != 0) to show what if (v) does: C converts any scalar with exactly that comparison.',
    },
    {
      t: 'compare',
      title: 'What counts as false',
      rows: [
        { aspect: 'Non-boolean in if', cells: { c: 'allowed', cpp: 'allowed for numbers and pointers', java: 'compile error', python: 'allowed for anything', js: 'allowed for anything', go: 'compile error', rust: 'compile error' } },
        { aspect: 'Falsy values', cells: { c: '0, 0.0, null pointer', cpp: '0, 0.0, `nullptr`, `false`', java: 'only `false`', python: '`False`, `None`, 0, 0.0, `""`, empty list, dict, set, tuple', js: '`false`, 0, -0, `0n`, `""`, `null`, `undefined`, `NaN`', go: 'only `false`', rust: 'only `false`' } },
        { aspect: 'Empty list / array', cells: { c: 'an array name is never null: true', cpp: '`std::vector`: compile error', java: 'compile error', python: 'false', js: '**true**', go: 'compile error', rust: 'compile error' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'if (x = 5)',
          md: '`if (x = 5)` stores 5 in x, and the value of an assignment is the value stored, 5, which is truthy, so the branch always runs. GCC and Clang warn ("suggest parentheses around assignment used as truth value") under `-Wall`. Java, Go and Rust refuse to compile it, because the value is not a boolean. Python reports a syntax error (use `:=` if you really want to assign inside a condition).',
        },
      ],
    },
    { t: 'check', ids: ['pc-truth-strict', 'pc-truth-python', 'pc-truth-js', 'pc-truth-assign', 'pc-truth-c'] },
  ],
}
