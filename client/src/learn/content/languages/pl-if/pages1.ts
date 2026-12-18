import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * if, else and switch — pages 1 to 3: if and else, else-if chains, and
 * switch and match.
 */

export const ifElse: Page = {
  id: 'if-else',
  title: 'if and else',
  summary: 'Running code only when a condition holds, the else branch, blocks, and nesting one decision inside another.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Programs so far ran every line, top to bottom. An **if statement** runs a block of code only when a condition is true:

- \`if (condition) { … }\`: the block runs when the condition is true, and is skipped when it is false.
- \`else { … }\`: an optional second block that runs exactly when the first one is skipped. One of the two always runs, never both.

The condition is any boolean expression from the last topic: \`marks >= 40\`, \`x != 0 && total / x > 2\`, \`name.isEmpty()\`. After the if statement, the program carries on with the next line whichever branch ran.`,
    },
    {
      t: 'lab',
      title: 'Pass or fail',
      stdin: '35\n',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    if (marks >= 40) {
        printf("%d: pass\n", marks);
    } else {
        printf("%d: fail\n", marks);
        printf("needs %d more\n", 40 - marks);
    }
    printf("done\n");                    // runs either way
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    if (marks >= 40) {
        std::cout << marks << ": pass\n";
    } else {
        std::cout << marks << ": fail\n";
        std::cout << "needs " << 40 - marks << " more\n";
    }
    std::cout << "done\n";               // runs either way
}
`,
        java: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int marks = in.nextInt();
        if (marks >= 40) {
            System.out.println(marks + ": pass");
        } else {
            System.out.println(marks + ": fail");
            System.out.println("needs " + (40 - marks) + " more");
        }
        System.out.println("done");      // runs either way
    }
}
`,
        python: prog`
marks = int(input())
if marks >= 40:
    print(f"{marks}: pass")
else:
    print(f"{marks}: fail")
    print(f"needs {40 - marks} more")
print("done")                           # runs either way: it is not indented
`,
        js: prog`
const fs = require("fs");
const marks = Number(fs.readFileSync(0, "utf8").trim());
if (marks >= 40) {
  console.log(${'`'}${'$'}{marks}: pass${'`'});
} else {
  console.log(${'`'}${'$'}{marks}: fail${'`'});
  console.log(${'`'}needs ${'$'}{40 - marks} more${'`'});
}
console.log("done");                    // runs either way
`,
        go: prog`
package main

import "fmt"

func main() {
	var marks int
	if _, err := fmt.Scan(&marks); err != nil {
		return
	}
	if marks >= 40 {
		fmt.Printf("%d: pass\n", marks)
	} else {
		fmt.Printf("%d: fail\n", marks)
		fmt.Printf("needs %d more\n", 40-marks)
	}
	fmt.Println("done") // runs either way
}
`,
        rust: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    if marks >= 40 {
        println!("{marks}: pass");
    } else {
        println!("{marks}: fail");
        println!("needs {} more", 40 - marks);
    }
    println!("done"); // runs either way
}
`,
      },
      out: {
        c: '35: fail\nneeds 5 more\ndone\n',
        cpp: '35: fail\nneeds 5 more\ndone\n',
        java: '35: fail\nneeds 5 more\ndone\n',
        python: '35: fail\nneeds 5 more\ndone\n',
        js: '35: fail\nneeds 5 more\ndone\n',
        go: '35: fail\nneeds 5 more\ndone\n',
        rust: '35: fail\nneeds 5 more\ndone\n',
      },
      note: 'The input is 35, so the condition is false and the else block runs: both of its lines. Change the input to 72 in your head: only "72: pass" and "done" would print.',
    },
    {
      t: 'md',
      md: `## Blocks: braces and indentation

A **block** is the group of lines that belongs to a branch. The languages mark it in two ways:

- **Braces** \`{ … }\` in C, C++, Java, JavaScript, Go and Rust. The indentation is only for people; the compiler goes by the braces.
- **Indentation** in Python. The colon ends the condition, and every line indented under it is the block. The first line back at the outer indentation ends it, which is why \`print("done")\` above runs either way.

Go and Rust **require** the braces and do not use parentheses around the condition: \`if marks >= 40 {\`. C, C++, Java and JavaScript require the parentheses and let you leave the braces out when the block is one line. That shortcut is the source of a famous bug, below.`,
    },
    {
      t: 'compare',
      title: 'Writing an if',
      rows: [
        { aspect: 'Shape', cells: { c: '`if (c) { … } else { … }`', cpp: '`if (c) { … } else { … }`', java: '`if (c) { … } else { … }`', python: '`if c:` … `else:` … (indented)', js: '`if (c) { … } else { … }`', go: '`if c { … } else { … }`', rust: '`if c { … } else { … }`' } },
        { aspect: 'Parentheses', cells: { c: 'required', cpp: 'required', java: 'required', python: 'not needed', js: 'required', go: 'not used', rust: 'not used (a warning if you add them)' } },
        { aspect: 'Braces', cells: { c: 'optional for one line', cpp: 'optional for one line', java: 'optional for one line', python: 'none: indentation', js: 'optional for one line', go: 'required', rust: 'required' } },
        { aspect: 'Condition type', cells: { c: 'any number or pointer', cpp: 'anything that converts to bool', java: '`boolean` only', python: 'any value (truthiness)', js: 'any value (truthiness)', go: '`bool` only', rust: '`bool` only' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Leave out the braces and only one line belongs to the if',
          md: 'Without braces, only the next statement is inside the if, whatever the indentation says. In 2014 Apple shipped an SSL check with a copied line, `if (err) goto fail; goto fail;`: the second `goto fail;` looked indented under the if but always ran, so the last certificate check was skipped on every iPhone and Mac (CVE-2014-1266). Write the braces every time; Go and Rust make you.',
        },
      ],
    },
    {
      t: 'md',
      md: `## Nesting: a decision inside a decision

A block can hold another if. Each answer leads to the next question, like a path down a tree. The leap-year rule from the last topic, written as nested ifs:

\`\`\`
if year is divisible by 4:
    if year is divisible by 100:
        if year is divisible by 400:  leap
        else:                         not leap
    else:                             leap
else:                                 not leap
\`\`\`

Pick a year below and follow its path. Only one leaf is reached, and at most three questions are asked.`,
    },
    { t: 'viz', algo: 'pl-if-tree', caption: 'Try 1900 and 2000: both are centuries, but only 2000 reaches "leap".' },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'js'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Which if does this else belong to?',
          md: 'In `if (a) if (b) x(); else y();` the else belongs to the **nearest** if, `if (b)`, whatever the indentation suggests. This is the "dangling else". Braces remove the question: `if (a) { if (b) x(); } else y();`.',
        },
      ],
    },
    { t: 'check', ids: ['pi-if-run', 'pi-if-python', 'pi-if-braces', 'pi-if-tree'] },
  ],
}

