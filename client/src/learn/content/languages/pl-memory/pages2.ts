import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Stack and heap — pages 4 and 5: when things are cleaned up (by hand, at the
 * end of a scope, or by a collector), and how deep calls can go before the
 * stack runs out.
 */

export const cleanup: Page = {
  id: 'cleanup',
  title: 'Cleaning up',
  summary: 'Memory is freed by you, by an owner at the end of its scope, or by a garbage collector. Files and connections need closing at a known moment, so every language has a way to tie cleanup to the end of a block.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `There are three ways a language gets memory back:

1. **By hand** (C). You call \`free\` for every \`malloc\`. Nothing happens unless you write it, so a forgotten \`free\` is a leak, and an early one is a crash waiting to happen.
2. **At the end of a scope** (C++ and Rust). An object that owns something cleans up in its **destructor** (C++) or its **Drop** (Rust), and the compiler runs that code exactly when the owner goes out of scope: at the closing brace, on a \`return\`, or while an exception or panic unwinds. You cannot forget it. C++ calls this **RAII**.
3. **By a garbage collector** (Java, Python, JavaScript, Go). Now and then the collector finds objects that nothing refers to any more and frees them. You never free memory yourself, but you also do not know **when** it happens. (CPython frees most objects the moment their last reference goes, but that is a detail of one implementation, not a promise of the language.)

A collector is fine for memory, because memory is all alike and a little late does not matter. It is **not** fine for a file, a network connection or a lock: those must be released at a known moment. So the collected languages add a way to run cleanup at the end of a block, even when the block exits early with an error:

- **Java**: \`try (var r = …) { … }\` calls \`r.close()\` at the end.
- **Python**: \`with … as r:\` calls \`__exit__\` at the end.
- **JavaScript**: \`try { … } finally { r.close(); }\`.
- **Go**: \`defer r.Close()\` runs when the function returns.`,
    },
    {
      t: 'lab',
      title: 'Closing at the end of a block',
      code: {
        c: prog`
#include <stdio.h>

struct Log {
    int open;
};

void log_open(struct Log *log) {
    log->open = 1;
    printf("open log\n");
}

void log_write(const struct Log *log, int n) {
    if (log->open) {
        printf("write %d\n", n);
    }
}

void log_close(struct Log *log) {
    log->open = 0;
    printf("close log\n");
}

int main(void) {
    {
        struct Log log;
        log_open(&log);
        log_write(&log, 1);
        log_write(&log, 2);
        log_close(&log);    // C cleans up nothing for you: forget this, and it never closes
    }
    printf("after the block\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

class Log {
public:
    Log() { std::cout << "open log\n"; }
    ~Log() { std::cout << "close log\n"; }   // the destructor
    void write(int n) { std::cout << "write " << n << "\n"; }
};

int main() {
    {
        Log log;
        log.write(1);
        log.write(2);
    }   // ~Log() runs here, even if write had thrown
    std::cout << "after the block\n";
}
`,
        java: prog`
public class Main {
    static class Log implements AutoCloseable {
        Log() {
            System.out.println("open log");
        }

        void write(int n) {
            System.out.println("write " + n);
        }

        @Override
        public void close() {
            System.out.println("close log");
        }
    }

    public static void main(String[] args) {
        try (Log log = new Log()) {
            log.write(1);
            log.write(2);
        }   // close() runs here, even after an exception
        System.out.println("after the block");
    }
}
`,
        python: prog`
class Log:
    def __enter__(self):
        print("open log")
        return self

    def write(self, n):
        print("write", n)

    def __exit__(self, *error):
        print("close log")
        return False  # do not hide an error, if there was one


with Log() as log:
    log.write(1)
    log.write(2)
# __exit__ has run here, even if the block raised
print("after the block")
`,
        js: prog`
class Log {
  constructor() {
    console.log("open log");
  }
  write(n) {
    console.log("write " + n);
  }
  close() {
    console.log("close log");
  }
}

{
  const log = new Log();
  try {
    log.write(1);
    log.write(2);
  } finally {
    log.close(); // runs even if write throws
  }
}
console.log("after the block");
`,
        go: prog`
package main

import "fmt"

type Log struct{}

func openLog() *Log {
	fmt.Println("open log")
	return &Log{}
}

func (l *Log) Write(n int) { fmt.Println("write", n) }

func (l *Log) Close() { fmt.Println("close log") }

func useLog() {
	l := openLog()
	defer l.Close() // runs when useLog returns, even after a panic
	l.Write(1)
	l.Write(2)
}

func main() {
	useLog()
	fmt.Println("after the block")
}
`,
        rust: prog`
struct Log;

impl Log {
    fn open() -> Log {
        println!("open log");
        Log
    }

    fn write(&self, n: i32) {
        println!("write {}", n);
    }
}

impl Drop for Log {
    fn drop(&mut self) {
        println!("close log"); // runs when the owner goes out of scope
    }
}

fn main() {
    {
        let log = Log::open();
        log.write(1);
        log.write(2);
    } // log is dropped here, even during a panic
    println!("after the block");
}
`,
      },
      out: {
        c: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
        cpp: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
        java: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
        python: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
        js: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
        go: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
        rust: 'open log\nwrite 1\nwrite 2\nclose log\nafter the block\n',
      },
      note: 'All seven print the same lines, but only C needed an explicit close call that a programmer could forget. C++ and Rust close in the destructor; Java, Python, JavaScript and Go use try-with-resources, with, finally and defer. Go\'s defer belongs to a function, not a block, which is why the log lives in its own function.',
    },
    {
      t: 'compare',
      title: 'Cleanup at a known moment',
      rows: [
        { aspect: 'How', cells: { c: 'call it yourself (or a `goto cleanup` label)', cpp: 'destructor `~T()` (RAII)', java: '`try (…) { }` with `AutoCloseable`', python: '`with … as x:`', js: '`try { } finally { }`', go: '`defer x.Close()`', rust: '`impl Drop`' } },
        { aspect: 'Runs at', cells: { c: 'wherever you wrote it', cpp: 'the end of the scope', java: 'the end of the try block', python: 'the end of the with block', js: 'the end of the try block', go: 'when the function returns', rust: 'the end of the scope' } },
        { aspect: 'On an error', cells: { c: 'only if every error path calls it', cpp: 'yes, while the exception unwinds', java: 'yes', python: 'yes (`__exit__` gets the error)', js: 'yes', go: 'yes, even during a panic', rust: 'yes, while a panic unwinds' } },
        { aspect: 'Memory itself', cells: { c: '`free`', cpp: 'freed by the destructor', java: 'garbage collector', python: 'reference counting and a collector', js: 'garbage collector', go: 'garbage collector', rust: 'freed by `drop`' } },
      ],
    },
    {
      t: 'only',
      langs: ['java', 'python', 'js', 'go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Do not wait for the collector to close a file',
          md: 'Java\'s old `finalize()` (now deprecated), Python\'s `__del__`, JavaScript\'s `FinalizationRegistry` and Go\'s `runtime.SetFinalizer` run "some time" after an object becomes garbage, or never if the program ends first. Use them only as a safety net. A program that opens files in a loop and relies on the collector can run out of file handles long before it runs out of memory.',
        },
      ],
    },
    { t: 'check', ids: ['mem-cln-order', 'mem-cln-match', 'mem-cln-gc', 'mem-cln-fill'] },
  ],
}

