import type { Page } from '@/learn/types'
import { BT, prog } from '../prog'

/*
 * Characters and strings — pages 4 and 5: joining and formatting, and
 * changing and comparing strings.
 */

export const joining: Page = {
  id: 'joining',
  title: 'Joining and formatting',
  summary: 'Putting text and numbers together, and formatting them with widths and decimals in each language.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Programs constantly build text out of pieces: a name, a score, a percentage. There are two ways:

1. **Joining** (concatenation): glue strings end to end, usually with \`+\`. A number must become text first, and languages differ on whether they do that for you.
2. **Formatting**: write a template with holes, and the language fills them in. This is clearer once there are more than two pieces, and it controls widths and decimal places.

Formatting has a small shared language that came from C's \`printf\`: \`%d\` a whole number, \`%f\` a decimal (\`%.1f\` one place), \`%s\` a string, and a width such as \`%5d\` (right-aligned in 5 places) or \`%-10s\` (left-aligned in 10). Java and Go use the same letters; Python, Rust and C++20 use \`{}\` holes with \`:\` and the same ideas inside.`,
    },
    {
      t: 'lab',
      title: 'A report line',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    const char *name = "Asha";
    int score = 37, total = 40;
    char line[64];
    snprintf(line, sizeof line, "%s scored %d/%d", name, score, total);   // C cannot + strings: format into a buffer
    puts(line);
    printf("Percent: %.1f%%\n", 100.0 * score / total);                 // %% prints one %
    printf("[%-8s][%5d]\n", name, score);
    return 0;
}
`,
        cpp: prog`
#include <format>
#include <iostream>
#include <string>

int main() {
    std::string name = "Asha";
    int score = 37, total = 40;
    std::string line = name + " scored " + std::to_string(score) + "/" + std::to_string(total);
    std::cout << line << "\n";
    std::cout << std::format("Percent: {:.1f}%\n", 100.0 * score / total);
    std::cout << std::format("[{:<8}][{:>5}]\n", name, score);
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        String name = "Asha";
        int score = 37, total = 40;
        String line = name + " scored " + score + "/" + total;   // + turns the numbers into text
        System.out.println(line);
        System.out.println(String.format("Percent: %.1f%%", 100.0 * score / total));
        System.out.println(String.format("[%-8s][%5d]", name, score));
    }
}
`,
        python: prog`
name = "Asha"
score, total = 37, 40
line = name + " scored " + str(score) + "/" + str(total)   # + needs str() for numbers
print(line)
print(f"Percent: {100 * score / total:.1f}%")
print(f"[{name:<8}][{score:>5}]")
`,
        js: prog`
const name = "Asha";
const score = 37, total = 40;
const line = name + " scored " + score + "/" + total;   // + turns the numbers into text
console.log(line);
console.log(${BT}Percent: ${'$'}{(100 * score / total).toFixed(1)}%${BT});
console.log("[" + name.padEnd(8) + "][" + String(score).padStart(5) + "]");
`,
        go: prog`
package main

import (
	"fmt"
	"strconv"
)

func main() {
	name := "Asha"
	score, total := 37, 40
	line := name + " scored " + strconv.Itoa(score) + "/" + strconv.Itoa(total) // + only joins strings
	fmt.Println(line)
	fmt.Printf("Percent: %.1f%%\n", 100*float64(score)/float64(total))
	fmt.Printf("[%-8s][%5d]\n", name, score)
}
`,
        rust: prog`
