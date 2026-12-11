import type { Page } from '@/learn/types'
import { prog, BT } from '../prog'

/*
 * Working with strings — pages 4 and 5: building strings efficiently, and
 * cleaning text up and turning it into numbers.
 */

export const build: Page = {
  id: 'build',
  title: 'Building strings',
  summary: 'Making a long string out of many pieces without copying it again and again: StringBuilder, strings.Builder, a growable String, or a list joined at the end. Reversing a string.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `The Text topic showed the trap: when strings cannot change (Java, Python, JavaScript, Go), \`s = s + piece\` in a loop builds a **new** string every time and copies everything so far into it. For n pieces that is about n²/2 characters copied.

The fix is always the same idea: keep the pieces in something that **can grow**, and make the final string once.

- **Java**: \`StringBuilder\`, with \`append\` and finally \`toString()\`.
- **Go**: \`strings.Builder\`, with \`WriteString\` and finally \`String()\`.
- **Python**: collect the pieces in a list, then \`"".join(parts)\` (or \`", ".join(parts)\` with a separator).
- **JavaScript**: push the pieces into an array and \`join\`. Engines such as V8 also make \`+=\` in a loop cheap by joining pieces lazily, but \`join\` says what you mean.
- **C++ and Rust** need nothing extra: \`std::string\` and \`String\` are **growable buffers** you can change. \`s += piece\` (C++) and \`s.push_str(piece)\` (Rust) add to the end in place, growing the capacity by doubling, just like a vector. \`reserve\` makes room in advance.
- **C**: a \`char\` array you write into with \`snprintf\`, keeping track of the length yourself so you never write past the end.

Because C++ and Rust strings are mutable, you can also change one in place: \`std::reverse(s.begin(), s.end())\`. Elsewhere, reversing builds a new string.`,
    },
    {
      t: 'lab',
      title: 'A list of squares, and a word backwards',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char out[64];
    int len = 0;
    out[0] = '\0';
    for (int i = 1; i <= 5; i++) {
        // write at the current end; snprintf never writes past the buffer
        len += snprintf(out + len, sizeof out - (size_t)len, "%s%d", i > 1 ? ", " : "", i * i);
    }
    printf("squares: %s\n", out);

    char w[] = "stressed";            // an array, so it can be changed
    size_t n = strlen(w);
    for (size_t i = 0; i < n / 2; i++) {
        char t = w[i];                // swap the two ends, moving inwards
        w[i] = w[n - 1 - i];
        w[n - 1 - i] = t;
    }
    printf("reversed: %s\n", w);
    return 0;
}
`,
        cpp: prog`
#include <algorithm>
#include <iostream>
#include <string>

int main() {
    std::string out;                       // a growable buffer
    for (int i = 1; i <= 5; i++) {
        if (i > 1) out += ", ";            // adds in place
        out += std::to_string(i * i);
    }
    std::cout << "squares: " << out << "\n";

    std::string w = "stressed";
    std::reverse(w.begin(), w.end());      // strings can change in C++
    std::cout << "reversed: " << w << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();  // grows; the String is made once
        for (int i = 1; i <= 5; i++) {
            if (i > 1) sb.append(", ");
            sb.append(i * i);
        }
        System.out.println("squares: " + sb.toString());

        String w = new StringBuilder("stressed").reverse().toString();
        System.out.println("reversed: " + w);
    }
}
`,
        python: prog`
parts = []                              # collect the pieces
for i in range(1, 6):
    parts.append(str(i * i))
print("squares:", ", ".join(parts))     # one string, made once

print("reversed:", "stressed"[::-1])    # a slice with step -1
`,
        js: prog`
const parts = [];                        // collect the pieces
for (let i = 1; i <= 5; i++) {
  parts.push(String(i * i));
}
console.log("squares:", parts.join(", "));

const w = [..."stressed"].reverse().join("");
console.log("reversed:", w);
`,
        go: prog`
