import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Booleans and conditions — pages 1 to 3: true and false, comparisons, and
 * combining conditions with and, or and not.
 */

export const booleans: Page = {
  id: 'booleans',
  title: 'True and false',
  summary: 'The boolean type, the values a comparison produces, and how each language stores and prints them.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Every decision a program makes comes down to one question with two answers: **true** or **false**. A value that can only be one of those two is a **boolean** (after George Boole, who wrote down the algebra of true and false in 1854).

You rarely write \`true\` or \`false\` yourself. They come from **comparisons**: \`marks >= 40\` is true or false depending on marks. A boolean can be stored in a variable like any other value, which often makes code read better: \`passed = marks >= 40\`, then later \`if passed\`.`,
    },
    {
      t: 'lab',
      title: 'Comparisons make booleans',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    printf("5 > 3: %d\n", 5 > 3);        // a comparison gives an int in C: 1 or 0
    printf("5 == 3: %d\n", 5 == 3);
    int marks = 72;
    bool passed = marks >= 40;           // bool comes from <stdbool.h> (built in from C23)
    printf("passed: %s\n", passed ? "true" : "false");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << std::boolalpha;         // print bools as true/false instead of 1/0
    std::cout << "5 > 3: " << (5 > 3) << "\n";
    std::cout << "5 == 3: " << (5 == 3) << "\n";
    int marks = 72;
    bool passed = marks >= 40;
    std::cout << "passed: " << passed << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("5 > 3: " + (5 > 3));
        System.out.println("5 == 3: " + (5 == 3));
        int marks = 72;
        boolean passed = marks >= 40;
        System.out.println("passed: " + passed);
    }
}
`,
        python: prog`
print("5 > 3:", 5 > 3)
print("5 == 3:", 5 == 3)
marks = 72
passed = marks >= 40
print("passed:", passed)
`,
        js: prog`
console.log("5 > 3:", 5 > 3);
console.log("5 == 3:", 5 === 3);
const marks = 72;
const passed = marks >= 40;
console.log("passed:", passed);
`,
        go: prog`
package main

import "fmt"

func main() {
	a, b := 5, 3
	fmt.Println("5 > 3:", a > b)
	fmt.Println("5 == 3:", a == b)
	marks := 72
	passed := marks >= 40
	fmt.Println("passed:", passed)
}
`,
        rust: prog`
fn main() {
    println!("5 > 3: {}", 5 > 3);
    println!("5 == 3: {}", 5 == 3);
    let marks = 72;
    let passed = marks >= 40;
    println!("passed: {passed}");
}
`,
      },
      out: {
        c: '5 > 3: 1\n5 == 3: 0\npassed: true\n',
        cpp: '5 > 3: true\n5 == 3: false\npassed: true\n',
        java: '5 > 3: true\n5 == 3: false\npassed: true\n',
        python: '5 > 3: True\n5 == 3: False\npassed: True\n',
        js: '5 > 3: true\n5 == 3: false\npassed: true\n',
        go: '5 > 3: true\n5 == 3: false\npassed: true\n',
        rust: '5 > 3: true\n5 == 3: false\npassed: true\n',
      },
      note: 'C had no boolean type at first: a comparison gives the int 1 or 0, and that is still what it prints. Python spells the values True and False, with capitals.',
    },
    {
      t: 'compare',
      title: 'The boolean type',
      rows: [
        { aspect: 'Type', cells: { c: '`bool` (`<stdbool.h>`; a keyword in C23), or `int`', cpp: '`bool`', java: '`boolean`', python: '`bool`', js: '`boolean`', go: '`bool`', rust: '`bool`' } },
        { aspect: 'Values', cells: { c: '`true`, `false` (1 and 0)', cpp: '`true`, `false`', java: '`true`, `false`', python: '`True`, `False`', js: '`true`, `false`', go: '`true`, `false`', rust: '`true`, `false`' } },
        { aspect: 'Is it a number?', cells: { c: 'yes: 1 and 0', cpp: 'converts to 1 and 0', java: 'no', python: 'yes: `True + True` is 2', js: 'converts: `true + true` is 2', go: 'no', rust: 'no (`b as i32` to convert)' } },
      ],
    },
    { t: 'check', ids: ['pc-bool-c', 'pc-bool-python', 'pc-bool-store'] },
  ],
}

export const comparison: Page = {
  id: 'comparison',
  title: 'Comparing values',
  summary: 'The six comparison operators, testing a range, and the equality operators that behave differently from language to language.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Six operators compare two values and give a boolean. They are the same in every language here:

| Operator | Means | \`7 ? 5\` |
|---|---|---|
| \`==\` | equal | false |
| \`!=\` | not equal | true |
| \`<\` | less than | false |
| \`<=\` | less than or equal | false |
| \`>\` | greater than | true |
| \`>=\` | greater than or equal | true |

Two traps are common to every language. **\`=\` is not \`==\`**: one stores a value, the other compares (C and C++ accept \`if (x = 5)\` and it is always true; the compiler only warns). And **a range needs two comparisons**: "x is between 1 and 10" is \`1 <= x && x <= 10\`. Only Python lets you write it as in maths.`,
    },
    {
      t: 'lab',
      title: 'Is x in the range?',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int x = 15;
    printf("x = %d\n", x);
    printf("between 1 and 20: %d\n", 1 <= x && x <= 20);
    printf("between 1 and 10: %d\n", 1 <= x && x <= 10);
    // 1 <= x <= 10 compiles (with a warning): it means (1 <= x) <= 10, which is 1 <= 10: always 1
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int x = 15;
    std::cout << std::boolalpha << "x = " << x << "\n";
    std::cout << "between 1 and 20: " << (1 <= x && x <= 20) << "\n";
    std::cout << "between 1 and 10: " << (1 <= x && x <= 10) << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int x = 15;
        System.out.println("x = " + x);
        System.out.println("between 1 and 20: " + (1 <= x && x <= 20));
        System.out.println("between 1 and 10: " + (1 <= x && x <= 10));
        // 1 <= x <= 10 does not compile: a boolean cannot be compared with 10
    }
}
`,
        python: prog`
