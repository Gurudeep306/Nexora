import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Recursion — pages 4 and 5: functions that call themselves more than once
 * (the call tree), and the limits of recursion (stack overflow, loops).
 */

export const tree: Page = {
  id: 'tree',
  title: 'Many calls: the call tree',
  summary: 'When a function calls itself twice, the calls form a tree. Naive Fibonacci shows how fast that tree grows, and how much of it repeats.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Factorial calls itself once, so its calls form a line. A function that calls itself **twice** makes a **tree** of calls. The Fibonacci numbers are the standard example: each is the sum of the two before it, 0, 1, 1, 2, 3, 5, 8, 13, …

\`fib(n) = fib(n − 1) + fib(n − 2)\`, with \`fib(0) = 0\` and \`fib(1) = 1\`.

The definition turns straight into code, and the code is correct. It is also very slow: fib(n − 1) and fib(n − 2) both go on to compute fib(n − 3) and everything below it, separately. The repeated work doubles at every level of the tree.`,
    },
    { t: 'viz', algo: 'pl-rec-fib', caption: 'Orange calls returned an answer that had already been worked out elsewhere in the tree. Try n = 5.' },
    {
      t: 'lab',
      title: 'Counting the calls',
      code: {
        c: prog`
#include <stdio.h>

long long calls = 0;                     // how many times fib was called

int fib(int n) {
    calls++;
    if (n < 2) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    printf("fib(20) = %d\n", fib(20));
    printf("calls: %lld\n", calls);
    int a = 0, b = 1;                    // the loop keeps only the last two
    for (int i = 0; i < 20; i++) {
        int next = a + b;
        a = b;
        b = next;
    }
    printf("loop: %d\n", a);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

long long calls = 0;                     // how many times fib was called

int fib(int n) {
    calls++;
    if (n < 2) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}

int main() {
    std::cout << "fib(20) = " << fib(20) << "\n";
    std::cout << "calls: " << calls << "\n";
    int a = 0, b = 1;                    // the loop keeps only the last two
    for (int i = 0; i < 20; i++) {
        int next = a + b;
        a = b;
        b = next;
    }
    std::cout << "loop: " << a << "\n";
}
`,
        java: prog`
public class Main {
    static long calls = 0;               // how many times fib was called

    static int fib(int n) {
        calls++;
        if (n < 2) {
            return n;
        }
        return fib(n - 1) + fib(n - 2);
    }

    public static void main(String[] args) {
        System.out.println("fib(20) = " + fib(20));
        System.out.println("calls: " + calls);
        int a = 0, b = 1;                // the loop keeps only the last two
        for (int i = 0; i < 20; i++) {
            int next = a + b;
            a = b;
            b = next;
        }
        System.out.println("loop: " + a);
    }
}
`,
        python: prog`
calls = 0                               # how many times fib was called


def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)


print("fib(20) =", fib(20))
print("calls:", calls)
a, b = 0, 1                             # the loop keeps only the last two
for _ in range(20):
    a, b = b, a + b
print("loop:", a)
`,
        js: prog`
let calls = 0;                          // how many times fib was called

function fib(n) {
  calls++;
  if (n < 2) {
    return n;
  }
  return fib(n - 1) + fib(n - 2);
}

console.log("fib(20) =", fib(20));
console.log("calls:", calls);
let a = 0, b = 1;                       // the loop keeps only the last two
for (let i = 0; i < 20; i++) {
  [a, b] = [b, a + b];
}
console.log("loop:", a);
`,
        go: prog`
package main

import "fmt"

var calls = 0 // how many times fib was called

func fib(n int) int {
	calls++
	if n < 2 {
		return n
	}
	return fib(n-1) + fib(n-2)
}

func main() {
	fmt.Println("fib(20) =", fib(20))
	fmt.Println("calls:", calls)
	a, b := 0, 1 // the loop keeps only the last two
	for i := 0; i < 20; i++ {
		a, b = b, a+b
	}
	fmt.Println("loop:", a)
}
`,
        rust: prog`
fn fib(n: u32, calls: &mut u64) -> u64 {
    *calls += 1; // counted through a borrowed counter
    if n < 2 {
        return n as u64;
    }
    fib(n - 1, calls) + fib(n - 2, calls)
}

fn main() {
    let mut calls = 0;
    println!("fib(20) = {}", fib(20, &mut calls));
    println!("calls: {calls}");
    let (mut a, mut b) = (0u64, 1u64); // the loop keeps only the last two
    for _ in 0..20 {
        (a, b) = (b, a + b);
    }
    println!("loop: {a}");
}
`,
      },
      out: {
        c: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
        cpp: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
        java: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
        python: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
        js: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
        go: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
        rust: 'fib(20) = 6765\ncalls: 21891\nloop: 6765\n',
      },
      note: '21,891 calls for fib(20); the loop does 20 steps. The number of calls is 2 × fib(n + 1) − 1, so it grows like fib itself, about 1.6 times per step: fib(40) needs over 330 million calls.',
    },
    {
      t: 'md',
      md: `## Fixing it

There are two standard fixes, and the DSA course covers both in depth:

- **Memoisation**: keep a table of answers already worked out, and look there before recursing. Every fib(k) is then computed once: n + 1 different calls. Python makes this one line: \`@functools.cache\` above the function.
- **A loop** (bottom-up): start from fib(0) and fib(1) and build upwards, keeping only the last two, as the lab does.

Recursion that calls itself several times is not always wasteful. When the calls work on **different** parts (the two halves of a list in merge sort, the two subtrees of a tree), nothing repeats and the tree of calls is exactly the work that must be done.`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'How many calls?',
      md: 'Interviewers like "how many times is fib called for fib(5)?". Count it with the rule calls(n) = 1 + calls(n − 1) + calls(n − 2), with calls(0) = calls(1) = 1: 1, 1, 3, 5, 9, 15. So 15 for fib(5), the number of boxes in the animation\'s tree.',
    },
    { t: 'check', ids: ['rc-tree-calls', 'rc-tree-shape', 'rc-tree-memo', 'rc-tree-fib'] },
  ],
}

