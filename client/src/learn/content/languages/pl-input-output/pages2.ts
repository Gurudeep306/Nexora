import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Reading input and printing output — pages 4 and 5: printing exactly what
 * is asked, and fast input and output for judged programs.
 */

export const printing: Page = {
  id: 'printing',
  title: 'Printing exactly',
  summary: 'Separators, line ends, aligned columns and prompts: printing output that a person or a judge reads correctly.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A judge compares your output with the expected answer. Most judges ignore extra spaces at the ends of lines, but some compare byte for byte, and a person reading a table notices every misaligned column. So print exactly what is asked:

- **Values on one line**, separated by single spaces: join them, or print a space *before* every value except the first. Then one newline at the end.
- **Columns** that line up: give each value a **width**, as on the formatting page (\`%3d\`, \`{:3}\`).
- **A prompt** such as \`Enter your age: \` has no newline, so it may sit in the output buffer and not appear before the program waits for input. Flush it (\`fflush(stdout)\`, \`flush=True\`). Interactive judges need the same after every line.`,
    },
    {
      t: 'lab',
      title: 'A row and a table',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++)
        printf("%s%d", i > 1 ? " " : "", i);   // a space before every value but the first
    printf("\n");
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= 3; c++)
            printf("%3d", r * c);               // each number 3 wide, right-aligned
        printf("\n");
    }
    return 0;
}
`,
        cpp: prog`
#include <iomanip>
#include <iostream>

int main() {
    for (int i = 1; i <= 5; i++)
        std::cout << (i > 1 ? " " : "") << i;
    std::cout << "\n";
    for (int r = 1; r <= 3; r++) {
        for (int c = 1; c <= 3; c++)
            std::cout << std::setw(3) << r * c;   // setw applies to the next value only
        std::cout << "\n";
    }
}
`,
        java: prog`
import java.util.StringJoiner;

public class Main {
    public static void main(String[] args) {
        StringJoiner row = new StringJoiner(" ");
        for (int i = 1; i <= 5; i++) row.add(String.valueOf(i));
        System.out.println(row);
        for (int r = 1; r <= 3; r++) {
            for (int c = 1; c <= 3; c++)
                System.out.printf("%3d", r * c);
            System.out.println();
        }
    }
}
`,
        python: prog`
print(*range(1, 6))              # print puts one space between values (sep=" ")
for r in range(1, 4):
    print("".join(f"{r * c:3}" for c in range(1, 4)))
`,
        js: prog`
console.log([1, 2, 3, 4, 5].join(" "));
for (let r = 1; r <= 3; r++) {
  let line = "";
  for (let c = 1; c <= 3; c++) line += String(r * c).padStart(3);
  console.log(line);
}
`,
        go: prog`
package main

import "fmt"

func main() {
	for i := 1; i <= 5; i++ {
		if i > 1 {
			fmt.Print(" ")
		}
		fmt.Print(i)
	}
	fmt.Println()
	for r := 1; r <= 3; r++ {
		for c := 1; c <= 3; c++ {
			fmt.Printf("%3d", r*c)
		}
		fmt.Println()
	}
}
`,
        rust: prog`
fn main() {
    let row: Vec<String> = (1..=5).map(|i| i.to_string()).collect();
    println!("{}", row.join(" "));
    for r in 1..=3 {
        for c in 1..=3 {
            print!("{:3}", r * c);
        }
        println!();
    }
}
`,
      },
      out: {
        c: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
        cpp: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
        java: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
        python: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
        js: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
        go: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
        rust: '1 2 3 4 5\n  1  2  3\n  2  4  6\n  3  6  9\n',
      },
    },
    {
      t: 'compare',
      title: 'Printing',
      rows: [
        { aspect: 'Print, no newline', cells: { c: '`printf("%d", x)`', cpp: '`std::cout << x`', java: '`System.out.print(x)`', python: '`print(x, end="")`', js: '`process.stdout.write(String(x))`', go: '`fmt.Print(x)`', rust: '`print!("{x}")`' } },
        { aspect: 'Print a line', cells: { c: '`printf("%d\\n", x)`, `puts(s)`', cpp: '`std::cout << x << \'\\n\'`', java: '`System.out.println(x)`', python: '`print(x)`', js: '`console.log(x)`', go: '`fmt.Println(x)`', rust: '`println!("{x}")`' } },
        { aspect: 'Between values', cells: { c: 'what you write', cpp: 'what you write', java: 'what you write', python: 'one space (`sep`)', js: 'one space (`console.log(a, b)`)', go: '`Println`: a space; `Print`: a space only between non-strings', rust: 'what you write' } },
        { aspect: 'Flush now', cells: { c: '`fflush(stdout)`', cpp: '`std::cout << std::flush` (or `std::endl`)', java: '`System.out.flush()`', python: '`print(…, flush=True)`', js: 'not needed for `console.log`', go: 'unbuffered unless you wrap it', rust: '`io::stdout().flush()`' } },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: "fmt.Print's spaces",
          md: '`fmt.Print(1, 2)` prints `1 2`, but `fmt.Print("a", "b")` prints `ab`: Print adds a space only between two operands when neither is a string. `fmt.Println` always adds spaces. When in doubt, use `Printf` and say exactly what you want.',
        },
      ],
    },
    { t: 'check', ids: ['pio-pr-sep', 'pio-pr-width', 'pio-pr-prompt', 'pio-pr-python'] },
  ],
}