fn main() {
    let name = "Asha";
    let (score, total) = (37, 40);
    let line = name.to_string() + " scored " + &score.to_string() + "/" + &total.to_string();
    println!("{line}");
    println!("Percent: {:.1}%", 100.0 * score as f64 / total as f64);
    println!("[{name:<8}][{score:>5}]");
}
`,
      },
      out: {
        c: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
        cpp: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
        java: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
        python: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
        js: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
        go: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
        rust: 'Asha scored 37/40\nPercent: 92.5%\n[Asha    ][   37]\n',
      },
      note: 'The three lines are the same in every language; only the way of writing them changes.',
    },
    {
      t: 'compare',
      title: 'Joining and formatting',
      rows: [
        { aspect: 'Join two strings', cells: { c: '`strcat` / `snprintf` into a buffer you own', cpp: '`a + b`', java: '`a + b`', python: '`a + b`', js: '`a + b`', go: '`a + b`', rust: '`a + &b` (moves `a`), or `format!("{a}{b}")`' } },
        { aspect: 'Text + number', cells: { c: 'format it: `%d`', cpp: '`std::to_string(n)` first', java: 'automatic: `"n=" + n`', python: '`str(n)` first, or an f-string', js: 'automatic: `"n=" + n`', go: '`strconv.Itoa(n)` first', rust: '`n.to_string()`, or `format!`' } },
        { aspect: 'Format', cells: { c: '`printf`, `snprintf`', cpp: '`std::format` (C++20), `std::print` (C++23)', java: '`String.format`, `printf`', python: 'f-strings, `str.format`', js: 'template literals, `toFixed`, `padStart`', go: '`fmt.Sprintf`, `Printf`', rust: '`format!`, `println!`' } },
        { aspect: 'Join a list', cells: { c: 'a loop', cpp: 'a loop (or `std::views::join_with`, C++23)', java: '`String.join(", ", list)`', python: '`", ".join(items)`', js: '`items.join(", ")`', go: '`strings.Join(items, ", ")`', rust: '`items.join(", ")`' } },
      ],
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Buffers have a size',
          md: '`sprintf` and `strcat` write past the end of a buffer that is too small, which corrupts memory and is a classic security hole. Use `snprintf(buf, sizeof buf, …)`: it never writes more than the size you give, and it returns how long the full text would have been, so you can tell when it was cut.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['java', 'js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: '+ works left to right',
          md: '`"Total: " + 3 + 4` is `"Total: 34"`: the first `+` makes a string, and the second joins "4" to it. Put the sum in brackets, `"Total: " + (3 + 4)`, or use a format.',
        },
      ],
    },
    { t: 'check', ids: ['pt-join-format', 'pt-join-percent', 'pt-join-left', 'pt-join-number'] },
  ],
}

export const changing: Page = {
  id: 'changing',
  title: 'Changing and comparing strings',
  summary: 'Why most languages never change a string in place, what that costs in a loop, and how to compare two strings correctly.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `In Java, Python, JavaScript and Go a string is **immutable**: once made, its characters never change. "Changing" a string really means making a new one and pointing the variable at it. In C, C++ and Rust a string you own can be changed in place.

Immutability has good reasons: a string can be shared safely between parts of a program and between threads, used as a key in a map without its hash changing, and copied by copying a reference. The price shows up when you build a long string a piece at a time.`,
    },
    {
      t: 'lab',
      title: 'Turning "cat" into "bat"',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    char s[] = "cat";        // an array you own: its bytes can change
    s[0] = 'b';
    printf("%s\n", s);
    // const char *p = "cat"; p[0] = 'b';  would be undefined behaviour:
    // a string literal may live in read-only memory.
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "cat";   // std::string owns its characters
    s[0] = 'b';
    std::cout << s << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        String s = "cat";
        String t = "b" + s.substring(1);   // a new string; s is unchanged
        System.out.println(s + " " + t);
        StringBuilder sb = new StringBuilder(s);   // a builder can change
        sb.setCharAt(0, 'b');
        System.out.println(sb);
    }
}
`,
        python: prog`
s = "cat"
try:
    s[0] = "b"
except TypeError as e:
    print("error:", e)
t = "b" + s[1:]              # a new string; s is unchanged
print(s, t)
`,
        js: prog`
const s = "cat";
const t = "b" + s.slice(1);  // a new string; s is unchanged
console.log(s, t);
const u = s.replace("c", "b");
console.log(u);
`,
        go: prog`
package main

import "fmt"

func main() {
	s := "cat"
	// s[0] = 'b' does not compile: cannot assign to s[0] (neither addressable nor a map index expression)
	b := []byte(s) // a copy you can change
	b[0] = 'b'
	fmt.Println(s, string(b))
}
`,
        rust: prog`
fn main() {
    let mut s = String::from("cat"); // a String you own can change
    s.replace_range(0..1, "b");      // s[0] = 'b' does not compile: strings cannot be indexed
    println!("{s}");
}
`,
      },
      out: {
        c: 'bat\n',
        cpp: 'bat\n',
        java: 'cat bat\nbat\n',
        python: "error: 'str' object does not support item assignment\ncat bat\n",
        js: 'cat bat\nbat\n',
        go: 'cat bat\n',
        rust: 'bat\n',
      },
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A silent no',
          md: '`s[0] = "b"` on a string is not an error in ordinary JavaScript: it is simply ignored, and `s` stays "cat". In strict mode (modules, classes, or `"use strict"`) it throws `TypeError: Cannot assign to read only property \'0\' of string \'cat\'`.',
        },
      ],
    },
    {
      t: 'md',
      md: `## Building a string in a loop

With immutable strings, \`s = s + c\` cannot add to \`s\`: it makes a new string one longer and copies everything across. Do that n times and the copying adds up to 1 + 2 + … + n, about n²/2 characters.`,
    },
    { t: 'viz', algo: 'pl-text-concat', caption: 'Every + copies the whole old string. A builder adds each character once.' },
    {
      t: 'md',
      md: `The fix is a **builder** that grows in place, then one final string: \`StringBuilder\` in Java, a list joined with \`"".join(parts)\` in Python, an array joined with \`parts.join("")\` in JavaScript, \`strings.Builder\` in Go. In C++ and Rust, \`s += c\` already appends in place (\`std::string\` and \`String\` grow like a dynamic array). CPython and JavaScript engines sometimes avoid the copy behind the scenes, but that is not something to rely on.

## Comparing strings

Two strings are equal when they hold the same characters. Two languages make it easy to compare the wrong thing:

- **C**: a string is an array, and \`a == b\` compares the two *addresses*. Use \`strcmp(a, b)\`, which returns 0 when the text is equal, a negative number when a comes first and a positive one when b does.
- **Java**: \`a == b\` asks whether a and b are the *same object*. Two equal strings built separately are different objects. Always use \`a.equals(b)\`.

Ordering with \`<\` or \`compareTo\` compares character codes one by one, like a dictionary that puts every capital letter before every small letter: "Zebra" comes before "apple", because 'Z' is 90 and 'a' is 97.`,
    },
    {
      t: 'lab',
      title: 'Same text, same object?',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char a[] = "hello";
    char b[] = "hello";
    const char *p = a, *q = b;
    printf("same address: %d\n", p == q);              // two arrays, two addresses
    printf("same text: %d\n", strcmp(a, b) == 0);
    printf("Zebra before apple: %d\n", strcmp("Zebra", "apple") < 0);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    std::string a = "hello";
    std::string b = std::string("hel") + "lo";
    std::cout << std::boolalpha;
    std::cout << "same text: " << (a == b) << "\n";                 // std::string compares the text
    std::cout << "Zebra before apple: " << (std::string("Zebra") < "apple") << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = new StringBuilder("hel").append("lo").toString();   // built at run time
        System.out.println("same object: " + (a == b));
        System.out.println("same text: " + a.equals(b));
        System.out.println("Zebra before apple: " + ("Zebra".compareTo("apple") < 0));
    }
}
`,
        python: prog`
