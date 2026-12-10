import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Numbers and arithmetic — pages 1 and 2: whole numbers and their limits,
 * and integer division with remainders.
 */

export const integers: Page = {
  id: 'integers',
  title: 'Whole numbers and their limits',
  summary: 'Why an int has a largest value, what happens when you go past it in each language, and how to pick a size.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `An odometer in a car has a fixed number of wheels. With six wheels it shows 000000 to 999999, and one more kilometre after 999999 shows 000000 again: the 1 that should appear on the left has no wheel to go on.

Integers in most languages work the same way, in binary. An \`int\` in C, C++, Java and Rust (\`i32\`) is **32 bits**, so it has 2³² = 4,294,967,296 patterns. A **signed** int spends half of them on negative numbers (using *two's complement*, where the leftmost bit counts as −2³¹), so its range is −2,147,483,648 to 2,147,483,647. An **unsigned** int uses all of them for 0 to 4,294,967,295.

Watch it happen with 8 bits, where the numbers are small enough to see. Start at 125 and count past 127, then try 253 and count past 255.`,
    },
    { t: 'viz', algo: 'pl-num-wrap', caption: 'The bits wrap around like an odometer. What the program sees depends on whether the language reads them as signed or unsigned, and on what it promises to do.' },
    {
      t: 'md',
      md: `Going past the limit is called **overflow**, and here the languages genuinely differ. It is one of the most important things to know about the one you use.`,
    },
    {
      t: 'lab',
      title: 'The biggest int, plus one',
      code: {
        c: prog`
#include <stdio.h>
#include <limits.h>   // INT_MAX, UINT_MAX and friends

int main(void) {
    printf("int max: %d\n", INT_MAX);
    unsigned int u = UINT_MAX;
    u = u + 1;   // unsigned arithmetic is defined to wrap around
    printf("unsigned max + 1: %u\n", u);
    long long wide = INT_MAX;   // a 64-bit type has room
    printf("with a wider type: %lld\n", wide + 1);
    // INT_MAX + 1 on an int would be undefined behaviour: never do it
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <limits>

int main() {
    int top = std::numeric_limits<int>::max();
    std::cout << "int max: " << top << "\n";
    unsigned int u = std::numeric_limits<unsigned int>::max();
    u = u + 1;   // unsigned arithmetic is defined to wrap around
    std::cout << "unsigned max + 1: " << u << "\n";
    long long wide = top;   // a 64-bit type has room
    std::cout << "with a wider type: " << wide + 1 << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int top = Integer.MAX_VALUE;
        System.out.println("int max: " + top);
        System.out.println("max + 1: " + (top + 1));   // Java defines it: wraps around
        long wide = top;                                // long is 64 bits
        System.out.println("with a wider type: " + (wide + 1));
        try {
            Math.addExact(top, 1);                      // or ask for an error instead
        } catch (ArithmeticException e) {
            System.out.println("addExact: " + e.getMessage());
        }
    }
}
`,
        python: prog`
top = 2**31 - 1          # ** is "to the power of"
print("int max in C or Java:", top)
print("plus one:", top + 1)          # Python ints have no fixed size
print("2 ** 100:", 2 ** 100)         # they grow as large as memory allows
`,
        js: prog`
// All JavaScript numbers are 64-bit floating point: whole numbers are exact up to 2**53
console.log("2**53:", 2 ** 53);
console.log("2**53 + 1:", 2 ** 53 + 1);   // cannot be stored: rounds back down
console.log("safe max:", Number.MAX_SAFE_INTEGER);
console.log("with BigInt:", 2n ** 53n + 1n);   // BigInt: exact, any size
`,
        go: prog`
package main

import (
	"fmt"
	"math"
)

func main() {
	var top int32 = math.MaxInt32
	fmt.Println("int32 max:", top)
	top++ // Go defines it: wraps around
	fmt.Println("max + 1:", top)
	var wide int64 = math.MaxInt32
	fmt.Println("with a wider type:", wide+1)
}
`,
        rust: prog`
fn main() {
    let top = i32::MAX;
    println!("i32 max: {top}");
    // top + 1 would stop the program in a debug build ("attempt to add with overflow").
    // Rust makes you choose what overflow means:
    println!("wrapping_add: {}", top.wrapping_add(1));
    println!("checked_add: {:?}", top.checked_add(1)); // None means "it did not fit"
    println!("with a wider type: {}", top as i64 + 1);
}
`,
      },
      out: {
        c: 'int max: 2147483647\nunsigned max + 1: 0\nwith a wider type: 2147483648\n',
        cpp: 'int max: 2147483647\nunsigned max + 1: 0\nwith a wider type: 2147483648\n',
        java: 'int max: 2147483647\nmax + 1: -2147483648\nwith a wider type: 2147483648\naddExact: integer overflow\n',
        python: 'int max in C or Java: 2147483647\nplus one: 2147483648\n2 ** 100: 1267650600228229401496703205376\n',
        js: '2**53: 9007199254740992\n2**53 + 1: 9007199254740992\nsafe max: 9007199254740991\nwith BigInt: 9007199254740993n\n',
        go: 'int32 max: 2147483647\nmax + 1: -2147483648\nwith a wider type: 2147483648\n',
        rust: 'i32 max: 2147483647\nwrapping_add: -2147483648\nchecked_add: None\nwith a wider type: 2147483648\n',
      },
    },
    {
      t: 'compare',
      title: 'When an integer overflows',
      rows: [
        { aspect: 'Signed overflow', cells: { c: '**undefined behaviour**: the compiler may assume it never happens', cpp: '**undefined behaviour**', java: 'wraps around (defined)', python: 'cannot happen: ints grow', js: 'past 2⁵³, whole numbers lose exactness silently', go: 'wraps around (defined)', rust: 'debug build: the program stops (panics); release build: wraps' } },
        { aspect: 'Unsigned overflow', cells: { c: 'wraps around (defined)', cpp: 'wraps around (defined)', java: 'no unsigned types (except `char`)', python: 'no unsigned types', js: 'no unsigned types', go: 'wraps around (defined)', rust: 'like signed' } },
        { aspect: 'Ask for an error', cells: { c: '`__builtin_add_overflow` (GCC, Clang); `ckd_add` in C23', cpp: '`__builtin_add_overflow` (GCC, Clang)', java: '`Math.addExact`, `multiplyExact`', python: 'not needed', js: 'use `BigInt`', go: 'check by hand, or `math/bits`', rust: '`checked_add` (gives `None`), `overflowing_add`' } },
        { aspect: 'The usual int', cells: { c: '`int`: 32 bits on today\'s machines (16 at least)', cpp: '`int`: 32 bits on today\'s machines', java: '`int`: always 32 bits', python: '`int`: unlimited', js: '`number`: 64-bit float', go: '`int`: 64 bits on 64-bit machines', rust: '`i32` by default' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Overflow is a common wrong answer',
      md: 'Ten numbers of up to 10⁹ add up to 10¹⁰, far past an int\'s 2.1 × 10⁹. In C, C++ and Java, use `long long` / `long` (64 bits, up to about 9.2 × 10¹⁸) for sums, products and counts that can grow. In Go, `int` is already 64 bits on the judge; in Rust choose `i64` or `u64`. And in C and C++, signed overflow is not "just a wrong number": it is undefined behaviour, and an optimising compiler may remove the very `if` you wrote to detect it.',
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'md',
          md: `### The sizes C and C++ promise

The standards promise only **minimum** sizes: \`short\` and \`int\` at least 16 bits, \`long\` at least 32, \`long long\` at least 64. On the 64-bit Linux machines that run your code here, \`int\` is 32 bits and \`long\` is 64; on 64-bit Windows, \`long\` is still 32. When the exact size matters, include \`<stdint.h>\` (\`<cstdint>\` in C++) and say it: \`int32_t\`, \`int64_t\`, \`uint8_t\`.`,
        },
      ],
    },
    { t: 'check', ids: ['pn-int-range', 'pn-int-java', 'pn-int-sum', 'pn-int-byte', 'pn-int-js'] },
    {
      t: 'md',
      md: `## Sources

Read for this topic and explained here in our own words and examples:

- Bryant & O'Hallaron, *Computer Systems: A Programmer's Perspective* (3e), ch. 2.2–2.4 (integer representations, two's complement, integer arithmetic, floating point).
- Kernighan & Ritchie, *The C Programming Language* (2e), ch. 2.2 and 2.5–2.7, 2.12 (types and sizes, arithmetic operators, conversions, precedence).
- Seacord, *Effective C*, ch. 3 (arithmetic types, overflow and wraparound).
- Stroustrup, *A Tour of C++* (3e), ch. 1.4 (types and arithmetic).
- Bloch, *Effective Java* (3e), item 60 (avoid float and double if exact answers are required).
- Ramalho, *Fluent Python* (2e), and the Python tutorial §3.1.1 (numbers) and §15 (floating-point arithmetic: issues and limitations).
- Flanagan, *JavaScript: The Definitive Guide* (7e), ch. 3.2 (numbers, BigInt).
- Donovan & Kernighan, *The Go Programming Language*, ch. 3.1–3.2 (integers, floating-point numbers) and 3.6 (constants).
- Klabnik & Nichols, *The Rust Programming Language*, ch. 3.2 (scalar types, integer overflow).
- Official: the C17 standard (N2176, 6.2.5, 6.3.1, 6.5.5 on / and %), the Java Language Specification §4.2 and §15.17, the Python Language Reference §6.7 (binary arithmetic operations), ECMAScript §6.1.6 (the Number type), the Go specification ("Arithmetic operators", "Integer overflow", "Constants"), the Rust Reference ("Arithmetic and logical binary operators", "Overflow"), IEEE 754-2019.`,
    },
  ],
}

