import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Loops — pages 1 to 3: while and do-while, counted for loops, and for-each
 * over a collection.
 */

export const whileLoops: Page = {
  id: 'while',
  title: 'while and do-while',
  summary: 'Repeating a block while a condition holds, the loop that runs at least once, and loops that never stop.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `An if runs a block **once** when its condition is true. A **while loop** runs it **again and again** for as long as the condition stays true:

1. Test the condition.
2. If it is false, the loop is over: carry on after it.
3. If it is true, run the block, then go back to step 1.

Something inside the block has to change what the condition looks at, or it stays true forever. A while loop fits when you do not know in advance how many times it will run: until the number runs out of digits, until the input ends, until the answer is close enough.`,
    },
    { t: 'viz', algo: 'pl-loop-digits', caption: 'Each pass peels the last digit off with % 10 and drops it with / 10. The loop stops when n reaches 0.' },
    {
      t: 'lab',
      title: 'Digits of a number',
      stdin: '4721\n',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int count = 0, sum = 0, reversed = 0;
    while (n > 0) {
        int d = n % 10;                  // the last digit
        count++;
        sum += d;
        reversed = reversed * 10 + d;
        n /= 10;                         // drop the last digit
    }
    printf("digits: %d\nsum: %d\nreversed: %d\n", count, sum, reversed);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int count = 0, sum = 0, reversed = 0;
    while (n > 0) {
        int d = n % 10;                  // the last digit
        count++;
        sum += d;
        reversed = reversed * 10 + d;
        n /= 10;                         // drop the last digit
    }
    std::cout << "digits: " << count << "\nsum: " << sum << "\nreversed: " << reversed << "\n";
}
`,
        java: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int count = 0, sum = 0, reversed = 0;
        while (n > 0) {
            int d = n % 10;              // the last digit
            count++;
            sum += d;
            reversed = reversed * 10 + d;
            n /= 10;                     // drop the last digit
        }
        System.out.println("digits: " + count + "\nsum: " + sum + "\nreversed: " + reversed);
    }
}
`,
        python: prog`
n = int(input())
count = total = reversed_n = 0
while n > 0:
    d = n % 10                          # the last digit
    count += 1
    total += d
    reversed_n = reversed_n * 10 + d
    n //= 10                            # drop the last digit
print(f"digits: {count}\nsum: {total}\nreversed: {reversed_n}")
`,
        js: prog`
let n = Number(require("fs").readFileSync(0, "utf8").trim());
let count = 0, sum = 0, reversed = 0;
while (n > 0) {
  const d = n % 10;                     // the last digit
  count++;
  sum += d;
  reversed = reversed * 10 + d;
  n = Math.trunc(n / 10);               // drop the last digit: / alone gives 472.1
}
console.log(${'`'}digits: ${'$'}{count}\nsum: ${'$'}{sum}\nreversed: ${'$'}{reversed}${'`'});
`,
        go: prog`
package main

import "fmt"