export const chains: Page = {
  id: 'chains',
  title: 'Chains of conditions',
  summary: 'else if and elif: testing conditions one after another, why the first true one wins, and why order matters.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Often there are more than two cases: a grade from marks, a tax slab from income, a message from an error code. An **else-if chain** tests conditions one after another:

\`\`\`
if marks >= 90:      grade A
else if marks >= 75: grade B
else if marks >= 60: grade C
else if marks >= 40: grade D
else:                grade F
\`\`\`

The rule: test from the top, run the block of the **first** condition that is true, and skip everything after it. The final \`else\` catches whatever got past all the tests. Python spells \`else if\` as one word, \`elif\`.`,
    },
    { t: 'viz', algo: 'pl-if-ladder', caption: 'Try 82: the first test fails, the second passes, and the rest are never looked at.' },
    {
      t: 'md',
      md: `## Order matters

Because the first true test wins, the tests have to go from the **narrowest** to the widest. 82 passes \`>= 75\` and also \`>= 40\`. If \`>= 40\` comes first, every mark from 40 up becomes a D, and the A, B and C branches can never run. The compiler does not warn: the code is legal, it is just wrong.

The lab runs both orders on the same mark.`,
    },
    {
      t: 'lab',
      title: 'The same tests in two orders',
      stdin: '82\n',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;

    char grade;
    if (marks >= 90) grade = 'A';
    else if (marks >= 75) grade = 'B';
    else if (marks >= 60) grade = 'C';
    else if (marks >= 40) grade = 'D';
    else grade = 'F';
    printf("narrowest first: %c\n", grade);

    if (marks >= 40) grade = 'D';        // too wide: catches 82 first
    else if (marks >= 60) grade = 'C';
    else if (marks >= 75) grade = 'B';
    else if (marks >= 90) grade = 'A';
    else grade = 'F';
    printf("widest first: %c\n", grade);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;

    char grade;
    if (marks >= 90) grade = 'A';
    else if (marks >= 75) grade = 'B';
    else if (marks >= 60) grade = 'C';
    else if (marks >= 40) grade = 'D';
    else grade = 'F';
    std::cout << "narrowest first: " << grade << "\n";

    if (marks >= 40) grade = 'D';        // too wide: catches 82 first
    else if (marks >= 60) grade = 'C';
    else if (marks >= 75) grade = 'B';
    else if (marks >= 90) grade = 'A';
    else grade = 'F';
    std::cout << "widest first: " << grade << "\n";
}
`,
        java: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int marks = new Scanner(System.in).nextInt();

        char grade;
        if (marks >= 90) grade = 'A';
        else if (marks >= 75) grade = 'B';
        else if (marks >= 60) grade = 'C';
        else if (marks >= 40) grade = 'D';
        else grade = 'F';
        System.out.println("narrowest first: " + grade);

        if (marks >= 40) grade = 'D';    // too wide: catches 82 first
        else if (marks >= 60) grade = 'C';
        else if (marks >= 75) grade = 'B';
        else if (marks >= 90) grade = 'A';
        else grade = 'F';
        System.out.println("widest first: " + grade);
    }
}
`,
        python: prog`
marks = int(input())

if marks >= 90:
    grade = "A"
elif marks >= 75:
    grade = "B"
elif marks >= 60:
    grade = "C"
elif marks >= 40:
    grade = "D"
else:
    grade = "F"
print("narrowest first:", grade)

if marks >= 40:                         # too wide: catches 82 first
    grade = "D"
elif marks >= 60:
    grade = "C"
elif marks >= 75:
    grade = "B"
elif marks >= 90:
    grade = "A"
else:
    grade = "F"
print("widest first:", grade)
`,
        js: prog`
const marks = Number(require("fs").readFileSync(0, "utf8").trim());

let grade;
if (marks >= 90) grade = "A";
else if (marks >= 75) grade = "B";
else if (marks >= 60) grade = "C";
else if (marks >= 40) grade = "D";
else grade = "F";
console.log("narrowest first:", grade);

if (marks >= 40) grade = "D";           // too wide: catches 82 first
else if (marks >= 60) grade = "C";
else if (marks >= 75) grade = "B";
else if (marks >= 90) grade = "A";
else grade = "F";
console.log("widest first:", grade);
`,
        go: prog`
package main

import "fmt"

func main() {
	var marks int
	if _, err := fmt.Scan(&marks); err != nil {
		return
	}

	grade := "F"
	if marks >= 90 {
		grade = "A"
	} else if marks >= 75 {
		grade = "B"
	} else if marks >= 60 {
		grade = "C"
	} else if marks >= 40 {
		grade = "D"
	}
	fmt.Println("narrowest first:", grade)

	grade = "F"
	if marks >= 40 { // too wide: catches 82 first
		grade = "D"
	} else if marks >= 60 {
		grade = "C"
	} else if marks >= 75 {
		grade = "B"
	} else if marks >= 90 {
		grade = "A"
	}
	fmt.Println("widest first:", grade)
}
`,
        rust: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();

    let grade = if marks >= 90 {
        'A'
    } else if marks >= 75 {
        'B'
    } else if marks >= 60 {
        'C'
    } else if marks >= 40 {
        'D'
    } else {
        'F'
    };
    println!("narrowest first: {grade}");

    let grade = if marks >= 40 { // too wide: catches 82 first
        'D'
    } else if marks >= 60 {
        'C'
    } else if marks >= 75 {
        'B'
    } else if marks >= 90 {
        'A'
    } else {
        'F'
    };
    println!("widest first: {grade}");
}
`,
      },
      out: {
        c: 'narrowest first: B\nwidest first: D\n',
        cpp: 'narrowest first: B\nwidest first: D\n',
        java: 'narrowest first: B\nwidest first: D\n',
        python: 'narrowest first: B\nwidest first: D\n',
        js: 'narrowest first: B\nwidest first: D\n',
        go: 'narrowest first: B\nwidest first: D\n',
        rust: 'narrowest first: B\nwidest first: D\n',
      },
      note: 'Same tests, same mark, different answers. In the second chain the A, B and C branches are dead code: no mark can ever reach them.',
    },
    {
      t: 'md',
      md: `## Every case covered, each case once

Two habits make chains safe:

- **Make the ranges touch.** \`>= 90\`, then \`>= 75\`, then \`>= 60\`: each later test only sees marks below the earlier bound, so there are no gaps and no overlaps. Writing both ends (\`marks >= 75 && marks < 90\`) repeats information and invites an off-by-one mismatch.
- **End with else.** Without it, a value no test expected (a mark of -3, a typo in a code) silently does nothing. With it, there is one place to handle or report the surprise.`,
    },
    {
      t: 'only',
      langs: ['java', 'rust', 'go'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'The compiler checks that a variable is set on every path',
          md: 'Java refuses to compile `System.out.println(grade)` if some path through the chain leaves `grade` unassigned ("variable grade might not have been initialized"). Rust goes further: `let grade = if … else …;` needs the final `else`, because every branch must give a value. Go zeroes every variable, so it starts `grade` at `"F"` here on purpose.',
        },
      ],
    },
    { t: 'check', ids: ['pi-chain-first', 'pi-chain-order', 'pi-chain-elif', 'pi-chain-dead'] },
  ],
}

export const switchMatch: Page = {
  id: 'switch',
  title: 'switch and match',
  summary: 'Choosing a branch by value: C-style switch and its fall-through, Java and Go switches, Python match and Rust match.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `When every test in a chain compares **the same value** against constants (\`day == 1\`, \`day == 2\`, …), a **switch** says it more directly: name the value once, then list the cases.

\`\`\`
switch (day) {
    case 1: … break;
    case 2: … break;
    default: …        // no case matched
}
\`\`\`

The C family (C, C++, Java, JavaScript) jumps to the matching \`case\` and runs from there **until a \`break\`**. Leave a \`break\` out and it keeps going into the next case's code. That is called **fall-through**.`,
    },
    { t: 'viz', algo: 'pl-if-fallthrough', caption: 'Set breaks to "no" and n to 2: the program prints two, three and other.' },
    {
      t: 'md',
      md: `Fall-through is occasionally what you want: several cases sharing one block (\`case 6: case 7: weekend\`). Far more often it is a forgotten \`break\`. Newer languages changed the rule:

- **Go**: each case ends by itself. One case can list several values (\`case 6, 7:\`); to fall through on purpose you write the keyword \`fallthrough\`.
- **Java 14+**: the arrow form \`case 6, 7 -> …\` never falls through, and a switch can produce a value.
- **Python 3.10+**: \`match\` with \`case\` patterns; \`|\` joins values and \`case _:\` is the default.
- **Rust**: \`match\` must cover **every** possible value, or it does not compile. \`_\` matches anything left.`,
    },
    {
      t: 'lab',
      title: 'Day of the week',
      stdin: '6\n',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int day;
    if (scanf("%d", &day) != 1) return 1;
    switch (day) {
    case 1: printf("Monday\n"); break;
    case 2: printf("Tuesday\n"); break;
    case 3: printf("Wednesday\n"); break;
    case 4: printf("Thursday\n"); break;
    case 5: printf("Friday\n"); break;
    case 6: printf("Saturday\n"); break;
    case 7: printf("Sunday\n"); break;
    default: printf("no such day\n");
    }
    switch (day) {
    case 6:                              // falls through to case 7 on purpose
    case 7: printf("weekend\n"); break;
    default: printf("weekday\n");
    }
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int day;
    std::cin >> day;
    switch (day) {
    case 1: std::cout << "Monday\n"; break;
    case 2: std::cout << "Tuesday\n"; break;
    case 3: std::cout << "Wednesday\n"; break;
    case 4: std::cout << "Thursday\n"; break;
    case 5: std::cout << "Friday\n"; break;
    case 6: std::cout << "Saturday\n"; break;
    case 7: std::cout << "Sunday\n"; break;
    default: std::cout << "no such day\n";
    }
    switch (day) {
    case 6:                              // falls through to case 7 on purpose
    case 7: std::cout << "weekend\n"; break;
    default: std::cout << "weekday\n";
    }
}
`,
        java: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int day = new Scanner(System.in).nextInt();
        String name = switch (day) {     // a switch expression: it gives a value
            case 1 -> "Monday";
            case 2 -> "Tuesday";
            case 3 -> "Wednesday";
            case 4 -> "Thursday";
            case 5 -> "Friday";
            case 6 -> "Saturday";
            case 7 -> "Sunday";
            default -> "no such day";
        };
        System.out.println(name);
        switch (day) {
            case 6, 7 -> System.out.println("weekend");
            default -> System.out.println("weekday");
        }
    }
}
`,
        python: prog`
day = int(input())
match day:
    case 1:
        print("Monday")
    case 2:
        print("Tuesday")
    case 3:
        print("Wednesday")
    case 4:
        print("Thursday")
    case 5:
        print("Friday")
    case 6:
        print("Saturday")
    case 7:
        print("Sunday")
    case _:
        print("no such day")
match day:
    case 6 | 7:
        print("weekend")
    case _:
        print("weekday")
`,
        js: prog`
const day = Number(require("fs").readFileSync(0, "utf8").trim());
switch (day) {
  case 1: console.log("Monday"); break;
  case 2: console.log("Tuesday"); break;
  case 3: console.log("Wednesday"); break;
  case 4: console.log("Thursday"); break;
  case 5: console.log("Friday"); break;
  case 6: console.log("Saturday"); break;
  case 7: console.log("Sunday"); break;
  default: console.log("no such day");
}
switch (day) {
  case 6:                               // falls through to case 7 on purpose
  case 7: console.log("weekend"); break;
  default: console.log("weekday");
}
`,
        go: prog`
package main

import "fmt"

func main() {
	var day int
	if _, err := fmt.Scan(&day); err != nil {
		return
	}
	switch day { // no break needed: each case ends by itself
	case 1:
		fmt.Println("Monday")
	case 2:
		fmt.Println("Tuesday")
	case 3:
		fmt.Println("Wednesday")
	case 4:
		fmt.Println("Thursday")
	case 5:
		fmt.Println("Friday")
	case 6:
		fmt.Println("Saturday")
	case 7:
		fmt.Println("Sunday")
	default:
		fmt.Println("no such day")
	}
	switch day {
	case 6, 7:
		fmt.Println("weekend")
	default:
		fmt.Println("weekday")
	}
}
`,
        rust: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let day: u32 = line.trim().parse().unwrap();
    let name = match day {               // match gives a value
        1 => "Monday",
        2 => "Tuesday",
        3 => "Wednesday",
        4 => "Thursday",
        5 => "Friday",
        6 => "Saturday",
        7 => "Sunday",
        _ => "no such day",              // without this line: a compile error
    };
    println!("{name}");
    match day {
        6 | 7 => println!("weekend"),
        _ => println!("weekday"),
    }
}
`,
      },
      out: {
        c: 'Saturday\nweekend\n',
        cpp: 'Saturday\nweekend\n',
        java: 'Saturday\nweekend\n',
        python: 'Saturday\nweekend\n',
        js: 'Saturday\nweekend\n',
        go: 'Saturday\nweekend\n',
        rust: 'Saturday\nweekend\n',
      },
      note: 'Rust refuses the first match without the `_` line: "non-exhaustive patterns: `0_u32` and `8_u32..=u32::MAX` not covered". It lists exactly the values you forgot.',
    },
    {
      t: 'compare',
      title: 'Choosing by value',
      rows: [
        { aspect: 'Keyword', cells: { c: '`switch`', cpp: '`switch`', java: '`switch` (statement or expression)', python: '`match` (3.10+)', js: '`switch`', go: '`switch`', rust: '`match`' } },
        { aspect: 'Falls through?', cells: { c: 'yes, until `break`', cpp: 'yes, until `break`', java: 'with `:` yes; with `->` no', python: 'no', js: 'yes, until `break`', go: 'no (`fallthrough` to ask for it)', rust: 'no' } },
        { aspect: 'Several values', cells: { c: 'stacked `case 6: case 7:`', cpp: 'stacked `case 6: case 7:`', java: '`case 6, 7 ->`', python: '`case 6 | 7:`', js: 'stacked `case 6: case 7:`', go: '`case 6, 7:`', rust: '`6 | 7 =>`' } },
        { aspect: 'Default', cells: { c: '`default:`', cpp: '`default:`', java: '`default`', python: '`case _:`', js: '`default:`', go: '`default:`', rust: '`_ =>`' } },
        { aspect: 'Must cover every value?', cells: { c: 'no', cpp: 'no (a warning for unhandled enum values)', java: 'only a switch expression', python: 'no', js: 'no', go: 'no', rust: 'yes' } },
        { aspect: 'Case values', cells: { c: 'integer constants', cpp: 'integer and enum constants', java: 'constants, strings, enums, patterns (21)', python: 'patterns: values, types, shapes', js: 'any value, compared with `===`', go: 'any values, even expressions', rust: 'patterns: values, ranges `1..=5`, shapes' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Let the compiler find missing breaks',
          md: 'GCC and Clang warn about fall-through with `-Wimplicit-fallthrough` (part of `-Wextra`). When you mean it, say so: `[[fallthrough]];` in C++17 and C23, or a `/* fall through */` comment, which GCC also accepts. Cases stacked with no code between them, like `case 6: case 7:`, never warn.',
        },
      ],
    },
    { t: 'check', ids: ['pi-sw-fall', 'pi-sw-go', 'pi-sw-rust', 'pi-sw-match'] },
  ],
}
