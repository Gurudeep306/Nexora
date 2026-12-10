import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Reading input and printing output — pages 1 to 3: the standard streams,
 * reading lines, and reading numbers.
 */

export const streams: Page = {
  id: 'streams',
  title: 'Standard input and output',
  summary: 'The three streams every program starts with, and how the shell connects them to files and to other programs.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A program that talks to people or to other programs needs a way in and a way out. Every program, in every language here, starts with three open **streams**:

- **stdin** (standard input): where input comes from. By default the keyboard.
- **stdout** (standard output): where results go. By default the screen.
- **stderr** (standard error): where error and progress messages go. Also the screen.

The program only reads and writes the streams; the **shell** decides what they are connected to. That is what lets an online judge feed your program a test file and compare what it prints.`,
    },
    { t: 'viz', algo: 'pl-io-streams', caption: 'The program reads stdin and writes stdout and stderr; the shell decides what each one is connected to.' },
    {
      t: 'lab',
      title: 'Read a name, say hello',
      stdin: 'Asha Rao\n',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char name[100];
    if (!fgets(name, sizeof name, stdin)) return 1;   // reads one line, newline included
    name[strcspn(name, "\n")] = '\0';                  // cut the newline off
    printf("Hello, %s!\n", name);
    fprintf(stderr, "note: greeted 1 person\n");      // to stderr: not part of the output
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    std::string name;
    std::getline(std::cin, name);   // reads one line; the newline is dropped
    std::cout << "Hello, " << name << "!\n";
    std::cerr << "note: greeted 1 person\n";
}
`,
        java: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        String name = in.nextLine();       // one line, without the newline
        System.out.println("Hello, " + name + "!");
        System.err.println("note: greeted 1 person");
    }
}
`,
        python: prog`
import sys

name = input()               # one line, without the newline
print(f"Hello, {name}!")
print("note: greeted 1 person", file=sys.stderr)
`,
        js: prog`
const fs = require("fs");
const input = fs.readFileSync(0, "utf8");   // 0 is stdin: read all of it
const name = input.split("\n")[0];
console.log(${'`'}Hello, ${'$'}{name}!${'`'});
console.error("note: greeted 1 person");    // console.error writes to stderr
`,
        go: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	reader := bufio.NewReader(os.Stdin)
	line, _ := reader.ReadString('\n') // one line, newline included
	name := strings.TrimRight(line, "\r\n")
	fmt.Printf("Hello, %s!\n", name)
	fmt.Fprintln(os.Stderr, "note: greeted 1 person")
}
`,
        rust: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).expect("could not read stdin"); // keeps the newline
    let name = line.trim_end();
    println!("Hello, {name}!");
    eprintln!("note: greeted 1 person");
}
`,
      },
      out: {
        c: 'Hello, Asha Rao!\n',
        cpp: 'Hello, Asha Rao!\n',
        java: 'Hello, Asha Rao!\n',
        python: 'Hello, Asha Rao!\n',
        js: 'Hello, Asha Rao!\n',
        go: 'Hello, Asha Rao!\n',
        rust: 'Hello, Asha Rao!\n',
      },
      note: 'The output shows only stdout. The note went to stderr, so a judge comparing output would never see it.',
    },
    {
      t: 'md',
      md: `## Connecting streams in the shell

