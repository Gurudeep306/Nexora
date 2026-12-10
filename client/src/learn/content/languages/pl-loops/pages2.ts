import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Loops — pages 4 and 5: leaving early with break and continue (and from
 * nested loops), and the loop invariant that says why a loop is right.
 */

export const breakContinue: Page = {
  id: 'break-continue',
  title: 'break and continue',
  summary: 'Leaving a loop early, skipping to the next pass, and getting out of two loops at once.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Two statements change the normal flow of a loop:

- **\`break\`** leaves the loop at once. Nothing more of this pass runs and there are no more passes; the program carries on after the loop.
- **\`continue\`** ends **this pass** only. The rest of the block is skipped, and the loop goes on to its next pass (in a for loop, the step runs first).

\`break\` suits searching: once you have found what you need, there is no point in looking further. \`continue\` suits skipping items that need no work, without wrapping the rest of the block in an if.`,
    },
    {
      t: 'lab',
      title: 'Skip the zeros, stop at a negative',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int values[] = {4, 0, 7, -2, 5};
    int n = sizeof values / sizeof values[0];
    int sum = 0;
    for (int i = 0; i < n; i++) {
        if (values[i] == 0) {
            printf("skip 0\n");
            continue;                    // on to the next value
        }
        if (values[i] < 0) {
            printf("stop at %d (index %d)\n", values[i], i);
            break;                       // leave the loop: 5 is never seen
        }
        sum += values[i];
        printf("add %d\n", values[i]);
    }
    printf("sum %d\n", sum);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values = {4, 0, 7, -2, 5};
    int sum = 0;
    for (size_t i = 0; i < values.size(); i++) {
        if (values[i] == 0) {
            std::cout << "skip 0\n";
            continue;                    // on to the next value
        }
        if (values[i] < 0) {
            std::cout << "stop at " << values[i] << " (index " << i << ")\n";
            break;                       // leave the loop: 5 is never seen
        }
        sum += values[i];
        std::cout << "add " << values[i] << "\n";
    }
    std::cout << "sum " << sum << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[] values = {4, 0, 7, -2, 5};
        int sum = 0;
        for (int i = 0; i < values.length; i++) {
            if (values[i] == 0) {
                System.out.println("skip 0");
                continue;                // on to the next value
            }
            if (values[i] < 0) {
                System.out.println("stop at " + values[i] + " (index " + i + ")");
                break;                   // leave the loop: 5 is never seen
            }
            sum += values[i];
            System.out.println("add " + values[i]);
        }
        System.out.println("sum " + sum);
    }
}
`,
        python: prog`
values = [4, 0, 7, -2, 5]
total = 0
for i, v in enumerate(values):
    if v == 0:
        print("skip 0")
        continue                        # on to the next value
    if v < 0:
        print(f"stop at {v} (index {i})")
        break                           # leave the loop: 5 is never seen
    total += v
    print("add", v)
print("sum", total)
`,
        js: prog`
const values = [4, 0, 7, -2, 5];
let sum = 0;
for (let i = 0; i < values.length; i++) {
  if (values[i] === 0) {
    console.log("skip 0");
    continue;                           // on to the next value
  }
  if (values[i] < 0) {
    console.log(${'`'}stop at ${'$'}{values[i]} (index ${'$'}{i})${'`'});
    break;                              // leave the loop: 5 is never seen
  }
  sum += values[i];
  console.log("add", values[i]);
}
console.log("sum", sum);
`,
        go: prog`
package main

import "fmt"

func main() {
	values := []int{4, 0, 7, -2, 5}
	sum := 0
	for i, v := range values {
		if v == 0 {
			fmt.Println("skip 0")
			continue // on to the next value
		}
		if v < 0 {
			fmt.Printf("stop at %d (index %d)\n", v, i)
			break // leave the loop: 5 is never seen
		}
		sum += v
		fmt.Println("add", v)
	}
	fmt.Println("sum", sum)
}
`,
        rust: prog`
fn main() {
    let values = [4, 0, 7, -2, 5];
    let mut sum = 0;
    for (i, &v) in values.iter().enumerate() {
        if v == 0 {
            println!("skip 0");
            continue; // on to the next value
        }
        if v < 0 {
            println!("stop at {v} (index {i})");
            break; // leave the loop: 5 is never seen
        }
        sum += v;
        println!("add {v}");
    }
    println!("sum {sum}");
}
`,
      },
      out: {
        c: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
        cpp: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
        java: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
        python: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
        js: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
        go: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
        rust: 'add 4\nskip 0\nadd 7\nstop at -2 (index 3)\nsum 11\n',
      },
    },
    {
      t: 'md',
      md: `## Getting out of two loops

