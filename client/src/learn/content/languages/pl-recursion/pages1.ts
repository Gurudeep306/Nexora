import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Recursion — pages 1 to 3: a function that calls itself, thinking
 * recursively, and work done before and after the recursive call.
 */

export const basics: Page = {
  id: 'basics',
  title: 'A function that calls itself',
  summary: 'Recursion: solving a problem with a smaller copy of the same problem. The base case, the recursive case, and the stack that holds every waiting call.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A function is **recursive** when it calls itself. That sounds circular, but it works as long as every call is on a **smaller** problem and the smallest problems are answered directly.

Factorial is the classic example: 4! = 4 × 3 × 2 × 1. Notice that 4! = 4 × 3!, and 3! = 3 × 2!, and so on. So:

- **Base case**: 0! = 1. Answered directly, with no further call.
- **Recursive case**: n! = n × (n − 1)!. One step of work, plus a call on a smaller n.

Every recursive function needs both. Without a base case, or if the calls never reach it, the calls go on until the stack runs out.

Nothing special happens in the machine. A recursive call is an ordinary call: it gets a **new stack frame** with its own copy of n, exactly as the functions topic showed. So fact(4) and fact(3) each have their own n, and fact(4) simply waits, frame kept on the stack, until fact(3) returns.`,
    },
    { t: 'viz', algo: 'pl-rec-fact', caption: 'Calls pile up until the base case; then each frame does its multiplication and is wiped.' },
    {
      t: 'lab',
      title: 'Factorial',
      code: {
        c: prog`
#include <stdio.h>

long long fact(int n) {
    if (n == 0) {
        return 1;                        // base case
    }
    return n * fact(n - 1);              // recursive case: a smaller n
}

int main(void) {
    printf("0! = %lld\n", fact(0));
    printf("5! = %lld\n", fact(5));
    printf("10! = %lld\n", fact(10));
    return 0;
}
`,
        cpp: prog`
#include <iostream>

long long fact(int n) {
    if (n == 0) {
        return 1;                        // base case
    }
    return n * fact(n - 1);              // recursive case: a smaller n
}

int main() {
    std::cout << "0! = " << fact(0) << "\n";
    std::cout << "5! = " << fact(5) << "\n";
    std::cout << "10! = " << fact(10) << "\n";
}
`,
        java: prog`
public class Main {
    static long fact(int n) {
        if (n == 0) {
            return 1;                    // base case
        }
        return n * fact(n - 1);          // recursive case: a smaller n
    }

    public static void main(String[] args) {
        System.out.println("0! = " + fact(0));
        System.out.println("5! = " + fact(5));
        System.out.println("10! = " + fact(10));
    }
}
`,
        python: prog`
def fact(n):
    if n == 0:
        return 1                        # base case
    return n * fact(n - 1)              # recursive case: a smaller n


print("0! =", fact(0))
print("5! =", fact(5))
print("10! =", fact(10))
`,
        js: prog`
function fact(n) {
  if (n === 0) {
    return 1;                           // base case
  }
  return n * fact(n - 1);               // recursive case: a smaller n
}

console.log("0! =", fact(0));
console.log("5! =", fact(5));
console.log("10! =", fact(10));
`,
        go: prog`
package main

import "fmt"

func fact(n int) int {
	if n == 0 {
		return 1 // base case
	}
	return n * fact(n-1) // recursive case: a smaller n
}

func main() {
	fmt.Println("0! =", fact(0))
	fmt.Println("5! =", fact(5))
	fmt.Println("10! =", fact(10))
}
`,
        rust: prog`
fn fact(n: u64) -> u64 {
    if n == 0 {
        return 1; // base case
    }
    n * fact(n - 1) // recursive case: a smaller n
}

fn main() {
    println!("0! = {}", fact(0));
    println!("5! = {}", fact(5));
    println!("10! = {}", fact(10));
}
`,
      },
      out: {
        c: '0! = 1\n5! = 120\n10! = 3628800\n',
        cpp: '0! = 1\n5! = 120\n10! = 3628800\n',
        java: '0! = 1\n5! = 120\n10! = 3628800\n',
        python: '0! = 1\n5! = 120\n10! = 3628800\n',
        js: '0! = 1\n5! = 120\n10! = 3628800\n',
        go: '0! = 1\n5! = 120\n10! = 3628800\n',
        rust: '0! = 1\n5! = 120\n10! = 3628800\n',
      },
      note: 'Factorials grow fast: 21! no longer fits in 64 bits: in C and C++ that overflow is undefined behaviour, Java and Go silently wrap around, and Rust panics in a debug build. Python\'s ints grow as needed. JavaScript numbers lose exactness above 2^53, so use BigInt (fact(21n)) for big factorials.',
    },
    {
      t: 'md',
      md: `## Two questions for every recursive function

1. **What is the smallest case, and its answer?** (0! = 1; an empty list sums to 0; a one-letter word is its own reverse.)
2. **How does a slightly smaller answer give the full answer?** (n! = n × (n − 1)!.)

If every call moves toward the base case, the function ends. If some call does not, for example fact(-1), which goes -2, -3, … and never meets 0, it never ends: the stack overflows.`,
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'A base case that is never reached',
      md: '`fact(-1)` skips past 0 and recurses until the stack runs out. Guard against inputs the base case cannot catch: `if (n <= 0) return 1;`, or reject negative n before the first call.',
    },
    { t: 'check', ids: ['rc-bas-parts', 'rc-bas-out', 'rc-bas-frames', 'rc-bas-neg'] },
  ],
}

export const thinking: Page = {
  id: 'thinking',
  title: 'Thinking recursively',
  summary: 'Trust the smaller call: describe the answer in terms of a smaller version of the same problem, and let the calls do the rest.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Tracing every frame works for factorial, but it does not scale. The trick that does is the **leap of faith**: when you write the recursive case, assume the smaller call already works, and ask only "given that answer, how do I finish?"

To sum a list: assume \`sum(rest)\` already gives the sum of everything after the first item. Then the whole sum is \`first + sum(rest)\`. That, plus "the empty list sums to 0", is the whole function. You never trace beyond one level.

This is the same idea as proof by **induction** in mathematics: prove the base case, prove that the case for n − 1 gives the case for n, and it holds for every n.`,
    },
    { t: 'viz', algo: 'pl-rec-sum', caption: 'Each call takes the first item of its part and trusts the next call with the rest.' },
    {
      t: 'md',
      md: `## Making the problem smaller

There are a few usual ways to shrink a problem:

- **One less**: n → n − 1 (factorial, a power b^e = b × b^(e−1)).
- **One digit less**: n → n / 10 drops the last digit, and n % 10 is that digit.
- **One item less**: a list → the list without its first item (often done by passing a start index instead of copying).
- **Half**: n → n / 2 (binary search, fast powers, merge sort). These go very deep only for huge inputs: halving a million takes 20 steps.`,
    },
    {
      t: 'lab',
      title: 'Digits and powers',
      code: {
        c: prog`
#include <stdio.h>

int digit_sum(int n) {
    if (n < 10) {
        return n;                        // one digit: its own sum
    }
    return n % 10 + digit_sum(n / 10);   // last digit + the sum of the others
}

long long power(long long b, int e) {
    if (e == 0) {
        return 1;                        // b^0 = 1
    }
    return b * power(b, e - 1);          // b^e = b * b^(e-1)
}

int main(void) {
    printf("digit sum of 4721: %d\n", digit_sum(4721));
    printf("2^10 = %lld\n", power(2, 10));
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int digit_sum(int n) {
    if (n < 10) {
        return n;                        // one digit: its own sum
    }
    return n % 10 + digit_sum(n / 10);   // last digit + the sum of the others
}

long long power(long long b, int e) {
    if (e == 0) {
        return 1;                        // b^0 = 1
    }
    return b * power(b, e - 1);          // b^e = b * b^(e-1)
}

int main() {
    std::cout << "digit sum of 4721: " << digit_sum(4721) << "\n";
    std::cout << "2^10 = " << power(2, 10) << "\n";
}
`,
        java: prog`
public class Main {
    static int digitSum(int n) {
        if (n < 10) {
            return n;                    // one digit: its own sum
        }
        return n % 10 + digitSum(n / 10); // last digit + the sum of the others
    }

    static long power(long b, int e) {
        if (e == 0) {
            return 1;                    // b^0 = 1
        }
        return b * power(b, e - 1);      // b^e = b * b^(e-1)
    }

    public static void main(String[] args) {
        System.out.println("digit sum of 4721: " + digitSum(4721));
        System.out.println("2^10 = " + power(2, 10));
    }
}
`,
        python: prog`
def digit_sum(n):
    if n < 10:
        return n                        # one digit: its own sum
    return n % 10 + digit_sum(n // 10)  # last digit + the sum of the others


def power(b, e):
    if e == 0:
        return 1                        # b^0 = 1
    return b * power(b, e - 1)          # b^e = b * b^(e-1)


print("digit sum of 4721:", digit_sum(4721))
print("2^10 =", power(2, 10))
`,
        js: prog`
function digitSum(n) {
  if (n < 10) {
    return n;                           // one digit: its own sum
  }
  return (n % 10) + digitSum(Math.floor(n / 10)); // last digit + the others
}

function power(b, e) {
  if (e === 0) {
    return 1;                           // b^0 = 1
  }
  return b * power(b, e - 1);           // b^e = b * b^(e-1)
}

console.log("digit sum of 4721:", digitSum(4721));
console.log("2^10 =", power(2, 10));
`,
        go: prog`
package main

import "fmt"

func digitSum(n int) int {
	if n < 10 {
		return n // one digit: its own sum
	}
	return n%10 + digitSum(n/10) // last digit + the sum of the others
}

func power(b, e int) int {
	if e == 0 {
		return 1 // b^0 = 1
	}
	return b * power(b, e-1) // b^e = b * b^(e-1)
}

func main() {
	fmt.Println("digit sum of 4721:", digitSum(4721))
	fmt.Println("2^10 =", power(2, 10))
}
`,
        rust: prog`
fn digit_sum(n: u32) -> u32 {
    if n < 10 {
        return n; // one digit: its own sum
    }
    n % 10 + digit_sum(n / 10) // last digit + the sum of the others
}

fn power(b: u64, e: u32) -> u64 {
    if e == 0 {
        return 1; // b^0 = 1
    }
    b * power(b, e - 1) // b^e = b * b^(e-1)
}

fn main() {
    println!("digit sum of 4721: {}", digit_sum(4721));
    println!("2^10 = {}", power(2, 10));
}
`,
      },
      out: {
        c: 'digit sum of 4721: 14\n2^10 = 1024\n',
        cpp: 'digit sum of 4721: 14\n2^10 = 1024\n',
        java: 'digit sum of 4721: 14\n2^10 = 1024\n',
        python: 'digit sum of 4721: 14\n2^10 = 1024\n',
        js: 'digit sum of 4721: 14\n2^10 = 1024\n',
        go: 'digit sum of 4721: 14\n2^10 = 1024\n',
        rust: 'digit sum of 4721: 14\n2^10 = 1024\n',
      },
      note: 'Read each function as one sentence: "the digit sum is the last digit plus the digit sum of the rest". JavaScript needs Math.floor because / does not drop the fraction; Python uses //.',
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Half instead of one less',
      md: 'power(b, e) above makes e calls. Splitting in half does far better: b^e = (b^(e/2))² when e is even. Then 2^1000 needs about 10 halvings plus a few extra multiplications instead of 1000 calls. This "fast power" is the same divide-and-conquer idea as binary search and merge sort.',
    },
    { t: 'check', ids: ['rc-thk-faith', 'rc-thk-digits', 'rc-thk-fill', 'rc-thk-half'] },
  ],
}