export const division: Page = {
  id: 'division',
  title: 'Division and remainders',
  summary: 'Integer division throws away the fraction, but which way it rounds, and what % gives for negative numbers, depends on the language.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Share 7 sweets among 2 children: each gets 3, and 1 is left over. That is **integer division**: the quotient 3 and the **remainder** 1, which \`%\` gives you. The two always fit together:

$$a = b \\times q + r$$

For positive numbers every language agrees. For **negative** numbers, the exact answer of −7 ÷ 2 is −3.5, and there are two reasonable whole numbers to pick: −3 (cut the fraction off, **toward zero**) or −4 (**round down**, the *floor*). Languages chose differently, and the remainder changes to keep the equation true. Try a = −7, b = 2, then a = 7, b = −2.`,
    },
    { t: 'viz', algo: 'pl-num-divide', caption: 'Toward zero gives a remainder with the sign of a; rounding down gives one with the sign of b.' },
    {
      t: 'lab',
      title: 'Positive and negative division',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("7 / 2 = %d, 7 %% 2 = %d\n", 7 / 2, 7 % 2);       // %% prints one %
    printf("-7 / 2 = %d, -7 %% 2 = %d\n", -7 / 2, -7 % 2);   // toward zero
    printf("7.0 / 2 = %.1f\n", 7.0 / 2);                     // a double: no rounding
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "7 / 2 = " << 7 / 2 << ", 7 % 2 = " << 7 % 2 << "\n";
    std::cout << "-7 / 2 = " << -7 / 2 << ", -7 % 2 = " << -7 % 2 << "\n";   // toward zero
    std::cout << "7.0 / 2 = " << 7.0 / 2 << "\n";                            // a double
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("7 / 2 = " + 7 / 2 + ", 7 % 2 = " + 7 % 2);
        System.out.println("-7 / 2 = " + -7 / 2 + ", -7 % 2 = " + -7 % 2);   // toward zero
        System.out.println("floorDiv(-7, 2) = " + Math.floorDiv(-7, 2) + ", floorMod(-7, 2) = " + Math.floorMod(-7, 2));
        System.out.println("7.0 / 2 = " + 7.0 / 2);
    }
}
`,
        python: prog`
print("7 // 2 =", 7 // 2, ", 7 % 2 =", 7 % 2)        # // is integer division
print("-7 // 2 =", -7 // 2, ", -7 % 2 =", -7 % 2)    # rounds down, toward minus infinity
print("7 / 2 =", 7 / 2)                              # / always gives a float
print("int(-7 / 2) =", int(-7 / 2))                  # int() cuts toward zero
`,
        js: prog`
// JavaScript has no integer division: / always gives the exact (floating) answer
console.log("7 / 2 =", 7 / 2);
console.log("Math.trunc(-7 / 2) =", Math.trunc(-7 / 2), ", -7 % 2 =", -7 % 2);   // toward zero
console.log("Math.floor(-7 / 2) =", Math.floor(-7 / 2));
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println("7 / 2 =", 7/2, ", 7 % 2 =", 7%2)
	fmt.Println("-7 / 2 =", -7/2, ", -7 % 2 =", -7%2) // toward zero
	fmt.Println("7.0 / 2 =", 7.0/2)
}
`,
        rust: prog`
fn main() {
    println!("7 / 2 = {}, 7 % 2 = {}", 7 / 2, 7 % 2);
    println!("-7 / 2 = {}, -7 % 2 = {}", -7 / 2, -7 % 2); // toward zero
    println!("div_euclid = {}, rem_euclid = {}", (-7i32).div_euclid(2), (-7i32).rem_euclid(2));
    println!("7.0 / 2.0 = {}", 7.0 / 2.0);
}
`,
      },
      out: {
        c: '7 / 2 = 3, 7 % 2 = 1\n-7 / 2 = -3, -7 % 2 = -1\n7.0 / 2 = 3.5\n',
        cpp: '7 / 2 = 3, 7 % 2 = 1\n-7 / 2 = -3, -7 % 2 = -1\n7.0 / 2 = 3.5\n',
        java: '7 / 2 = 3, 7 % 2 = 1\n-7 / 2 = -3, -7 % 2 = -1\nfloorDiv(-7, 2) = -4, floorMod(-7, 2) = 1\n7.0 / 2 = 3.5\n',
        python: '7 // 2 = 3 , 7 % 2 = 1\n-7 // 2 = -4 , -7 % 2 = 1\n7 / 2 = 3.5\nint(-7 / 2) = -3\n',
        js: '7 / 2 = 3.5\nMath.trunc(-7 / 2) = -3 , -7 % 2 = -1\nMath.floor(-7 / 2) = -4\n',
        go: '7 / 2 = 3 , 7 % 2 = 1\n-7 / 2 = -3 , -7 % 2 = -1\n7.0 / 2 = 3.5\n',
        rust: '7 / 2 = 3, 7 % 2 = 1\n-7 / 2 = -3, -7 % 2 = -1\ndiv_euclid = -4, rem_euclid = 1\n7.0 / 2.0 = 3.5\n',
      },
      note: 'Python and Go put a space between every argument of print, which is why ", " shows as " , " there. Printing and formatting gets its own page in Reading input and printing output.',
    },
    {
      t: 'compare',
      title: 'Division in each language',
      rows: [
        { aspect: '`7 / 2`', cells: { c: '`3` (both ints)', cpp: '`3` (both ints)', java: '`3` (both ints)', python: '`3.5` (`/` is always exact; `//` gives `3`)', js: '`3.5` (one number type)', go: '`3` (both ints)', rust: '`3` (both ints)' } },
        { aspect: '`-7 / 2` (integers)', cells: { c: '`-3` toward zero', cpp: '`-3` toward zero', java: '`-3` toward zero', python: '`-7 // 2` is `-4`: rounds down', js: '`Math.trunc(-3.5)` is `-3`', go: '`-3` toward zero', rust: '`-3` toward zero' } },
        { aspect: '`-7 % 2`', cells: { c: '`-1` (sign of a)', cpp: '`-1` (sign of a)', java: '`-1` (sign of a)', python: '`1` (sign of b)', js: '`-1` (sign of a)', go: '`-1` (sign of a)', rust: '`-1` (sign of a)' } },
        { aspect: 'Always ≥ 0 remainder', cells: { c: '`((a % b) + b) % b`', cpp: '`((a % b) + b) % b`', java: '`Math.floorMod(a, b)`', python: '`a % b` (for b > 0)', js: '`((a % b) + b) % b`', go: '`((a % b) + b) % b`', rust: '`a.rem_euclid(b)`' } },
        { aspect: 'Divide by integer 0', cells: { c: 'undefined behaviour (usually the program is killed)', cpp: 'undefined behaviour', java: '`ArithmeticException: / by zero`', python: '`ZeroDivisionError`', js: '`Infinity` (or `NaN` for `0 / 0`)', go: 'panic: integer divide by zero', rust: 'panic: attempt to divide by zero' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The odd-number test that fails for negatives',
      md: '`n % 2 == 1` looks like "n is odd", but for n = −3 the remainder is −1 in C, C++, Java, JavaScript, Go and Rust, so the test says "even". Write `n % 2 != 0` instead: it is right in every language. The same trap appears when wrapping an index around a circle: `(i - 1) % n` is −1 for i = 0. Use `(i - 1 + n) % n`.',
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Why Python rounds down',
          md: "Python's designer chose floor division so that `a % b` always has the sign of `b`. For a positive `b`, `a % b` is then always between 0 and b − 1, which is what clock arithmetic, wrapping an index and hashing want. The cost is that `//` differs from C's `/` for negative numbers: translate code between them carefully.",
        },
      ],
    },
    { t: 'check', ids: ['pn-div-c', 'pn-div-python', 'pn-div-odd', 'pn-div-js', 'pn-div-identity'] },
  ],
}