func main() {
	var n int
	if _, err := fmt.Scan(&n); err != nil {
		return
	}
	count, sum, reversed := 0, 0, 0
	for n > 0 { // Go's while loop is spelled for
		d := n % 10 // the last digit
		count++
		sum += d
		reversed = reversed*10 + d
		n /= 10 // drop the last digit
	}
	fmt.Printf("digits: %d\nsum: %d\nreversed: %d\n", count, sum, reversed)
}
`,
        rust: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut n: u32 = line.trim().parse().unwrap();
    let (mut count, mut sum, mut reversed) = (0, 0, 0);
    while n > 0 {
        let d = n % 10; // the last digit
        count += 1;
        sum += d;
        reversed = reversed * 10 + d;
        n /= 10; // drop the last digit
    }
    println!("digits: {count}\nsum: {sum}\nreversed: {reversed}");
}
`,
      },
      out: {
        c: 'digits: 4\nsum: 14\nreversed: 1274\n',
        cpp: 'digits: 4\nsum: 14\nreversed: 1274\n',
        java: 'digits: 4\nsum: 14\nreversed: 1274\n',
        python: 'digits: 4\nsum: 14\nreversed: 1274\n',
        js: 'digits: 4\nsum: 14\nreversed: 1274\n',
        go: 'digits: 4\nsum: 14\nreversed: 1274\n',
        rust: 'digits: 4\nsum: 14\nreversed: 1274\n',
      },
      note: 'Go has no while keyword: for with only a condition is its while loop. In JavaScript every number is a double, so n / 10 keeps the fraction; Math.trunc drops it the way integer division does in the others.',
    },
    {
      t: 'md',
      md: `## do-while: test at the end

A while loop tests **before** each pass, so its block may run zero times: for n = 0 the lab above prints "digits: 0", which is wrong, since 0 has one digit. A **do-while** loop runs the block first and tests **after** each pass, so the block always runs at least once:

\`\`\`
do {
    count++;
    n /= 10;
} while (n > 0);      // with n = 0: one pass, count = 1
\`\`\`

C, C++, Java and JavaScript have do-while. Python, Go and Rust do not; they write a loop that runs forever and leaves from the middle with \`break\` (next pages): \`while True: … if not (n > 0): break\` in Python, \`for { … }\` in Go, \`loop { … }\` in Rust. The classic use is asking for input until it is valid: the question has to be asked once before there is anything to test.`,
    },
    {
      t: 'compare',
      title: 'Loops that test a condition',
      rows: [
        { aspect: 'while', cells: { c: '`while (c) { … }`', cpp: '`while (c) { … }`', java: '`while (c) { … }`', python: '`while c:`', js: '`while (c) { … }`', go: '`for c { … }`', rust: '`while c { … }`' } },
        { aspect: 'do-while', cells: { c: '`do { … } while (c);`', cpp: '`do { … } while (c);`', java: '`do { … } while (c);`', python: 'none: `while True:` + `break`', js: '`do { … } while (c);`', go: 'none: `for { … }` + `break`', rust: 'none: `loop { … }` + `break`' } },
        { aspect: 'Forever', cells: { c: '`while (1)` or `for (;;)`', cpp: '`while (true)` or `for (;;)`', java: '`while (true)`', python: '`while True:`', js: '`while (true)`', go: '`for { … }`', rust: '`loop { … }`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The loop that never ends',
      md: 'If nothing in the block moves the condition towards false, the loop runs until you stop the program (Ctrl+C in a terminal; an online judge reports "time limit exceeded"). Two usual causes: forgetting the update (`while (n > 0)` with no `n /= 10`), and an update that goes the wrong way or skips the stop (`i += 2` from 1 with `while (i != 10)` passes 9 and 11 and never equals 10). Testing with `<` or `>` instead of `!=` survives the skip.',
    },
    { t: 'check', ids: ['lp-while-count', 'lp-while-zero', 'lp-while-do', 'lp-while-forever'] },
  ],
}

export const forLoops: Page = {
  id: 'for',
  title: 'Counted for loops',
  summary: 'The three parts of a for loop, ranges that count up, down and in steps, and where the off-by-one errors hide.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Most loops count: do something for i = 0, 1, 2, … up to some limit. A while loop can do it, but the counting is spread over three places:

\`\`\`
int i = 0;           // 1. start
while (i < n) {      // 2. test
    …
    i++;             // 3. step
}
\`\`\`

A **for loop** gathers the three parts into one line, \`for (int i = 0; i < n; i++)\`, so a reader sees at once where the count starts, where it stops and how it moves. The order of events is always the same: the start runs once; then test, body, step, test, body, step… until the test is false.`,
    },
    { t: 'viz', algo: 'pl-loop-for', caption: 'Watch the order: the start runs once, and the test runs one more time than the body, the last time to say false.' },
    {
      t: 'md',
      md: `Python, Go and Rust write counting differently:

- **Python** loops over a **range**: \`for i in range(n)\` gives 0, 1, …, n − 1. \`range(a, b)\` starts at a and stops **before** b; \`range(a, b, step)\` adds a step, which can be negative.
- **Go** keeps the C shape without parentheses: \`for i := 0; i < n; i++ { … }\`.
- **Rust** loops over a range: \`0..n\` stops before n, \`0..=n\` includes n, \`.rev()\` counts down, \`.step_by(2)\` skips.

All of them make the same choice by default: **start included, end excluded**. That "half-open" range has a useful property: \`range(0, n)\` has exactly n numbers, and \`range(a, b)\` followed by \`range(b, c)\` covers a to c with no gap and no overlap.`,
    },
    {
      t: 'lab',
      title: 'Up, down and in steps',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int sum = 0;
    for (int i = 1; i <= 100; i++) sum += i;
    printf("1 + ... + 100 = %d\n", sum);

    for (int i = 5; i >= 1; i--) printf("%d ", i);
    printf("liftoff\n");

    for (int i = 0; i <= 10; i += 2) printf("%d ", i);
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int sum = 0;
    for (int i = 1; i <= 100; i++) sum += i;
    std::cout << "1 + ... + 100 = " << sum << "\n";

    for (int i = 5; i >= 1; i--) std::cout << i << " ";
    std::cout << "liftoff\n";

    for (int i = 0; i <= 10; i += 2) std::cout << i << " ";
    std::cout << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 100; i++) sum += i;
        System.out.println("1 + ... + 100 = " + sum);

        for (int i = 5; i >= 1; i--) System.out.print(i + " ");
        System.out.println("liftoff");

        for (int i = 0; i <= 10; i += 2) System.out.print(i + " ");
        System.out.println();
    }
}
`,
        python: prog`