export const limits: Page = {
  id: 'limits',
  title: 'When recursion overflows',
  summary: 'Every waiting call holds a stack frame. Go too deep and the stack runs out: what each language does then, and when to use a loop instead.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Each call that is still waiting keeps its frame on the stack, and the stack is small: usually 8 MB for a program's main thread on Linux, and 1 MB by default for each Java thread. A recursion that goes a million calls deep needs a million frames at the same time. Sooner or later the stack is full: a **stack overflow**.

What happens then depends on the language:

- **Python** stops much earlier on purpose: after 1,000 nested calls (by default) it raises **RecursionError**, which you can catch.
- **Java** throws **StackOverflowError**. JavaScript (Node.js) throws a **RangeError**: "Maximum call stack size exceeded".
- **C and C++** do not check. The program crashes with a segmentation fault, and nothing can catch it.
- **Rust** checks and stops the program with "thread 'main' has overflowed its stack".
- **Go** grows each goroutine's stack as needed, up to 1 GB, so a million calls deep works. Past the limit the program stops with "goroutine stack exceeds 1000000000-byte limit".`,
    },
    {
      t: 'lab',
      title: 'Too deep',
      code: {
        c: prog`
#include <stdio.h>

long long sum_to(long long n) {
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}

int main(void) {
    // 10,000 deep is fine. A million would crash with a segmentation
    // fault: C has no error to catch, the program is just killed.
    printf("recursive: %lld\n", sum_to(10000));
    long long total = 0;
    for (long long k = 1; k <= 10000; k++) {
        total += k;
    }
    printf("loop: %lld\n", total);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

long long sum_to(long long n) {
    if (n == 0) {
        return 0;
    }
    return n + sum_to(n - 1);
}

int main() {
    // 10,000 deep is fine. A million would crash with a segmentation
    // fault: there is no exception to catch, the program is just killed.
    std::cout << "recursive: " << sum_to(10000) << "\n";
    long long total = 0;
    for (long long k = 1; k <= 10000; k++) {
        total += k;
    }
    std::cout << "loop: " << total << "\n";
}
`,
        java: prog`
public class Main {
    static long sumTo(long n) {
        if (n == 0) {
            return 0;
        }
        return n + sumTo(n - 1);
    }

    public static void main(String[] args) {
        try {
            System.out.println("recursive: " + sumTo(1_000_000));
        } catch (StackOverflowError e) {
            System.out.println("recursive: " + e.getClass().getSimpleName());
        }
        long total = 0;
        for (long k = 1; k <= 1_000_000; k++) {
            total += k;
        }
        System.out.println("loop: " + total);
    }
}
`,
        python: prog`
def sum_to(n):
    if n == 0:
        return 0
    return n + sum_to(n - 1)


try:
    print("recursive:", sum_to(1_000_000))
except RecursionError as e:
    print("recursive:", type(e).__name__)
total = 0
for k in range(1, 1_000_001):
    total += k
print("loop:", total)
`,
        js: prog`
function sumTo(n) {
  if (n === 0) {
    return 0;
  }
  return n + sumTo(n - 1);
}

try {
  console.log("recursive:", sumTo(1_000_000));
} catch (e) {
  console.log("recursive:", e.name);
}
let total = 0;
for (let k = 1; k <= 1_000_000; k++) {
  total += k;
}
console.log("loop:", total);
`,
        go: prog`
package main

import "fmt"

func sumTo(n int) int {
	if n == 0 {
		return 0
	}
	return n + sumTo(n-1)
}

func main() {
	// Go grows the stack as needed, so a million calls deep is fine.
	fmt.Println("recursive:", sumTo(1_000_000))
	total := 0
	for k := 1; k <= 1_000_000; k++ {
		total += k
	}
	fmt.Println("loop:", total)
}
`,
        rust: prog`
fn sum_to(n: u64) -> u64 {
    if n == 0 {
        return 0;
    }
    n + sum_to(n - 1)
}

fn main() {
    // 10,000 deep is fine. A million would stop the program with
    // "thread 'main' has overflowed its stack": nothing can catch it.
    println!("recursive: {}", sum_to(10_000));
    let mut total: u64 = 0;
    for k in 1..=10_000 {
        total += k;
    }
    println!("loop: {total}");
}
`,
      },
      out: {
        c: 'recursive: 50005000\nloop: 50005000\n',
        cpp: 'recursive: 50005000\nloop: 50005000\n',
        java: 'recursive: StackOverflowError\nloop: 500000500000\n',
        python: 'recursive: RecursionError\nloop: 500000500000\n',
        js: 'recursive: RangeError\nloop: 500000500000\n',
        go: 'recursive: 500000500000\nloop: 500000500000\n',
        rust: 'recursive: 50005000\nloop: 50005000\n',
      },
      note: 'Java, Python and JavaScript try a million calls deep and catch the error; the loop gets the answer. Go manages it. C, C++ and Rust only go 10,000 deep here, because a million would kill the program, which this page cannot show as output.',
    },
    {
      t: 'compare',
      title: 'Going too deep',
      rows: [
        { aspect: 'Default limit', cells: { c: 'the thread\'s stack (8 MB on Linux)', cpp: 'the thread\'s stack (8 MB on Linux)', java: '1 MB per thread (`-Xss` to change)', python: '1,000 calls (`sys.setrecursionlimit`)', js: 'about 1 MB (`--stack-size`)', go: '1 GB per goroutine', rust: '8 MB main thread, 2 MB others' } },
        { aspect: 'What happens', cells: { c: 'segmentation fault', cpp: 'segmentation fault', java: '`StackOverflowError`', python: '`RecursionError`', js: '`RangeError`', go: 'fatal error, program stops', rust: 'program aborts' } },
        { aspect: 'Can it be caught?', cells: { c: 'no', cpp: 'no', java: 'yes, but rarely wise', python: 'yes', js: 'yes', go: 'no', rust: 'no' } },
      ],
    },
    {
      t: 'md',
      md: `## Recursion or a loop?

Any recursion can be rewritten as a loop, sometimes with an explicit stack in place of the call stack. Choose recursion when the problem **is** recursive (trees, nested structures, divide and conquer): the code mirrors the idea and the depth stays small (a balanced tree of a million items is only about 20 deep). Choose a loop when the recursion would just walk along a long list, as sum_to does: the depth equals the input size, and big inputs overflow.`,
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Raising the limit is not a fix',
          md: '`sys.setrecursionlimit(10**6)` only removes Python\'s own guard. The real C stack below it can still overflow, and then Python crashes outright instead of raising a catchable error. Rewrite deep recursion as a loop.',
        },
      ],
    },
    { t: 'check', ids: ['rc-lim-python', 'rc-lim-why', 'rc-lim-match', 'rc-lim-choose'] },
  ],
}