\`break\` leaves only the **innermost** loop it is in. Searching a grid takes a loop over rows with a loop over columns inside it; a plain \`break\` when the value is found only ends the column loop, and the row loop carries on with the next row.

Java, JavaScript, Go and Rust let you **name** the outer loop and break out of it by name. C, C++ and Python have no labelled break: use a flag that the outer loop checks, or put the search in a function and \`return\` from it.`,
    },
    {
      t: 'lab',
      title: 'Find the first 8 in a grid',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int grid[3][3] = {{1, 2, 3}, {4, 8, 6}, {7, 8, 9}};
    bool found = false;
    for (int r = 0; r < 3 && !found; r++) {      // the flag stops the outer loop
        for (int c = 0; c < 3; c++) {
            if (grid[r][c] == 8) {
                printf("found 8 at row %d, column %d\n", r, c);
                found = true;
                break;                           // ends the inner loop only
            }
        }
    }
    if (!found) printf("no 8\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int grid[3][3] = {{1, 2, 3}, {4, 8, 6}, {7, 8, 9}};
    bool found = false;
    for (int r = 0; r < 3 && !found; r++) {      // the flag stops the outer loop
        for (int c = 0; c < 3; c++) {
            if (grid[r][c] == 8) {
                std::cout << "found 8 at row " << r << ", column " << c << "\n";
                found = true;
                break;                           // ends the inner loop only
            }
        }
    }
    if (!found) std::cout << "no 8\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[][] grid = {{1, 2, 3}, {4, 8, 6}, {7, 8, 9}};
        boolean found = false;
        rows:                                    // a label names the outer loop
        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < 3; c++) {
                if (grid[r][c] == 8) {
                    System.out.println("found 8 at row " + r + ", column " + c);
                    found = true;
                    break rows;                  // leaves both loops
                }
            }
        }
        if (!found) System.out.println("no 8");
    }
}
`,
        python: prog`
grid = [[1, 2, 3], [4, 8, 6], [7, 8, 9]]
found = False
for r, row in enumerate(grid):
    for c, v in enumerate(row):
        if v == 8:
            print(f"found 8 at row {r}, column {c}")
            found = True
            break                       # ends the inner loop only
    if found:
        break                           # and this ends the outer one
if not found:
    print("no 8")
`,
        js: prog`
const grid = [[1, 2, 3], [4, 8, 6], [7, 8, 9]];
let found = false;
rows:                                   // a label names the outer loop
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    if (grid[r][c] === 8) {
      console.log(${'`'}found 8 at row ${'$'}{r}, column ${'$'}{c}${'`'});
      found = true;
      break rows;                       // leaves both loops
    }
  }
}
if (!found) console.log("no 8");
`,
        go: prog`
package main

import "fmt"

func main() {
	grid := [3][3]int{{1, 2, 3}, {4, 8, 6}, {7, 8, 9}}
	found := false
rows: // a label names the outer loop
	for r := 0; r < 3; r++ {
		for c := 0; c < 3; c++ {
			if grid[r][c] == 8 {
				fmt.Printf("found 8 at row %d, column %d\n", r, c)
				found = true
				break rows // leaves both loops
			}
		}
	}
	if !found {
		fmt.Println("no 8")
	}
}
`,
        rust: prog`