| You type | stdin is | stdout goes to |
|---|---|---|
| \`./hello\` | the keyboard | the screen |
| \`./hello < name.txt\` | the file name.txt | the screen |
| \`./hello > out.txt\` | the keyboard | the file out.txt (replaced) |
| \`./hello >> out.txt\` | the keyboard | the end of out.txt |
| \`./make-names | ./hello\` | make-names's stdout | the screen |

\`2> errors.txt\` sends stderr to a file. Testing a solution against a sample is \`./sol < sample.txt\`, and comparing with the expected answer is \`./sol < sample.txt | diff - expected.txt\`.`,
    },
    {
      t: 'compare',
      title: 'The three streams',
      rows: [
        { aspect: 'stdin', cells: { c: '`stdin` (`scanf`, `fgets`)', cpp: '`std::cin`', java: '`System.in`', python: '`sys.stdin`, `input()`', js: '`fs.readFileSync(0)`, `process.stdin`', go: '`os.Stdin`', rust: '`std::io::stdin()`' } },
        { aspect: 'stdout', cells: { c: '`stdout` (`printf`, `puts`)', cpp: '`std::cout`', java: '`System.out`', python: '`sys.stdout`, `print()`', js: '`console.log`, `process.stdout`', go: '`os.Stdout` (`fmt.Print…`)', rust: '`println!`, `std::io::stdout()`' } },
        { aspect: 'stderr', cells: { c: '`fprintf(stderr, …)`', cpp: '`std::cerr`', java: '`System.err`', python: '`print(…, file=sys.stderr)`', js: '`console.error`', go: '`fmt.Fprintln(os.Stderr, …)`', rust: '`eprintln!`' } },
      ],
    },
    { t: 'check', ids: ['pio-st-three', 'pio-st-judge', 'pio-st-redirect', 'pio-st-pipe'] },
  ],
}

export const lines: Page = {
  id: 'lines',
  title: 'Reading lines',
  summary: 'Reading one line, reading every line until the input ends, and the newline characters that come along.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Text input is a series of **lines**, each ending in a newline character. Two questions come up every time:

1. **Is the newline part of what you got?** C's \`fgets\`, Go's \`ReadString('\\n')\` and Rust's \`read_line\` keep it; C++'s \`getline\`, Java's \`nextLine\`/\`readLine\` and Python's \`input()\` drop it. Keep one and you print an extra blank line, or compare "yes\\n" with "yes" and get false.
2. **How do you know the input has ended?** There is no special last line. The read reports **end of input** (EOF): \`fgets\` returns \`NULL\`, \`getline\` makes the stream false, \`readLine\` returns \`null\`, a Python \`for\` loop over \`sys.stdin\` stops. At the keyboard, Ctrl+D (Ctrl+Z then Enter on Windows) ends the input.`,
    },
    {
      t: 'lab',
      title: 'Number every line until the input ends',
      stdin: 'apple\nbanana split\n\ncherry\n',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char line[256];
    int n = 0;
    while (fgets(line, sizeof line, stdin)) {   // NULL at end of input
        line[strcspn(line, "\r\n")] = '\0';
        n++;
        printf("%d: [%s] %zu\n", n, line, strlen(line));
    }
    printf("lines: %d\n", n);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    std::string line;
    int n = 0;
    while (std::getline(std::cin, line)) {   // false at end of input
        n++;
        std::cout << n << ": [" << line << "] " << line.size() << "\n";
    }
    std::cout << "lines: " << n << "\n";
}
`,
        java: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String line;
        int n = 0;
        while ((line = in.readLine()) != null) {   // null at end of input
            n++;
            System.out.println(n + ": [" + line + "] " + line.length());
        }
        System.out.println("lines: " + n);
    }
}
`,
        python: prog`
import sys

n = 0
for line in sys.stdin:            # the loop stops at end of input
    line = line.rstrip("\n")      # each line keeps its newline: remove it
    n += 1
    print(f"{n}: [{line}] {len(line)}")
print("lines:", n)
`,
        js: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").split("\n");