a = "hello"
b = "".join(["hel", "lo"])   # built at run time
print("same text:", a == b)
print("Zebra before apple:", "Zebra" < "apple")
`,
        js: prog`
const a = "hello";
const b = ["hel", "lo"].join("");   // built at run time
console.log("same text:", a === b);
console.log("Zebra before apple:", "Zebra" < "apple");
`,
        go: prog`
package main

import "fmt"

func main() {
	a := "hello"
	b := "hel"
	b += "lo" // built at run time
	fmt.Println("same text:", a == b)
	fmt.Println("Zebra before apple:", "Zebra" < "apple")
}
`,
        rust: prog`
fn main() {
    let a = String::from("hello");
    let b = String::from("hel") + "lo"; // built at run time
    println!("same text: {}", a == b);
    println!("Zebra before apple: {}", "Zebra" < "apple");
}
`,
      },
      out: {
        c: 'same address: 0\nsame text: 1\nZebra before apple: 1\n',
        cpp: 'same text: true\nZebra before apple: true\n',
        java: 'same object: false\nsame text: true\nZebra before apple: true\n',
        python: 'same text: True\nZebra before apple: True\n',
        js: 'same text: true\nZebra before apple: true\n',
        go: 'same text: true\nZebra before apple: true\n',
        rust: 'same text: true\nZebra before apple: true\n',
      },
    },
    {
      t: 'compare',
      title: 'Changing and comparing',
      rows: [
        { aspect: 'Can a string change?', cells: { c: 'a `char` array you own: yes; a literal: no', cpp: '`std::string`: yes', java: 'no; use `StringBuilder`', python: 'no; build a list and `join`', js: 'no; build an array and `join`', go: 'no; use `[]byte` or `strings.Builder`', rust: '`String` declared `mut`: yes; `&str`: no' } },
        { aspect: 'Equal text', cells: { c: '`strcmp(a, b) == 0`', cpp: '`a == b`', java: '`a.equals(b)`', python: '`a == b`', js: '`a === b`', go: '`a == b`', rust: '`a == b`' } },
        { aspect: 'Order', cells: { c: '`strcmp(a, b) < 0`', cpp: '`a < b`', java: '`a.compareTo(b) < 0`', python: '`a < b`', js: '`a < b`, or `localeCompare` for people\'s order', go: '`a < b`, or `strings.Compare`', rust: '`a < b`' } },
        { aspect: 'Ignoring case', cells: { c: '`strcasecmp` (POSIX)', cpp: 'lower-case both first', java: '`equalsIgnoreCase`', python: '`a.casefold() == b.casefold()`', js: '`a.toLowerCase() === b.toLowerCase()`', go: '`strings.EqualFold(a, b)`', rust: '`a.eq_ignore_ascii_case(b)` (ASCII only)' } },
      ],
    },
    { t: 'check', ids: ['pt-chg-immutable', 'pt-chg-loop', 'pt-chg-java', 'pt-chg-c', 'pt-chg-order'] },
  ],
}
