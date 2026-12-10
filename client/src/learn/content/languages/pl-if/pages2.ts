import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * if, else and switch — pages 4 and 5: choosing a value with a conditional
 * expression, and writing branches that stay easy to read.
 */

export const ternary: Page = {
  id: 'ternary',
  title: 'Choosing a value',
  summary: 'The conditional expression: c ? a : b, Python\'s a if c else b, Rust\'s if as an expression, and Go, which has none.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `An if statement chooses which **code** runs. Very often the only difference between the two branches is a **value**:

\`\`\`
if a > b: bigger = a
else:     bigger = b
\`\`\`

A **conditional expression** chooses the value directly, in one line: \`bigger = a > b ? a : b\`. Read it as "if a > b then a, else b". Because it is an expression, it can sit anywhere a value can: on the right of \`=\`, inside a print, as an argument. Python writes the same thing in word order, \`a if a > b else b\`. In Rust, \`if\` itself is an expression, so no separate operator is needed. Go has none on purpose: its designers found nested ones too hard to read, so Go uses a plain if.`,
    },
    {
      t: 'lab',
      title: 'One value or the other',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a = 7, b = 12;
    int bigger = a > b ? a : b;
    printf("bigger: %d\n", bigger);

    int one = 1, three = 3;
    printf("%d %s\n", one, one == 1 ? "item" : "items");
    printf("%d %s\n", three, three == 1 ? "item" : "items");

    int n = -5;
    const char *sign = n < 0 ? "negative" : n == 0 ? "zero" : "positive";
    printf("%d is %s\n", n, sign);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int a = 7, b = 12;
    int bigger = a > b ? a : b;
    std::cout << "bigger: " << bigger << "\n";

    int one = 1, three = 3;
    std::cout << one << " " << (one == 1 ? "item" : "items") << "\n";
    std::cout << three << " " << (three == 1 ? "item" : "items") << "\n";

    int n = -5;
    const char *sign = n < 0 ? "negative" : n == 0 ? "zero" : "positive";
    std::cout << n << " is " << sign << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int a = 7, b = 12;
        int bigger = a > b ? a : b;
        System.out.println("bigger: " + bigger);

        int one = 1, three = 3;
        System.out.println(one + " " + (one == 1 ? "item" : "items"));
        System.out.println(three + " " + (three == 1 ? "item" : "items"));

        int n = -5;
        String sign = n < 0 ? "negative" : n == 0 ? "zero" : "positive";
        System.out.println(n + " is " + sign);
    }
}
`,
        python: prog`
a, b = 7, 12
bigger = a if a > b else b
print("bigger:", bigger)

one, three = 1, 3
print(one, "item" if one == 1 else "items")
print(three, "item" if three == 1 else "items")

n = -5
sign = "negative" if n < 0 else "zero" if n == 0 else "positive"
print(n, "is", sign)
`,
        js: prog`
const a = 7, b = 12;
const bigger = a > b ? a : b;
console.log("bigger:", bigger);

const one = 1, three = 3;
console.log(one, one === 1 ? "item" : "items");
console.log(three, three === 1 ? "item" : "items");

const n = -5;
const sign = n < 0 ? "negative" : n === 0 ? "zero" : "positive";
console.log(n, "is", sign);
`,
        go: prog`
package main

import "fmt"

func main() {
	a, b := 7, 12
	bigger := b // Go has no ?: operator: start with one value, then fix it
	if a > b {
		bigger = a
	}
	fmt.Println("bigger:", bigger)

	one, three := 1, 3
	word := "items"
	if one == 1 {
		word = "item"
	}
	fmt.Println(one, word)
	word = "items"
	if three == 1 {
		word = "item"
	}
	fmt.Println(three, word)

	n := -5
	var sign string
	switch { // a switch with no value tests each case like an if
	case n < 0:
		sign = "negative"
	case n == 0:
		sign = "zero"
	default:
		sign = "positive"
	}
	fmt.Println(n, "is", sign)
}
`,
        rust: prog`