fn main() {
    let grid = [[1, 2, 3], [4, 8, 6], [7, 8, 9]];
    let mut found = false;
    'rows: for (r, row) in grid.iter().enumerate() { // a label starts with '
        for (c, &v) in row.iter().enumerate() {
            if v == 8 {
                println!("found 8 at row {r}, column {c}");
                found = true;
                break 'rows; // leaves both loops
            }
        }
    }
    if !found {
        println!("no 8");
    }
}
`,
      },
      out: {
        c: 'found 8 at row 1, column 1\n',
        cpp: 'found 8 at row 1, column 1\n',
        java: 'found 8 at row 1, column 1\n',
        python: 'found 8 at row 1, column 1\n',
        js: 'found 8 at row 1, column 1\n',
        go: 'found 8 at row 1, column 1\n',
        rust: 'found 8 at row 1, column 1\n',
      },
      note: 'There are two 8s. Without the second break (or the label), the outer loop would go on to row 2 and print "found 8 at row 2, column 1" as well.',
    },
    {
      t: 'compare',
      title: 'Leaving loops',
      rows: [
        { aspect: 'Leave the loop', cells: { c: '`break`', cpp: '`break`', java: '`break`', python: '`break`', js: '`break`', go: '`break`', rust: '`break` (`break value` in `loop`)' } },
        { aspect: 'Next pass', cells: { c: '`continue`', cpp: '`continue`', java: '`continue`', python: '`continue`', js: '`continue`', go: '`continue`', rust: '`continue`' } },
        { aspect: 'Leave an outer loop', cells: { c: 'a flag, or `goto`', cpp: 'a flag, or `goto`', java: '`outer:` … `break outer;`', python: 'a flag, or `return` from a function', js: '`outer:` … `break outer;`', go: '`outer:` … `break outer`', rust: "`'outer:` … `break 'outer;`" } },
        { aspect: 'Ran without break?', cells: { c: 'a flag', cpp: 'a flag', java: 'a flag', python: '`for … else:`', js: 'a flag', go: 'a flag', rust: 'a flag, or `break` with a value' } },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'for … else',
          md: 'A Python loop can have an `else:` block. It runs when the loop ends normally, and is skipped when the loop ends with break. So `for v in row: if v == 8: break` followed by `else: print("no 8")` needs no flag. Read the else as "no break".',
        },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp', 'java', 'js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'break inside a switch inside a loop',
          md: 'In the C family a `break` inside a switch ends the **switch**, not the loop around it. To leave the loop from inside a switch, use a labelled break (Java, JavaScript), a flag, or `return`. (Go behaves the same way, which is why Go code often labels the loop.)',
        },
      ],
    },
    { t: 'check', ids: ['lp-brk-trace', 'lp-brk-continue', 'lp-brk-inner', 'lp-brk-label'] },
  ],
}

export const invariants: Page = {
  id: 'invariants',
  title: 'Why a loop is right',
  summary: 'The loop invariant: a sentence that is true before every pass, and how it proves a loop correct and that it stops.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A loop can look right and still be wrong on one input in a hundred. Testing finds some of those; reasoning finds the rest. The tool is the **loop invariant**: a sentence about the variables that is true **before every pass**.

For "find the largest value in a" the invariant is:

> Before the pass for index i, \`best\` is the largest of \`a[0]\` to \`a[i − 1]\`.

To trust the loop, check three things (the scheme in Cormen et al., *Introduction to Algorithms*, chapter 2):

1. **Start**: it is true before the first pass. We set \`best = a[0]\` and start at i = 1, so best is the largest of a[0] to a[0]. True.
2. **Each pass keeps it**: if it is true before a pass, it is true after. The pass compares a[i] with best and keeps the larger, so now best is the largest of a[0] to a[i]. Then i goes up by one, and the sentence holds again.
3. **At the end it gives the answer**: the loop stops when i = n, and then the invariant says best is the largest of a[0] to a[n − 1], which is all of a.`,
    },
    { t: 'viz', algo: 'pl-loop-max', caption: 'The shaded part is everything the invariant talks about. It grows by one each pass, and best is always the largest inside it.' },
    {
      t: 'lab',
      title: 'Largest so far',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a[] = {31, 74, 12, 74, 55};
    int n = sizeof a / sizeof a[0];
    int best = a[0], at = 0;
    // invariant: before the pass for i, best = largest of a[0..i-1], found at index at
    for (int i = 1; i < n; i++) {
        if (a[i] > best) {
            best = a[i];
            at = i;
        }
    }
    printf("largest %d at index %d\n", best, at);

    int last = 0;
    for (int i = 1; i < n; i++)
        if (a[i] >= a[last]) last = i;   // >= moves to a later equal value
    printf("with >=, index %d\n", last);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {31, 74, 12, 74, 55};
    int best = a[0];
    size_t at = 0;
    // invariant: before the pass for i, best = largest of a[0..i-1], found at index at
    for (size_t i = 1; i < a.size(); i++) {
        if (a[i] > best) {
            best = a[i];
            at = i;
        }
    }
    std::cout << "largest " << best << " at index " << at << "\n";

    size_t last = 0;
    for (size_t i = 1; i < a.size(); i++)
        if (a[i] >= a[last]) last = i;   // >= moves to a later equal value
    std::cout << "with >=, index " << last << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {31, 74, 12, 74, 55};
        int best = a[0], at = 0;
        // invariant: before the pass for i, best = largest of a[0..i-1], found at index at
        for (int i = 1; i < a.length; i++) {
            if (a[i] > best) {
                best = a[i];
                at = i;
            }
        }
        System.out.println("largest " + best + " at index " + at);

        int last = 0;
        for (int i = 1; i < a.length; i++)
            if (a[i] >= a[last]) last = i;   // >= moves to a later equal value
        System.out.println("with >=, index " + last);
    }
}
`,
        python: prog`