package main

import (
	"fmt"
	"strconv"
	"strings"
)

func main() {
	var b strings.Builder // grows; the string is made once
	for i := 1; i <= 5; i++ {
		if i > 1 {
			b.WriteString(", ")
		}
		b.WriteString(strconv.Itoa(i * i))
	}
	fmt.Println("squares:", b.String())

	r := []rune("stressed") // a string cannot change, a []rune can
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	fmt.Println("reversed:", string(r))
}
`,
        rust: prog`
fn main() {
    let mut out = String::new(); // a growable buffer
    for i in 1..=5 {
        if i > 1 {
            out.push_str(", "); // adds in place
        }
        out.push_str(&(i * i).to_string());
    }
    println!("squares: {out}");

    let w: String = "stressed".chars().rev().collect();
    println!("reversed: {w}");
}
`,
      },
      out: {
        c: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
        cpp: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
        java: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
        python: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
        js: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
        go: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
        rust: 'squares: 1, 4, 9, 16, 25\nreversed: desserts\n',
      },
      note: 'The separator goes before every piece except the first, so there is no stray ", " at the end. join does exactly that for you.',
    },
    {
      t: 'compare',
      title: 'Building a string',
      rows: [
        { aspect: 'Can a string change?', cells: { c: 'yes, if it is a `char` array', cpp: 'yes (`std::string`)', java: 'no', python: 'no', js: 'no', go: 'no', rust: 'yes (`String`, with `mut`)' } },
        { aspect: 'Add a piece', cells: { c: '`snprintf(buf + len, …)`', cpp: '`s += piece`', java: '`sb.append(piece)`', python: '`parts.append(piece)`', js: '`parts.push(piece)`', go: '`b.WriteString(piece)`', rust: '`s.push_str(piece)`' } },
        { aspect: 'Make room first', cells: { c: 'size the array', cpp: '`s.reserve(n)`', java: '`new StringBuilder(n)`', python: 'n/a', js: 'n/a', go: '`b.Grow(n)`', rust: '`String::with_capacity(n)`' } },
        { aspect: 'Reverse', cells: { c: 'swap from both ends', cpp: '`std::reverse(s.begin(), s.end())`', java: '`new StringBuilder(s).reverse()`', python: '`s[::-1]`', js: '`[...s].reverse().join("")`', go: 'swap in a `[]rune`', rust: '`s.chars().rev().collect()`' } },
      ],
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'strcat in a loop is slow too',
          md: '`strcat(buf, piece)` first walks the whole of `buf` to find its end, every time. In a loop that is the same n² cost as `s = s + piece`. Keep the length in a variable and write at `buf + len`, as the lab does.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Reversing "characters"',
      md: 'Reversing by bytes breaks multi-byte UTF-8 characters, which is why Go reverses a `[]rune` and Rust reverses `chars()`. Even that splits a letter made of several code points, such as "नि" (न plus the vowel sign ि) or an emoji with a skin tone. For text like that, reverse whole graphemes with a library.',
    },
    { t: 'check', ids: ['st-bld-why', 'st-bld-mut', 'st-bld-rev', 'st-bld-order'] },
  ],
}

export const parse: Page = {
  id: 'parse',
  title: 'Cleaning up and parsing',
  summary: 'Trimming spaces, changing case and replacing text, then turning a string into a number safely: what each language does with "12x", "abc" and " 42 ".',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Text that comes from a person or a file is rarely clean. Three tools fix most of it:

- **trim** removes spaces, tabs and newlines at both ends: \`strip()\` in Python and Java 11+, \`trim()\` in JavaScript, Java and Rust, \`strings.TrimSpace\` in Go. C and C++ have none built in; you write a small loop.
- **Case**: \`upper()\`/\`lower()\`, \`toUpperCase()\`, \`strings.ToUpper\`, \`to_uppercase()\`. Compare without case by lowering both sides (\`equalsIgnoreCase\` and \`strings.EqualFold\` do it for you).
- **replace** swaps every match for something else and returns a **new** string in the languages where strings cannot change. JavaScript's \`replace\` with a plain string changes only the **first** match; \`replaceAll\` changes all of them.

Then **parsing**: turning \`"42"\` into the number 42. The question is what happens with text that is not a number. A careful parser must reject both \`"abc"\` and \`"12x"\`:

- **Throws**: Java's \`Integer.parseInt\` (\`NumberFormatException\`) and Python's \`int\` (\`ValueError\`).
- **Returns an error value**: Go's \`strconv.Atoi\` gives \`(0, err)\`, Rust's \`parse::<i32>()\` gives \`Err(…)\`.
- **Reads what it can**: C's \`strtol\`, C++'s \`std::stoi\` and JavaScript's \`parseInt\` happily read the 12 of \`"12x"\` and stop. You must check that **all** the text was used. JavaScript's \`Number("12x")\` gives \`NaN\`, but \`Number("")\` is 0.`,
    },
    {
      t: 'lab',
      title: 'Adding up the lines that are numbers',
      stdin: '  42 \n7\nabc\n-3\n12x\n',
      code: {
        c: prog`
#include <ctype.h>
#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Trim spaces at both ends, in place; returns the first kept character.
static char *trim(char *s) {
    while (isspace((unsigned char)*s)) s++;
    char *end = s + strlen(s);
    while (end > s && isspace((unsigned char)end[-1])) end--;
    *end = '\0';
    return s;
}

int main(void) {
    char line[100];
    long sum = 0;
    while (fgets(line, sizeof line, stdin)) {
        char *s = trim(line);              // also drops the newline
        char *end;
        errno = 0;
        long v = strtol(s, &end, 10);      // end: where reading stopped
        // a number only if something was read, all of it, and it fit
        if (end != s && *end == '\0' && errno == 0) {
            printf("ok: %ld\n", v);
            sum += v;
        } else {
            printf("bad: \"%s\"\n", s);
        }
    }
    printf("sum: %ld\n", sum);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <stdexcept>
#include <string>

std::string trim(const std::string &s) {
    auto a = s.find_first_not_of(" \t\r\n");
    if (a == std::string::npos) return "";
    auto b = s.find_last_not_of(" \t\r\n");
    return s.substr(a, b - a + 1);
}

int main() {
    std::string line;
    long sum = 0;
    while (std::getline(std::cin, line)) {
        std::string s = trim(line);
        try {
            std::size_t used = 0;
            int v = std::stoi(s, &used);         // "12x" reads 12 and sets used = 2
            if (used != s.size()) throw std::invalid_argument("extra characters");
            std::cout << "ok: " << v << "\n";
            sum += v;
        } catch (const std::exception &) {       // invalid_argument or out_of_range
            std::cout << "bad: \"" << s << "\"\n";
        }
    }
    std::cout << "sum: " << sum << "\n";
}
`,
        java: prog`
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        long sum = 0;
        String line;
        while ((line = in.readLine()) != null) {
            String s = line.strip();
            try {
                int v = Integer.parseInt(s);     // all of it is a number, or it throws
                System.out.println("ok: " + v);
                sum += v;
            } catch (NumberFormatException e) {
                System.out.println("bad: \"" + s + "\"");
            }
        }
        System.out.println("sum: " + sum);
    }
}
`,
        python: prog`
import sys

total = 0
for line in sys.stdin:
    s = line.strip()
    try:
        v = int(s)              # all of it is a number, or ValueError
    except ValueError:
        print(f'bad: "{s}"')
        continue
    print("ok:", v)
    total += v
print("sum:", total)
`,
        js: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").split("\n");
if (lines[lines.length - 1] === "") lines.pop(); // the input ends with a newline
let sum = 0;
for (const line of lines) {
  const s = line.trim();
  // parseInt("12x") is 12 and Number("") is 0, so test the whole text
  if (/^[+-]?\d+$/.test(s)) {
    const v = Number(s);
    console.log(${BT}ok: ${'$'}{v}${BT});
    sum += v;
  } else {
    console.log(${BT}bad: "${'$'}{s}"${BT});
  }
}
console.log(${BT}sum: ${'$'}{sum}${BT});
`,
        go: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"
)

func main() {
	sc := bufio.NewScanner(os.Stdin)
	sum := 0
	for sc.Scan() {
		s := strings.TrimSpace(sc.Text())
		v, err := strconv.Atoi(s) // all of it is a number, or err is set
		if err != nil {
			fmt.Printf("bad: %q\n", s)
			continue
		}
		fmt.Println("ok:", v)
		sum += v
	}
	fmt.Println("sum:", sum)
}
`,
        rust: prog`
use std::io::{self, BufRead};

fn main() {
    let mut sum = 0;
    for line in io::stdin().lock().lines() {
        let line = line.unwrap();
        let s = line.trim();
        match s.parse::<i32>() {
            // all of it is a number, or Err
            Ok(v) => {
                println!("ok: {v}");
                sum += v;
            }
            Err(_) => println!("bad: \"{s}\""),
        }
    }
    println!("sum: {sum}");
}
`,
      },
      out: {
        c: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
        cpp: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
        java: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
        python: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
        js: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
        go: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
        rust: 'ok: 42\nok: 7\nbad: "abc"\nok: -3\nbad: "12x"\nsum: 46\n',
      },
      note: 'The input is "  42 ", "7", "abc", "-3" and "12x", one per line. Trimming first lets "  42 " through; checking that the whole text was used stops "12x" from counting as 12.',
    },
    {
      t: 'compare',
      title: 'Cleaning and parsing',
      rows: [
        { aspect: 'Trim both ends', cells: { c: 'write a loop with `isspace`', cpp: '`find_first_not_of` / `find_last_not_of`', java: '`s.strip()`', python: '`s.strip()`', js: '`s.trim()`', go: '`strings.TrimSpace(s)`', rust: '`s.trim()`' } },
        { aspect: 'Upper case', cells: { c: '`toupper` on each `char`', cpp: '`std::toupper` on each `char`', java: '`s.toUpperCase()`', python: '`s.upper()`', js: '`s.toUpperCase()`', go: '`strings.ToUpper(s)`', rust: '`s.to_uppercase()`' } },
        { aspect: 'Replace every match', cells: { c: 'write it yourself', cpp: 'a `find` and `replace` loop', java: '`s.replace(a, b)`', python: '`s.replace(a, b)`', js: '`s.replaceAll(a, b)`', go: '`strings.ReplaceAll(s, a, b)`', rust: '`s.replace(a, b)`' } },
        { aspect: 'Text to int', cells: { c: '`strtol(s, &end, 10)`, then check `end`', cpp: '`std::stoi(s, &used)`, then check `used`', java: '`Integer.parseInt(s)` (throws)', python: '`int(s)` (raises)', js: '`Number(s)` (`NaN`), or `parseInt` (stops early)', go: '`strconv.Atoi(s)` (returns err)', rust: '`s.parse::<i32>()` (returns `Result`)' } },
      ],
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'atoi cannot say "no"',
          md: '`atoi("abc")` is 0 and `atoi("12x")` is 12, and a number too big for an `int` is undefined behaviour. There is no way to tell a real 0 from a failure. Use `strtol` with its end pointer and `errno`, as the lab does.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'replace changes only the first match',
          md: '`"a-b-c".replace("-", "+")` is `"a+b-c"`. Use `replaceAll("-", "+")`, or a regex with the `g` flag: `replace(/-/g, "+")`.',
        },
      ],
    },
    { t: 'check', ids: ['st-prs-atoi', 'st-prs-js', 'st-prs-int', 'st-prs-match'] },
  ],
}