x = 15
print("x =", x)
print("between 1 and 20:", 1 <= x <= 20)   # a chain: 1 <= x and x <= 20
print("between 1 and 10:", 1 <= x <= 10)
`,
        js: prog`
const x = 15;
console.log("x =", x);
console.log("between 1 and 20:", 1 <= x && x <= 20);
console.log("between 1 and 10:", 1 <= x && x <= 10);
console.log("1 <= x <= 10 (wrong):", 1 <= x <= 10);   // (1 <= x) is true, and true <= 10 is true
console.log('"5" == 5:', "5" == 5);                   // == converts types first
console.log('"5" === 5:', "5" === 5);                 // === does not
`,
        go: prog`
package main

import "fmt"

func main() {
	x := 15
	fmt.Println("x =", x)
	fmt.Println("between 1 and 20:", 1 <= x && x <= 20)
	fmt.Println("between 1 and 10:", 1 <= x && x <= 10)
}
`,
        rust: prog`
fn main() {
    let x = 15;
    println!("x = {x}");
    println!("between 1 and 20: {}", 1 <= x && x <= 20);
    println!("between 1 and 10: {}", (1..=10).contains(&x)); // a range test
}
`,
      },
      out: {
        c: 'x = 15\nbetween 1 and 20: 1\nbetween 1 and 10: 0\n',
        cpp: 'x = 15\nbetween 1 and 20: true\nbetween 1 and 10: false\n',
        java: 'x = 15\nbetween 1 and 20: true\nbetween 1 and 10: false\n',
        python: 'x = 15\nbetween 1 and 20: True\nbetween 1 and 10: False\n',
        js: 'x = 15\nbetween 1 and 20: true\nbetween 1 and 10: false\n1 <= x <= 10 (wrong): true\n"5" == 5: true\n"5" === 5: false\n',
        go: 'x = 15\nbetween 1 and 20: true\nbetween 1 and 10: false\n',
        rust: 'x = 15\nbetween 1 and 20: true\nbetween 1 and 10: false\n',
      },
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Use === and !==',
          md: '`==` converts both sides to a common type before comparing, with rules few people remember: `0 == ""` is true, `null == undefined` is true, `"0" == false` is true. `===` compares without converting, so different types are simply not equal. Use `===` and `!==` everywhere.',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Equality',
      rows: [
        { aspect: 'Equal numbers', cells: { c: '`a == b`', cpp: '`a == b`', java: '`a == b`', python: '`a == b`', js: '`a === b`', go: '`a == b`', rust: '`a == b`' } },
        { aspect: 'Equal text', cells: { c: '`strcmp(a, b) == 0`', cpp: '`a == b`', java: '`a.equals(b)`', python: '`a == b`', js: '`a === b`', go: '`a == b`', rust: '`a == b`' } },
        { aspect: 'Same object', cells: { c: 'compare pointers', cpp: 'compare addresses `&a == &b`', java: '`a == b`', python: '`a is b`', js: '`a === b` (for objects)', go: 'compare pointers', rust: '`std::ptr::eq(a, b)`' } },
        { aspect: 'Different types', cells: { c: 'converted silently', cpp: 'converted silently', java: 'compile error for unrelated types', python: 'just unequal (`1 == "1"` is False)', js: '`==` converts; `===` does not', go: 'compile error', rust: 'compile error' } },
      ],
    },
    { t: 'check', ids: ['pc-cmp-assign', 'pc-cmp-range', 'pc-cmp-chain', 'pc-cmp-js'] },
  ],
}

export const logic: Page = {
  id: 'logic',
  title: 'And, or, not',
  summary: 'Combining conditions, which operator binds first, and De Morgan\'s laws for turning a condition inside out.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Real conditions have several parts. Three **logical operators** combine booleans:

| | C, C++, Java, JavaScript, Go, Rust | Python | True when |
|---|---|---|---|
| and | \`a && b\` | \`a and b\` | both are true |
| or | \`a \\|\\| b\` | \`a or b\` | at least one is true |
| not | \`!a\` | \`not a\` | a is false |

**Precedence**: not binds tightest, then and, then or, so \`a || b && c\` means \`a || (b && c)\`, just as \`1 + 2 * 3\` means \`1 + (2 * 3)\`. Comparisons bind tighter than and/or, so \`x > 0 && x < 10\` needs no brackets. When a line mixes and and or, add brackets anyway: the reader should not have to remember.

The classic example is the leap year: divisible by 4, except century years, which must be divisible by 400.`,
    },
    {
      t: 'lab',
      title: 'Leap years',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>

static bool is_leap(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int main(void) {
    int years[] = {1900, 2000, 2024, 2026};
    for (int i = 0; i < 4; i++)
        printf("%d: %s\n", years[i], is_leap(years[i]) ? "true" : "false");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

bool is_leap(int y) {
    return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
}

int main() {
    std::cout << std::boolalpha;
    for (int y : {1900, 2000, 2024, 2026})
        std::cout << y << ": " << is_leap(y) << "\n";
}
`,
        java: prog`
public class Main {
    static boolean isLeap(int y) {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }

    public static void main(String[] args) {
        for (int y : new int[] {1900, 2000, 2024, 2026})
            System.out.println(y + ": " + isLeap(y));
    }
}
`,
        python: prog`
def is_leap(y):
    return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0

for y in [1900, 2000, 2024, 2026]:
    print(f"{y}: {is_leap(y)}")
`,
        js: prog`
function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

for (const y of [1900, 2000, 2024, 2026]) console.log(${'`'}${'$'}{y}: ${'$'}{isLeap(y)}${'`'});
`,
        go: prog`
package main

import "fmt"

func isLeap(y int) bool {
	return (y%4 == 0 && y%100 != 0) || y%400 == 0
}

func main() {
	for _, y := range []int{1900, 2000, 2024, 2026} {
		fmt.Printf("%d: %t\n", y, isLeap(y))
	}
}
`,
        rust: prog`
fn is_leap(y: i32) -> bool {
    (y % 4 == 0 && y % 100 != 0) || y % 400 == 0
}

fn main() {
    for y in [1900, 2000, 2024, 2026] {
        println!("{y}: {}", is_leap(y));
    }
}
`,
      },
      out: {
        c: '1900: false\n2000: true\n2024: true\n2026: false\n',
        cpp: '1900: false\n2000: true\n2024: true\n2026: false\n',
        java: '1900: false\n2000: true\n2024: true\n2026: false\n',
        python: '1900: False\n2000: True\n2024: True\n2026: False\n',
        js: '1900: false\n2000: true\n2024: true\n2026: false\n',
        go: '1900: false\n2000: true\n2024: true\n2026: false\n',
        rust: '1900: false\n2000: true\n2024: true\n2026: false\n',
      },
      note: '1900 is divisible by 4 but is a century not divisible by 400, so it was not a leap year; 2000 was.',
    },
    {
      t: 'md',
      md: `## Turning a condition inside out

To negate a condition with and or or in it, **De Morgan's laws** say how the not moves inside:

- \`!(a && b)\` is the same as \`!a || !b\`: "not both" means "at least one is not".
- \`!(a || b)\` is the same as \`!a && !b\`: "not either" means "neither".

So "x is **not** between 1 and 10", \`!(1 <= x && x <= 10)\`, becomes \`x < 1 || x > 10\`. A truth table proves each law by trying all four combinations.`,
    },
    { t: 'viz', algo: 'pl-cond-demorgan', caption: 'Both columns agree on every row, so the two expressions are the same. Try the "or" law too.' },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'js', 'go', 'rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: '& is not &&',
          md: 'A single `&` or `|` is the **bitwise** operator: it works on the bits of numbers, and on booleans it evaluates both sides every time (no short-circuit, next page). `if (a & b)` on two ints tests their common bits, so `1 & 2` is 0, false, though both are "true". Use `&&` and `||` for conditions.',
        },
      ],
    },
    { t: 'check', ids: ['pc-log-prec', 'pc-log-leap', 'pc-log-demorgan', 'pc-log-not'] },
  ],
}