a = [31, 74, 12, 74, 55]
best, at = a[0], 0
# invariant: before the pass for i, best = largest of a[0..i-1], found at index at
for i in range(1, len(a)):
    if a[i] > best:
        best, at = a[i], i
print(f"largest {best} at index {at}")

last = 0
for i in range(1, len(a)):
    if a[i] >= a[last]:                 # >= moves to a later equal value
        last = i
print(f"with >=, index {last}")
`,
        js: prog`
const a = [31, 74, 12, 74, 55];
let best = a[0], at = 0;
// invariant: before the pass for i, best = largest of a[0..i-1], found at index at
for (let i = 1; i < a.length; i++) {
  if (a[i] > best) {
    best = a[i];
    at = i;
  }
}
console.log(${'`'}largest ${'$'}{best} at index ${'$'}{at}${'`'});

let last = 0;
for (let i = 1; i < a.length; i++)
  if (a[i] >= a[last]) last = i;        // >= moves to a later equal value
console.log(${'`'}with >=, index ${'$'}{last}${'`'});
`,
        go: prog`
package main

import "fmt"

func main() {
	a := []int{31, 74, 12, 74, 55}
	best, at := a[0], 0
	// invariant: before the pass for i, best = largest of a[0..i-1], found at index at
	for i := 1; i < len(a); i++ {
		if a[i] > best {
			best, at = a[i], i
		}
	}
	fmt.Printf("largest %d at index %d\n", best, at)

	last := 0
	for i := 1; i < len(a); i++ {
		if a[i] >= a[last] { // >= moves to a later equal value
			last = i
		}
	}
	fmt.Printf("with >=, index %d\n", last)
}
`,
        rust: prog`
fn main() {
    let a = [31, 74, 12, 74, 55];
    let (mut best, mut at) = (a[0], 0);
    // invariant: before the pass for i, best = largest of a[0..i-1], found at index at
    for i in 1..a.len() {
        if a[i] > best {
            best = a[i];
            at = i;
        }
    }
    println!("largest {best} at index {at}");

    let mut last = 0;
    for i in 1..a.len() {
        if a[i] >= a[last] {
            last = i; // >= moves to a later equal value
        }
    }
    println!("with >=, index {last}");
}
`,
      },
      out: {
        c: 'largest 74 at index 1\nwith >=, index 3\n',
        cpp: 'largest 74 at index 1\nwith >=, index 3\n',
        java: 'largest 74 at index 1\nwith >=, index 3\n',
        python: 'largest 74 at index 1\nwith >=, index 3\n',
        js: 'largest 74 at index 1\nwith >=, index 3\n',
        go: 'largest 74 at index 1\nwith >=, index 3\n',
        rust: 'largest 74 at index 1\nwith >=, index 3\n',
      },
      note: 'Both loops find 74, but at different places. Writing the invariant precisely ("the first place the largest value appears" or "the last") is what tells you whether to use > or >=.',
    },
    {
      t: 'md',
      md: `## Does it stop?

An invariant says the answer is right **if** the loop ends. A second argument shows that it does end: find a whole number that **goes down on every pass** and **cannot go below zero**. For a counted loop that is \`n − i\`. For the digits loop on the first page it is n itself, which is divided by 10 each pass. A whole number that keeps falling and has a floor must stop falling, so the loop must stop.

When you cannot name such a number, be suspicious. The Collatz loop \`while (n != 1) n = n % 2 == 0 ? n / 2 : 3 * n + 1;\` has no known one: it has stopped for every starting value ever tried, but nobody has proved that it always will.`,
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Invariants are how hard loops get written',
      md: 'Binary search is famous for being easy to get almost right: Jon Bentley reported in *Programming Pearls* that most professional programmers he asked wrote one with a bug. Writing the invariant first ("if the target is in the array, it is in a[lo..hi]") turns each line into a check against that sentence: what to set lo and hi to, whether the test is `<` or `<=`, and whether to move to mid or mid + 1.',
    },
    { t: 'check', ids: ['lp-inv-start', 'lp-inv-max', 'lp-inv-stop', 'lp-inv-tie'] },
  ],
}