export const fast: Page = {
  id: 'fast',
  title: 'Fast input and output',
  summary: 'Why simple reading and printing can be the slowest part of a judged program, and the standard fast templates.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Judges often give a million numbers or more. With an O(n) algorithm, the **reading and printing** can then take most of the time, and a correct solution fails with "time limit exceeded". Two things cost time:

1. **Each read or write call does work**: C++'s \`cin\` keeps itself in step with C's \`stdio\`, Java's \`Scanner\` checks each token against patterns, Python's \`input()\` is a full function call per line.
2. **Each flush is a system call**, which is far slower than copying into memory. Output is collected in a **buffer** and handed over in large pieces; anything that flushes every line throws that away.`,
    },
    { t: 'viz', algo: 'pl-io-buffer', caption: 'Writes fill the buffer; the system receives a whole buffer at once. Flushing every line multiplies the flushes.' },
    {
      t: 'md',
      md: `## What it costs

Measured on our build machine, reading or writing **a million numbers** (each time is the whole program; the faster version prints the same answer):

| Language | Simple way | Seconds | Fast way | Seconds |
|---|---|---|---|---|
| C++ read | \`cin >> x\` | 0.24–0.34 | the same, after \`sync_with_stdio(false)\` and \`cin.tie(nullptr)\` | 0.05–0.07 |
| C++ write | \`cout << i << endl\` | 0.29–0.35 | \`cout << i << '\\n'\` | 0.03–0.06 |
| Java read | \`Scanner.nextLong()\` | 0.52–0.58 | \`BufferedReader\` + \`StringTokenizer\` | 0.17–0.22 |
| Python read | \`int(input())\` per line | 0.50 | \`sys.stdin.readline\`, or read everything at once | 0.14–0.17 |

A few tenths of a second sounds small, but limits are often 1 to 2 seconds, and inputs can be bigger than this.`,
    },
    {
      t: 'lab',
      title: 'Prefix sums with fast input and output',
      stdin: '6\n4 8 15 16 23 42\n',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;   // scanf and printf are already buffered and quick
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        if (scanf("%lld", &x) != 1) return 1;
        sum += x;
        printf("%lld\n", sum);
    }
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);   // stop keeping cin and cout in step with C's stdio
    std::cin.tie(nullptr);              // do not flush cout before every read
    int n;
    std::cin >> n;
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        std::cin >> x;
        sum += x;
        std::cout << sum << '\n';       // '\n', not std::endl: no flush per line
    }
}
`,
        java: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.util.StringTokenizer;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(System.out);   // buffered: flushed once at the end
        int n = Integer.parseInt(in.readLine().trim());
        StringTokenizer st = new StringTokenizer(in.readLine());
        long sum = 0;
        for (int i = 0; i < n; i++) {
            sum += Long.parseLong(st.nextToken());
            out.println(sum);
        }
        out.flush();   // without this, nothing is printed
    }
}
`,
        python: prog`
import sys

data = sys.stdin.buffer.read().split()   # every token at once, as bytes
n = int(data[0])
out = []
total = 0
for t in data[1:1 + n]:
    total += int(t)
    out.append(str(total))
sys.stdout.write("\n".join(out) + "\n")  # one write for everything
`,
        js: prog`
const data = require("fs").readFileSync(0, "utf8").split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const out = [];
let sum = 0;
for (let i = 1; i <= n; i++) {
  sum += data[i];
  out.push(sum);
}
console.log(out.join("\n"));   // one console.log, not n of them
`,
        go: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	in := bufio.NewReader(os.Stdin)
	out := bufio.NewWriter(os.Stdout) // os.Stdout alone is not buffered
	defer out.Flush()                 // flush once, when main ends
	var n int
	fmt.Fscan(in, &n)
	sum := 0
	for i := 0; i < n; i++ {
		var x int
		fmt.Fscan(in, &x)
		sum += x
		fmt.Fprintln(out, sum)
	}
}
`,
        rust: prog`
use std::io::{self, BufWriter, Read, Write};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).expect("could not read stdin");
    let mut tokens = text.split_whitespace().map(|t| t.parse::<i64>().expect("not a number"));
    let n = tokens.next().unwrap() as usize;
    let mut out = BufWriter::new(io::stdout().lock()); // println! locks stdout on every call
    let mut sum = 0;
    for x in tokens.take(n) {
        sum += x;
        writeln!(out, "{sum}").unwrap();
    }
}
`,
      },
      out: {
        c: '4\n12\n27\n43\n66\n108\n',
        cpp: '4\n12\n27\n43\n66\n108\n',
        java: '4\n12\n27\n43\n66\n108\n',
        python: '4\n12\n27\n43\n66\n108\n',
        js: '4\n12\n27\n43\n66\n108\n',
        go: '4\n12\n27\n43\n66\n108\n',
        rust: '4\n12\n27\n43\n66\n108\n',
      },
      note: 'These are the usual templates for judged problems. Keep one per language and start every solution from it.',
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Do not mix after turning sync off',
          md: 'After `std::ios::sync_with_stdio(false)`, `cin`/`cout` and `scanf`/`printf` keep separate buffers, so mixing them in one program prints things out of order. Pick one family.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['java', 'go', 'rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A buffer you never flush',
          md: "Output in a buffered writer reaches stdout only when it is flushed. Forget `out.flush()` in Java or `out.Flush()` in Go and the program prints nothing (Rust's `BufWriter` flushes itself when it is dropped, but swallows any error then).",
        },
      ],
    },
    { t: 'check', ids: ['pio-fast-endl', 'pio-fast-sync', 'pio-fast-java', 'pio-fast-flush'] },
  ],
}