export const order: Page = {
  id: 'order',
  title: 'Before and after the call',
  summary: 'Work done before the recursive call happens on the way down; work done after it happens on the way back up, in reverse order.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A recursive function can do work at two moments: **before** its recursive call (on the way down, as the frames pile up) and **after** it (on the way back up, as the frames are wiped). Work after the call runs in **reverse order**, because the deepest call finishes first.

This is why recursion is handy whenever something has to come out backwards. Turning 13 into binary gives its bits from last to first (13 % 2 = 1, then 6 % 2 = 0, …). Printing each bit *after* the recursive call prints them first to last.`,
    },
    {
      t: 'lab',
      title: 'Down and up',
      code: {
        c: prog`
#include <stdio.h>

void show(int n) {
    if (n == 0) {
        return;
    }
    printf("down %d\n", n);              // before the call: on the way down
    show(n - 1);
    printf("up %d\n", n);                // after the call: on the way back up
}

void binary(int n) {
    if (n >= 2) {
        binary(n / 2);                   // print the earlier bits first
    }
    printf("%d", n % 2);                 // then this one
}

int main(void) {
    show(3);
    printf("13 in binary: ");
    binary(13);
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

void show(int n) {
    if (n == 0) {
        return;
    }
    std::cout << "down " << n << "\n";   // before the call: on the way down
    show(n - 1);
    std::cout << "up " << n << "\n";     // after the call: on the way back up
}

void binary(int n) {
    if (n >= 2) {
        binary(n / 2);                   // print the earlier bits first
    }
    std::cout << n % 2;                  // then this one
}

int main() {
    show(3);
    std::cout << "13 in binary: ";
    binary(13);
    std::cout << "\n";
}
`,
        java: prog`
public class Main {
    static void show(int n) {
        if (n == 0) {
            return;
        }
        System.out.println("down " + n); // before the call: on the way down
        show(n - 1);
        System.out.println("up " + n);   // after the call: on the way back up
    }

    static void binary(int n) {
        if (n >= 2) {
            binary(n / 2);               // print the earlier bits first
        }
        System.out.print(n % 2);         // then this one
    }

    public static void main(String[] args) {
        show(3);
        System.out.print("13 in binary: ");
        binary(13);
        System.out.println();
    }
}
`,
        python: prog`
def show(n):
    if n == 0:
        return
    print("down", n)                    # before the call: on the way down
    show(n - 1)
    print("up", n)                      # after the call: on the way back up


def binary(n):
    if n >= 2:
        binary(n // 2)                  # print the earlier bits first
    print(n % 2, end="")                # then this one


show(3)
print("13 in binary: ", end="")
binary(13)
print()
`,
        js: prog`
function show(n) {
  if (n === 0) {
    return;
  }
  console.log("down", n);               // before the call: on the way down
  show(n - 1);
  console.log("up", n);                 // after the call: on the way back up
}

function binary(n) {
  if (n >= 2) {
    binary(Math.floor(n / 2));          // print the earlier bits first
  }
  process.stdout.write(String(n % 2));  // then this one, with no newline
}

show(3);
process.stdout.write("13 in binary: ");
binary(13);
console.log();
`,
        go: prog`
package main

import "fmt"

func show(n int) {
	if n == 0 {
		return
	}
	fmt.Println("down", n) // before the call: on the way down
	show(n - 1)
	fmt.Println("up", n) // after the call: on the way back up
}

func binary(n int) {
	if n >= 2 {
		binary(n / 2) // print the earlier bits first
	}
	fmt.Print(n % 2) // then this one
}

func main() {
	show(3)
	fmt.Print("13 in binary: ")
	binary(13)
	fmt.Println()
}
`,
        rust: prog`
fn show(n: u32) {
    if n == 0 {
        return;
    }
    println!("down {n}"); // before the call: on the way down
    show(n - 1);
    println!("up {n}"); // after the call: on the way back up
}

fn binary(n: u32) {
    if n >= 2 {
        binary(n / 2); // print the earlier bits first
    }
    print!("{}", n % 2); // then this one
}

fn main() {
    show(3);
    print!("13 in binary: ");
    binary(13);
    println!();
}
`,
      },
      out: {
        c: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
        cpp: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
        java: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
        python: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
        js: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
        go: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
        rust: 'down 3\ndown 2\ndown 1\nup 1\nup 2\nup 3\n13 in binary: 1101\n',
      },
      note: 'The "up" lines come out in reverse: show(1) is the deepest call, so it finishes, and prints, first. binary(13) works the same way: binary(1) prints the first bit, then each waiting call adds its own bit after it.',
    },
    {
      t: 'compare',
      title: 'Printing without a newline',
      rows: [
        { aspect: 'Print, no newline', cells: { c: '`printf("%d", x)`', cpp: '`std::cout << x`', java: '`System.out.print(x)`', python: '`print(x, end="")`', js: '`process.stdout.write(String(x))`', go: '`fmt.Print(x)`', rust: '`print!("{x}")`' } },
        { aspect: 'Just a newline', cells: { c: '`printf("\\n")`', cpp: '`std::cout << "\\n"`', java: '`System.out.println()`', python: '`print()`', js: '`console.log()`', go: '`fmt.Println()`', rust: '`println!()`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Tail calls',
      md: 'When the recursive call is the very last thing a function does, with no work after it (`return f(n - 1, acc * n)`), it is a **tail call**. Some languages (Scheme, and C or C++ with optimisation on) can reuse the frame, so the recursion runs in constant stack space, like a loop. Do not rely on it in the seven languages here: C and C++ compilers may do it but need not, and JavaScript\'s standard asks for it but only Safari does it.',
    },
    { t: 'check', ids: ['rc-ord-out', 'rc-ord-why', 'rc-ord-bin', 'rc-ord-tail'] },
  ],
}