export const depth: Page = {
  id: 'depth',
  title: 'How deep can calls go?',
  summary: 'The stack is small, a few megabytes. Recursion a million calls deep overflows it: a crash in C, C++ and Rust, an error you can catch in Java, Python and JavaScript, and nothing at all in Go, whose stacks grow.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `The heap can grow to gigabytes, but the stack is **small**: the main thread usually gets about **8 MB** on Linux (1 MB on Windows), and other threads often less. Each call uses one frame, typically a few dozen to a few hundred bytes, so a chain of **tens of thousands** of calls is fine and a chain of **a million** is not.

Running past the end is a **stack overflow**, and the languages handle it very differently:

- **C and C++**: the program touches memory it does not own and the operating system kills it ("Segmentation fault"). Nothing to catch.
- **Rust**: the stack has a guard page; the program stops with "thread 'main' has overflowed its stack". Also not catchable.
- **Java**: throws \`StackOverflowError\`, which you can catch.
- **JavaScript**: throws \`RangeError: Maximum call stack size exceeded\`.
- **Python**: counts the depth itself and raises \`RecursionError\` at **1000** calls, long before the real stack is in danger. \`sys.setrecursionlimit\` raises the limit, at your own risk.
- **Go**: each goroutine starts with a tiny stack (a few KB) that **grows** as needed, up to 1 GB. A million calls deep simply works.

The cure is the same everywhere: when the depth grows with the input (a long list, a deep tree, a big number), use a **loop** with your own stack or counter. Recursion is perfect when the depth stays small, such as about log₂ n for a balanced tree or for binary search.`,
    },
    {
      t: 'lab',
      title: 'A million calls deep',
      code: {
        c: prog`
#include <stdio.h>

// sum(n) = n + sum(n - 1) a million calls deep needs far more than the
// usual 8 MB of stack. In C that is a crash (a segmentation fault), not an
// error you can catch, so this program runs only the loop.
long long sum_loop(int n) {
    long long total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    return total;
}

int main(void) {
    int n = 1000000;
    printf("recursion %d deep: not run (it would crash the program)\n", n);
    printf("sum with a loop: %lld\n", sum_loop(n));
    return 0;
}
`,
        cpp: prog`
#include <iostream>

// sum(n) = n + sum(n - 1) a million calls deep needs far more than the
// usual 8 MB of stack. In C++ that is a crash (a segmentation fault), not
// an exception you can catch, so this program runs only the loop.
long long sumLoop(int n) {
    long long total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    return total;
}

int main() {
    int n = 1000000;
    std::cout << "recursion " << n << " deep: not run (it would crash the program)\n";
    std::cout << "sum with a loop: " << sumLoop(n) << "\n";
}
`,
        java: prog`
public class Main {
    static long sumRec(int n) {
        return n == 0 ? 0 : n + sumRec(n - 1);
    }

    static long sumLoop(int n) {
        long total = 0;
        for (int i = 1; i <= n; i++) {
            total += i;
        }
        return total;
    }

    public static void main(String[] args) {
        int n = 1_000_000;
        try {
            System.out.println("recursion " + n + " deep: " + sumRec(n));
        } catch (StackOverflowError e) {
            System.out.println("recursion " + n + " deep: StackOverflowError caught");
        }
        System.out.println("sum with a loop: " + sumLoop(n));
    }
}
`,
        python: prog`
import sys


def sum_rec(n):
    return 0 if n == 0 else n + sum_rec(n - 1)


n = 1_000_000
print("Python's limit:", sys.getrecursionlimit())
try:
    print(f"recursion {n} deep:", sum_rec(n))
except RecursionError:
    print(f"recursion {n} deep: RecursionError caught")
print("sum with a loop:", sum(range(1, n + 1)))
`,
        js: prog`
function sumRec(n) {
  return n === 0 ? 0 : n + sumRec(n - 1);
}

function sumLoop(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) total += i;
  return total;
}

const n = 1000000;
try {
  console.log("recursion " + n + " deep: " + sumRec(n));
} catch (e) {
  if (!(e instanceof RangeError)) throw e;
  console.log("recursion " + n + " deep: RangeError caught");
}
console.log("sum with a loop: " + sumLoop(n));
`,
        go: prog`
package main

import "fmt"

func sumRec(n int) int {
	if n == 0 {
		return 0
	}
	return n + sumRec(n-1)
}

func sumLoop(n int) int {
	total := 0
	for i := 1; i <= n; i++ {
		total += i
	}
	return total
}

func main() {
	n := 1_000_000
	// A goroutine's stack starts small and grows when it fills up.
	fmt.Printf("recursion %d deep: %d\n", n, sumRec(n))
	fmt.Println("sum with a loop:", sumLoop(n))
}
`,
        rust: prog`
use std::thread;

fn sum_rec(n: u64) -> u64 {
    if n == 0 { 0 } else { n + sum_rec(n - 1) }
}

fn main() {
    let n: u64 = 1_000_000;
    // On the main thread's 8 MB this could overflow, and Rust would stop the
    // program. A thread can be given a bigger stack: here 256 MB.
    let deep = thread::Builder::new()
        .stack_size(256 * 1024 * 1024)
        .spawn(move || sum_rec(n))
        .expect("could not start the thread")
        .join()
        .expect("the thread failed");
    println!("recursion {} deep: {} (on a thread with a 256 MB stack)", n, deep);
    let looped: u64 = (1..=n).sum();
    println!("sum with a loop: {}", looped);
}
`,
      },
      out: {
        c: 'recursion 1000000 deep: not run (it would crash the program)\nsum with a loop: 500000500000\n',
        cpp: 'recursion 1000000 deep: not run (it would crash the program)\nsum with a loop: 500000500000\n',
        java: 'recursion 1000000 deep: StackOverflowError caught\nsum with a loop: 500000500000\n',
        python: 'Python\'s limit: 1000\nrecursion 1000000 deep: RecursionError caught\nsum with a loop: 500000500000\n',
        js: 'recursion 1000000 deep: RangeError caught\nsum with a loop: 500000500000\n',
        go: 'recursion 1000000 deep: 500000500000\nsum with a loop: 500000500000\n',
        rust: 'recursion 1000000 deep: 500000500000 (on a thread with a 256 MB stack)\nsum with a loop: 500000500000\n',
      },
      note: 'The loop gives 500000500000 in every language. The recursion splits them: Java, Python and JavaScript throw an error you can catch; Go just works, because its stack grows; Rust works only on a thread given a big stack; C and C++ would crash, so they do not try. The total needs 64 bits: it is far past the 2,147,483,647 an int holds.',
    },
    {
      t: 'compare',
      title: 'Too deep',
      rows: [
        { aspect: 'What happens', cells: { c: 'segmentation fault', cpp: 'segmentation fault', java: '`StackOverflowError` (catchable)', python: '`RecursionError` (catchable)', js: '`RangeError` (catchable)', go: 'the stack grows (fatal past 1 GB)', rust: 'the program stops: "has overflowed its stack"' } },
        { aspect: 'Usual limit', cells: { c: 'about 8 MB on Linux', cpp: 'about 8 MB on Linux', java: '512 KB to 1 MB per thread (`-Xss`)', python: '1000 calls (`sys.setrecursionlimit`)', js: 'about 10,000 calls in Node', go: '1 GB per goroutine', rust: '8 MB main thread, 2 MB others' } },
        { aspect: 'Make it bigger', cells: { c: '`ulimit -s` or a thread attribute', cpp: '`ulimit -s` or a thread attribute', java: '`java -Xss16m`, or a `Thread` with a stack size', python: '`sys.setrecursionlimit(n)`', js: '`node --stack-size=…` (risky)', go: '`debug.SetMaxStack`', rust: '`thread::Builder::stack_size`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Tail calls do not save you here',
      md: 'In `return n + sum(n - 1)` the addition happens **after** the inner call returns, so every frame must wait. Even `return sum(n - 1, acc + n)`, where nothing is left to do, is turned into a loop only by some compilers (GCC and Clang with optimisation, often LLVM for Rust) and never by Java, Python or Go. JavaScript\'s standard asks for it, but only Safari does it. Do not count on it: write the loop.',
    },
    { t: 'check', ids: ['mem-dep-why', 'mem-dep-catch', 'mem-dep-loop', 'mem-dep-frames'] },
  ],
}