if (lines.at(-1) === "") lines.pop();   // the text ends with a newline: drop the empty piece after it
lines.forEach((line, i) => console.log(${'`'}${'$'}{i + 1}: [${'$'}{line}] ${'$'}{line.length}${'`'}));
console.log("lines:", lines.length);
`,
        go: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	sc := bufio.NewScanner(os.Stdin) // splits the input into lines, newlines removed
	n := 0
	for sc.Scan() { // false at end of input
		line := sc.Text()
		n++
		fmt.Printf("%d: [%s] %d\n", n, line, len(line))
	}
	fmt.Println("lines:", n)
}
`,
        rust: prog`
use std::io::{self, BufRead};

fn main() {
    let mut n = 0;
    for line in io::stdin().lock().lines() { // ends at end of input; newlines removed
        let line = line.expect("could not read a line");
        n += 1;
        println!("{n}: [{line}] {}", line.len());
    }
    println!("lines: {n}");
}
`,
      },
      out: {
        c: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
        cpp: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
        java: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
        python: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
        js: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
        go: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
        rust: '1: [apple] 5\n2: [banana split] 12\n3: [] 0\n4: [cherry] 6\nlines: 4\n',
      },
      note: 'The empty third line is a real line of length 0, not the end of input. Only the read failing means the input is over.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Files from Windows end lines with \\r\\n',
      md: 'A text file saved on Windows ends each line with two characters, a carriage return and a newline (`\\r\\n`). Read on Linux, where judges run, each line then ends with an invisible `\\r`: "yes\\r" is not "yes", and lengths are one too long. Strip `\\r` as well (`strcspn(line, "\\r\\n")`, `line.rstrip("\\r\\n")`, `strings.TrimRight(line, "\\r\\n")`, `trim_end()`).',
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'callout',
          kind: 'warn',
          title: 'Never use gets',
          md: '`gets(buf)` reads a line with no limit on its length, so a long line writes past the end of `buf`. It was so dangerous that C11 removed it from the language. Use `fgets(buf, sizeof buf, stdin)`, which stops at the size you give.',
        },
      ],
    },
    {
      t: 'compare',
      title: 'Reading lines',
      rows: [
        { aspect: 'One line', cells: { c: '`fgets(buf, size, stdin)`', cpp: '`std::getline(std::cin, s)`', java: '`reader.readLine()`, `scanner.nextLine()`', python: '`input()`', js: '`readFileSync(0, "utf8").split("\\n")`', go: '`scanner.Text()`, `reader.ReadString(\'\\n\')`', rust: '`stdin().read_line(&mut s)`' } },
        { aspect: 'Newline kept?', cells: { c: 'yes', cpp: 'no', java: 'no', python: 'no (`sys.stdin` lines: yes)', js: 'no (split removes it)', go: 'Scanner: no; ReadString: yes', rust: '`read_line`: yes; `lines()`: no' } },
        { aspect: 'End of input', cells: { c: 'returns `NULL`', cpp: 'the stream turns false', java: '`readLine` returns `null`', python: '`input()` raises `EOFError`; a `for` loop just stops', js: 'the last piece of the split', go: '`Scan()` returns false', rust: '`read_line` returns `Ok(0)`' } },
      ],
    },
    { t: 'check', ids: ['pio-ln-newline', 'pio-ln-eof', 'pio-ln-empty', 'pio-ln-crlf'] },
  ],
}