fn main() {
    let (a, b) = (7, 12);
    let bigger = if a > b { a } else { b }; // if is an expression
    println!("bigger: {bigger}");

    let (one, three) = (1, 3);
    println!("{one} {}", if one == 1 { "item" } else { "items" });
    println!("{three} {}", if three == 1 { "item" } else { "items" });

    let n = -5;
    let sign = if n < 0 {
        "negative"
    } else if n == 0 {
        "zero"
    } else {
        "positive"
    };
    println!("{n} is {sign}");
}
`,
      },
      out: {
        c: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
        cpp: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
        java: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
        python: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
        js: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
        go: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
        rust: 'bigger: 12\n1 item\n3 items\n-5 is negative\n',
      },
      note: 'The sign line chains two choices: "negative if n < 0, else (zero if n == 0, else positive)". Two levels still read well; three or more are clearer as an if chain or, in Go, a switch with no value.',
    },
    {
      t: 'compare',
      title: 'The conditional expression',
      rows: [
        { aspect: 'Syntax', cells: { c: '`c ? a : b`', cpp: '`c ? a : b`', java: '`c ? a : b`', python: '`a if c else b`', js: '`c ? a : b`', go: 'none: use `if`', rust: '`if c { a } else { b }`' } },
        { aspect: 'Read as', cells: { c: 'if c then a else b', cpp: 'if c then a else b', java: 'if c then a else b', python: 'a, if c, else b', js: 'if c then a else b', go: '—', rust: 'if c then a else b' } },
        { aspect: 'Both sides', cells: { c: 'converted to one type', cpp: 'converted to one type', java: 'converted to one type', python: 'any values', js: 'any values', go: '—', rust: 'must be the same type' } },
        { aspect: 'Also an expression', cells: { c: '—', cpp: '—', java: '`switch` with `->`', python: '—', js: '—', go: '—', rust: '`if`, `match`, a block `{ … }`' } },
      ],
    },
    {
      t: 'md',
      md: `## Only the chosen side is evaluated

Like \`&&\` and \`||\`, the conditional expression short-circuits: in \`c ? a : b\` only one of \`a\` and \`b\` is ever worked out. So \`count == 0 ? 0 : total / count\` is a safe average: the division is skipped exactly when it would divide by zero.`,
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'The two sides share one type',
          md: 'The result has one type, so the two sides are converted to a common one. `true ? 1 : 2.0` is not the int 1 but the double 1.0, because the other side is a double. In Java, `System.out.println(true ? 1 : 2.0)` prints `1.0`. Python and JavaScript keep each value as it is.',
        },
      ],
    },
    { t: 'check', ids: ['pi-tern-value', 'pi-tern-python', 'pi-tern-go', 'pi-tern-type'] },
  ],
}