total = 0
for i in range(1, 101):                 # 1 to 100: the end is excluded
    total += i
print("1 + ... + 100 =", total)

for i in range(5, 0, -1):               # 5 down to 1
    print(i, end=" ")
print("liftoff")

for i in range(0, 11, 2):               # 0, 2, ..., 10
    print(i, end=" ")
print()
`,
        js: prog`
let sum = 0;
for (let i = 1; i <= 100; i++) sum += i;
console.log("1 + ... + 100 =", sum);

let line = "";
for (let i = 5; i >= 1; i--) line += i + " ";
console.log(line + "liftoff");

line = "";
for (let i = 0; i <= 10; i += 2) line += i + " ";
console.log(line);
`,
        go: prog`
package main

import "fmt"

func main() {
	sum := 0
	for i := 1; i <= 100; i++ {
		sum += i
	}
	fmt.Println("1 + ... + 100 =", sum)

	for i := 5; i >= 1; i-- {
		fmt.Print(i, " ")
	}
	fmt.Println("liftoff")

	for i := 0; i <= 10; i += 2 {
		fmt.Print(i, " ")
	}
	fmt.Println()
}
`,
        rust: prog`
fn main() {
    let mut sum = 0;
    for i in 1..=100 {                   // ..= includes 100
        sum += i;
    }
    println!("1 + ... + 100 = {sum}");

    for i in (1..=5).rev() {
        print!("{i} ");
    }
    println!("liftoff");

    for i in (0..=10).step_by(2) {
        print!("{i} ");
    }
    println!();
}
`,
      },
      out: {
        c: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
        cpp: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
        java: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
        python: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
        js: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
        go: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
        rust: '1 + ... + 100 = 5050\n5 4 3 2 1 liftoff\n0 2 4 6 8 10 \n',
      },
      note: 'To count 1 to 100 the C family writes i <= 100, Python writes range(1, 101) and Rust 1..=100. The last two lines end with a space after the final number; that space is part of the output.',
    },
    {
      t: 'md',
      md: `## Off by one

The most common loop bug runs once too many or once too few. Three questions catch it:

- **How many times?** \`for (i = 0; i < n; i++)\` runs n times; \`i <= n\` runs n + 1 times. With an array of n items, \`a[n]\` is one past the end.
- **What happens at the edges?** Try the loop by hand with n = 0 (should it run at all?) and n = 1.
- **Fence posts:** a fence 10 metres long with a post every metre needs 11 posts, not 10. Counting the gaps and counting the posts differ by one.`,
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Counting down with an unsigned counter',
          md: '`for (unsigned i = n - 1; i >= 0; i--)` never ends: an unsigned number is never below 0, so after 0 it wraps to 4294967295 and keeps going (GCC warns "comparison is always true" with -Wextra). The same happens with `size_t`. Count down with a signed int, or write `for (size_t i = n; i-- > 0; )`.',
        },
      ],
    },
    { t: 'check', ids: ['lp-for-order', 'lp-for-range', 'lp-for-count', 'lp-for-rust'] },
  ],
}

export const forEach: Page = {
  id: 'for-each',
  title: 'Looping over a collection',
  summary: 'for-each loops that visit every item, getting the index too, and the loops that go wrong when the collection changes.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Very often the counter only exists to reach each item: \`for (i = 0; i < n; i++) use(a[i])\`. A **for-each** loop drops the counter and hands you the items themselves, in order:

\`\`\`
for mark in marks:
    total += mark
\`\`\`

There is no index to get wrong, so no off-by-one. Python has **only** this kind of for loop: even \`for i in range(n)\` is a for-each over the numbers a range produces. The other languages have it alongside the counted loop, except C, which counts.`,
    },
    {
      t: 'lab',
      title: 'Marks and letters',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {72, 35, 90, 58};
    int n = sizeof marks / sizeof marks[0];   // C has no for-each: count with an index
    int total = 0, passed = 0;
    for (int i = 0; i < n; i++) {
        total += marks[i];
        if (marks[i] >= 40) passed++;
    }
    printf("total %d, average %.2f, passed %d of %d\n", total, (double)total / n, passed, n);

    const char *word = "loops";
    int vowels = 0;
    for (const char *p = word; *p != '\0'; p++)   // walk to the 0 that ends the string
        if (*p == 'a' || *p == 'e' || *p == 'i' || *p == 'o' || *p == 'u') vowels++;
    printf("%s has %d vowels\n", word, vowels);
    return 0;
}
`,
        cpp: prog`