export const numbers: Page = {
  id: 'numbers',
  title: 'Reading numbers',
  summary: 'Reading numbers separated by spaces and newlines, and the leftover newline that breaks the next line read.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Most problems give numbers: a count n on the first line, then n numbers. Whether they are on one line or spread over several usually does not matter, so the safe way is to read **tokens**: pieces of text separated by any whitespace (spaces, tabs, newlines), each converted to a number.

C's \`scanf("%d")\`, C++'s \`cin >>\`, Java's \`Scanner.nextInt()\` and Go's \`fmt.Fscan\` all read tokens. Python and JavaScript usually read the whole input and split it on whitespace. Rust reads it all and uses \`split_whitespace\`.`,
    },
    {
      t: 'lab',
      title: 'n, then n numbers over several lines',
      stdin: '5\n3 9 -2\n7 4\n',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;     // scanf returns how many values it read
    long long sum = 0;
    int largest = 0;
    for (int i = 0; i < n; i++) {
        int x;
        if (scanf("%d", &x) != 1) return 1; // %d skips spaces and newlines first
        sum += x;
        if (i == 0 || x > largest) largest = x;
    }
    printf("sum = %lld\nlargest = %d\n", sum, largest);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    long long sum = 0;
    int largest = 0;
    for (int i = 0; i < n; i++) {
        int x;
        std::cin >> x;                       // >> skips spaces and newlines first
        sum += x;
        if (i == 0 || x > largest) largest = x;
    }
    std::cout << "sum = " << sum << "\nlargest = " << largest << "\n";
}
`,
        java: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        int n = in.nextInt();
        long sum = 0;
        int largest = 0;
        for (int i = 0; i < n; i++) {
            int x = in.nextInt();            // skips spaces and newlines first
            sum += x;
            if (i == 0 || x > largest) largest = x;
        }
        System.out.println("sum = " + sum + "\nlargest = " + largest);
    }
}
`,
        python: prog`
import sys

data = sys.stdin.read().split()       # every token, whatever the lines
n = int(data[0])
nums = [int(t) for t in data[1:1 + n]]
print("sum =", sum(nums))
print("largest =", max(nums))
`,
        js: prog`
const fs = require("fs");
const data = fs.readFileSync(0, "utf8").split(/\s+/).filter(Boolean).map(Number);
const n = data[0];
const nums = data.slice(1, 1 + n);
console.log("sum =", nums.reduce((a, b) => a + b, 0));
console.log("largest =", Math.max(...nums));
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
	var n int
	fmt.Fscan(in, &n) // Fscan skips spaces and newlines
	sum, largest := 0, 0
	for i := 0; i < n; i++ {
		var x int
		fmt.Fscan(in, &x)
		sum += x
		if i == 0 || x > largest {
			largest = x
		}
	}
	fmt.Println("sum =", sum)
	fmt.Println("largest =", largest)
}
`,
        rust: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).expect("could not read stdin");
    let mut tokens = text.split_whitespace().map(|t| t.parse::<i64>().expect("not a number"));
    let n = tokens.next().unwrap() as usize;
    let nums: Vec<i64> = tokens.take(n).collect();
    println!("sum = {}", nums.iter().sum::<i64>());
    println!("largest = {}", nums.iter().max().unwrap());
}
`,
      },
      out: {
        c: 'sum = 21\nlargest = 9\n',
        cpp: 'sum = 21\nlargest = 9\n',
        java: 'sum = 21\nlargest = 9\n',
        python: 'sum = 21\nlargest = 9\n',
        js: 'sum = 21\nlargest = 9\n',
        go: 'sum = 21\nlargest = 9\n',
        rust: 'sum = 21\nlargest = 9\n',
      },
      note: 'The five numbers are split 3 + 2 across two lines; token reading does not care.',
    },
    {
      t: 'md',
      md: `## Mixing numbers and lines

Trouble starts when a number is followed by a line of text, for example an age and then a full name. Reading the number stops just before the newline at the end of its line, and that newline is still waiting.`,
    },
    { t: 'viz', algo: 'pl-io-leftover', caption: 'The number read leaves its newline behind, so the next line read returns an empty string.' },
    {
      t: 'compare',
      title: 'Reading numbers',
      rows: [
        { aspect: 'One integer', cells: { c: '`scanf("%d", &x)`', cpp: '`std::cin >> x`', java: '`scanner.nextInt()`', python: '`int(input())` (a whole line)', js: '`Number(token)`', go: '`fmt.Fscan(r, &x)`', rust: '`token.parse::<i64>()`' } },
        { aspect: 'Not a number', cells: { c: '`scanf` returns 0; `x` unchanged', cpp: 'the stream fails; later reads do nothing', java: '`InputMismatchException`', python: '`ValueError`', js: '`NaN`', go: '`Fscan` returns an error', rust: '`Err`; `expect` stops the program' } },
        { aspect: 'Then a line', cells: { c: '`scanf(" %99[^\\n]", s)`: the space skips the newline', cpp: '`std::cin >> std::ws` before `getline`', java: 'an extra `nextLine()` first', python: 'no trap: `input()` reads lines', js: 'no trap: split the lines yourself', go: 'use one reader for both', rust: 'no trap: split the text yourself' } },
      ],
    },
    { t: 'check', ids: ['pio-num-tokens', 'pio-num-scanf', 'pio-num-leftover', 'pio-num-python'] },
  ],
}