export const clearBranches: Page = {
  id: 'clear-branches',
  title: 'Writing clear branches',
  summary: 'Guard clauses instead of deep nesting, returning a condition instead of true and false, and tables instead of long chains.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Branches are where bugs gather: every extra level of nesting is one more thing to keep in your head while reading. Three habits keep decision code flat and short.

## Guard clauses: handle the special cases first

A ticket costs 100, except: an impossible age is rejected, children under 5 go free, people 60 and over pay 50, and students pay 70. Written as nested ifs, the normal case ends up deepest, under every exception:

\`\`\`
if age >= 0:
    if age >= 5:
        if age < 60:
            if student: price = 70
            else:       price = 100
        else: price = 50
    else: price = 0
else: price = -1
\`\`\`

A **guard clause** deals with one special case and leaves at once with \`return\`. After the guards, the rest of the function can assume they are all false, and the normal case sits at the left edge, last.`,
    },
    {
      t: 'lab',
      title: 'Ticket prices with guard clauses',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>

static int price(int age, bool student) {
    if (age < 0) return -1;              // guard: impossible age
    if (age < 5) return 0;               // guard: children go free
    if (age >= 60) return 50;
    if (student) return 70;
    return 100;                          // the normal case, last and unindented
}

int main(void) {
    printf("age 3: %d\n", price(3, false));
    printf("age 20, student: %d\n", price(20, true));
    printf("age 20: %d\n", price(20, false));
    printf("age 65, student: %d\n", price(65, true));
    printf("age -1: %d\n", price(-1, false));
    return 0;
}
`,
        cpp: prog`
#include <iostream>

static int price(int age, bool student) {
    if (age < 0) return -1;              // guard: impossible age
    if (age < 5) return 0;               // guard: children go free
    if (age >= 60) return 50;
    if (student) return 70;
    return 100;                          // the normal case, last and unindented
}

int main() {
    std::cout << "age 3: " << price(3, false) << "\n";
    std::cout << "age 20, student: " << price(20, true) << "\n";
    std::cout << "age 20: " << price(20, false) << "\n";
    std::cout << "age 65, student: " << price(65, true) << "\n";
    std::cout << "age -1: " << price(-1, false) << "\n";
}
`,
        java: prog`
public class Main {
    static int price(int age, boolean student) {
        if (age < 0) return -1;          // guard: impossible age
        if (age < 5) return 0;           // guard: children go free
        if (age >= 60) return 50;
        if (student) return 70;
        return 100;                      // the normal case, last and unindented
    }

    public static void main(String[] args) {
        System.out.println("age 3: " + price(3, false));
        System.out.println("age 20, student: " + price(20, true));
        System.out.println("age 20: " + price(20, false));
        System.out.println("age 65, student: " + price(65, true));
        System.out.println("age -1: " + price(-1, false));
    }
}
`,
        python: prog`
def price(age, student):
    if age < 0:
        return -1                       # guard: impossible age
    if age < 5:
        return 0                        # guard: children go free
    if age >= 60:
        return 50
    if student:
        return 70
    return 100                          # the normal case, last and unindented


print("age 3:", price(3, False))
print("age 20, student:", price(20, True))
print("age 20:", price(20, False))
print("age 65, student:", price(65, True))
print("age -1:", price(-1, False))
`,
        js: prog`
function price(age, student) {
  if (age < 0) return -1;               // guard: impossible age
  if (age < 5) return 0;                // guard: children go free
  if (age >= 60) return 50;
  if (student) return 70;
  return 100;                           // the normal case, last and unindented
}

console.log("age 3:", price(3, false));
console.log("age 20, student:", price(20, true));
console.log("age 20:", price(20, false));
console.log("age 65, student:", price(65, true));
console.log("age -1:", price(-1, false));
`,
        go: prog`
package main

import "fmt"

func price(age int, student bool) int {
	if age < 0 {
		return -1 // guard: impossible age
	}
	if age < 5 {
		return 0 // guard: children go free
	}
	if age >= 60 {
		return 50
	}
	if student {
		return 70
	}
	return 100 // the normal case, last and unindented
}

func main() {
	fmt.Println("age 3:", price(3, false))
	fmt.Println("age 20, student:", price(20, true))
	fmt.Println("age 20:", price(20, false))
	fmt.Println("age 65, student:", price(65, true))
	fmt.Println("age -1:", price(-1, false))
}
`,
        rust: prog`
fn price(age: i32, student: bool) -> i32 {
    if age < 0 {
        return -1; // guard: impossible age
    }
    if age < 5 {
        return 0; // guard: children go free
    }
    if age >= 60 {
        return 50;
    }
    if student {
        return 70;
    }
    100 // the normal case: the last expression is the value returned
}

fn main() {
    println!("age 3: {}", price(3, false));
    println!("age 20, student: {}", price(20, true));
    println!("age 20: {}", price(20, false));
    println!("age 65, student: {}", price(65, true));
    println!("age -1: {}", price(-1, false));
}
`,
      },
      out: {
        c: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
        cpp: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
        java: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
        python: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
        js: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
        go: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
        rust: 'age 3: 0\nage 20, student: 70\nage 20: 100\nage 65, student: 50\nage -1: -1\n',
      },
      note: 'A 65-year-old student pays 50, not 70: the age guard comes first, so it wins. With guard clauses the order of the ifs is the order of the rules, and changing a rule means moving one line. Functions get their own topic soon; here, a function is a named piece of code that gives back a value with return.',
    },
    {
      t: 'md',
      md: `## Return the condition itself

A comparison already is a boolean, so an if that only picks \`true\` or \`false\` can go:

\`\`\`
if n % 2 == 0:            ⟶      return n % 2 == 0
    return true
else:
    return false
\`\`\`

The same goes for assignments: \`adult = age >= 18\`, not \`if age >= 18: adult = true else: adult = false\`.

## A table instead of a chain

When each case only maps a value to another value (day 1 to "Monday", a grade to its points), the cases are **data**, not logic. Put them in an array or a map and look the answer up: \`names[day - 1]\` after checking that day is from 1 to 7. Adding a case is then one more entry, and the code has one branch left: the range check.`,
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'How many paths does this have?',
      md: 'Each independent if doubles the number of paths through a piece of code: 3 ifs in a row make up to 2 × 2 × 2 = 8 paths, and each path is a case a test should try. Guard clauses that return keep the count low, because a path that has returned does not continue into the next if: 4 guards and a final return make 5 paths, not 16.',
    },
    { t: 'check', ids: ['pi-clear-guard', 'pi-clear-return', 'pi-clear-paths', 'pi-clear-order'] },
  ],
}