#include <cstdio>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> marks = {72, 35, 90, 58};
    int total = 0, passed = 0;
    for (int m : marks) {                // range-based for
        total += m;
        if (m >= 40) passed++;
    }
    int n = static_cast<int>(marks.size());
    std::printf("total %d, average %.2f, passed %d of %d\n", total, static_cast<double>(total) / n, passed, n);

    std::string word = "loops";
    int vowels = 0;
    for (char ch : word)
        if (std::string("aeiou").find(ch) != std::string::npos) vowels++;
    std::cout << word << " has " << vowels << " vowels\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[] marks = {72, 35, 90, 58};
        int total = 0, passed = 0;
        for (int m : marks) {            // the enhanced for loop
            total += m;
            if (m >= 40) passed++;
        }
        System.out.printf("total %d, average %.2f, passed %d of %d%n", total, (double) total / marks.length, passed, marks.length);

        String word = "loops";
        int vowels = 0;
        for (char ch : word.toCharArray())
            if ("aeiou".indexOf(ch) >= 0) vowels++;
        System.out.println(word + " has " + vowels + " vowels");
    }
}
`,
        python: prog`
marks = [72, 35, 90, 58]
total = passed = 0
for m in marks:
    total += m
    if m >= 40:
        passed += 1
print(f"total {total}, average {total / len(marks):.2f}, passed {passed} of {len(marks)}")

word = "loops"
vowels = 0
for ch in word:
    if ch in "aeiou":
        vowels += 1
print(f"{word} has {vowels} vowels")
`,
        js: prog`
const marks = [72, 35, 90, 58];
let total = 0, passed = 0;
for (const m of marks) {                // for...of gives the items
  total += m;
  if (m >= 40) passed++;
}
console.log(${'`'}total ${'$'}{total}, average ${'$'}{(total / marks.length).toFixed(2)}, passed ${'$'}{passed} of ${'$'}{marks.length}${'`'});

const word = "loops";
let vowels = 0;
for (const ch of word) if ("aeiou".includes(ch)) vowels++;
console.log(${'`'}${'$'}{word} has ${'$'}{vowels} vowels${'`'});
`,
        go: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	marks := []int{72, 35, 90, 58}
	total, passed := 0, 0
	for _, m := range marks { // range gives the index and the item; _ ignores the index
		total += m
		if m >= 40 {
			passed++
		}
	}
	fmt.Printf("total %d, average %.2f, passed %d of %d\n", total, float64(total)/float64(len(marks)), passed, len(marks))

	word := "loops"
	vowels := 0
	for _, ch := range word { // ch is a rune: one code point
		if strings.ContainsRune("aeiou", ch) {
			vowels++
		}
	}
	fmt.Printf("%s has %d vowels\n", word, vowels)
}
`,
        rust: prog`
fn main() {
    let marks = [72, 35, 90, 58];
    let (mut total, mut passed) = (0, 0);
    for m in marks {
        total += m;
        if m >= 40 {
            passed += 1;
        }
    }
    let n = marks.len();
    println!("total {total}, average {:.2}, passed {passed} of {n}", total as f64 / n as f64);

    let word = "loops";
    let mut vowels = 0;
    for ch in word.chars() {
        if "aeiou".contains(ch) {
            vowels += 1;
        }
    }
    println!("{word} has {vowels} vowels");
}
`,
      },
      out: {
        c: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
        cpp: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
        java: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
        python: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
        js: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
        go: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
        rust: 'total 255, average 63.75, passed 3 of 4\nloops has 2 vowels\n',
      },
      note: 'C has no for-each, so it counts through the array with sizeof and walks a string to the 0 byte that ends it. Every other language visits the items directly.',
    },
    {
      t: 'md',
      md: `## When you need the index too

Sometimes you need both the item and where it is ("the first failing mark is at position 1"). Each language has a way to get the pair:

- Python: \`for i, m in enumerate(marks):\`
- JavaScript: \`for (const [i, m] of marks.entries())\`
- Go: \`for i, m := range marks\` (the index always comes first)
- Rust: \`for (i, m) in marks.iter().enumerate()\`
- C, C++ and Java: use the counted loop.`,
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'for...in is not for...of',
          md: '`for (const x in [72, 35])` gives the **keys** "0" and "1", as strings, not the items. `for...in` is for the properties of an object; for arrays and strings use `for...of`.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Do not add or remove items while looping over them',
      md: 'Removing items from a list while a for-each walks it makes the loop skip the item after each removal, because everything shifts left under it (Python, JavaScript). Java stops with ConcurrentModificationException; Rust refuses to compile it. Build a new list of the items to keep, or loop over a copy.',
    },
    { t: 'check', ids: ['lp-each-python', 'lp-each-index', 'lp-each-js', 'lp-each-remove'] },
  ],
}
