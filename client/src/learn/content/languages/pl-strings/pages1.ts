import type { Page } from '@/learn/types'
import { prog, BT } from '../prog'

/*
 * Working with strings — pages 1 to 3: searching, slicing and splitting.
 */

export const search: Page = {
  id: 'search',
  title: 'Searching in a string',
  summary: 'Finding a piece of text: the first and last match, counting matches, and the very different ways each language says "not found".',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Every language can find one string inside another and tell you **where** it starts, as an index from 0. The real differences are in what comes back when the text is **not there**:

- **-1**: Java and JavaScript \`indexOf\`, Python \`find\`, Go \`strings.Index\`.
- **\`std::string::npos\`** in C++: the largest \`size_t\` value, a huge number, not -1.
- **\`None\`** in Rust: \`find\` returns an \`Option<usize>\`, so you must handle the missing case before you get an index.
- **\`NULL\`** in C: \`strstr\` returns a pointer to the match, or \`NULL\`. Subtract the start to get an index.
- **An error** from Python's \`index\` (\`ValueError\`), which is \`find\` that refuses to answer -1.

When you only need yes or no, ask yes or no: \`contains\`, \`includes\`, \`in\`, \`startsWith\` and \`endsWith\` read better and cannot be misread.`,
    },
    { t: 'viz', algo: 'pl-str-find', caption: 'find tries the pattern at each start in turn. Try a pattern that is not there.' },
    {
      t: 'lab',
      title: 'Where is "at"?',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "the cat sat on the mat";
    const char *p = "at";
    size_t m = strlen(p);

    const char *hit = strstr(s, p);              // a pointer to the match, or NULL
    printf("first \"at\": %d\n", hit ? (int)(hit - s) : -1);

    int last = -1, count = 0;
    for (const char *q = strstr(s, p); q != NULL; q = strstr(q + m, p)) {
        last = (int)(q - s);                     // keep the latest one
        count++;
    }
    printf("last \"at\": %d\n", last);
    printf("count of \"at\": %d\n", count);
    printf("\"dog\": %s\n", strstr(s, "dog") ? "found" : "not found");
    printf("starts with \"the\": %s\n", strncmp(s, "the", 3) == 0 ? "true" : "false");
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "the cat sat on the mat";
    std::string p = "at";
    std::cout << "first \"at\": " << s.find(p) << "\n";
    std::cout << "last \"at\": " << s.rfind(p) << "\n";
    int count = 0;
    for (auto at = s.find(p); at != std::string::npos; at = s.find(p, at + p.size())) {
        count++;                                 // search again after this match
    }
    std::cout << "count of \"at\": " << count << "\n";
    std::cout << "\"dog\": " << (s.find("dog") == std::string::npos ? "not found" : "found") << "\n";
    std::cout << "starts with \"the\": " << std::boolalpha << s.starts_with("the") << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        String s = "the cat sat on the mat";
        String p = "at";
        System.out.println("first \"at\": " + s.indexOf(p));
        System.out.println("last \"at\": " + s.lastIndexOf(p));
        int count = 0;
        for (int at = s.indexOf(p); at != -1; at = s.indexOf(p, at + p.length())) {
            count++;                             // search again after this match
        }
        System.out.println("count of \"at\": " + count);
        System.out.println("\"dog\": " + (s.contains("dog") ? "found" : "not found"));
        System.out.println("starts with \"the\": " + s.startsWith("the"));
    }
}
`,
        python: prog`
s = "the cat sat on the mat"
p = "at"
print(f'first "at": {s.find(p)}')         # -1 if it is not there
print(f'last "at": {s.rfind(p)}')
print(f'count of "at": {s.count(p)}')     # matches that do not overlap
print('"dog":', "found" if "dog" in s else "not found")
print('starts with "the":', str(s.startswith("the")).lower())
`,
        js: prog`
const s = "the cat sat on the mat";
const p = "at";
console.log(${BT}first "at": ${'$'}{s.indexOf(p)}${BT});
console.log(${BT}last "at": ${'$'}{s.lastIndexOf(p)}${BT});
let count = 0;
for (let at = s.indexOf(p); at !== -1; at = s.indexOf(p, at + p.length)) {
  count++;                                // search again after this match
}
console.log(${BT}count of "at": ${'$'}{count}${BT});
console.log(${BT}"dog": ${'$'}{s.includes("dog") ? "found" : "not found"}${BT});
console.log(${BT}starts with "the": ${'$'}{s.startsWith("the")}${BT});
`,
        go: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	s := "the cat sat on the mat"
	p := "at"
	fmt.Println("first \"at\":", strings.Index(s, p)) // -1 if it is not there
	fmt.Println("last \"at\":", strings.LastIndex(s, p))
	fmt.Println("count of \"at\":", strings.Count(s, p)) // matches that do not overlap
	dog := "not found"
	if strings.Contains(s, "dog") {
		dog = "found"
	}
	fmt.Println("\"dog\":", dog)
	fmt.Println("starts with \"the\":", strings.HasPrefix(s, "the"))
}
`,
        rust: prog`
fn main() {
    let s = "the cat sat on the mat";
    let p = "at";
    // find gives an Option<usize>: Some(index) or None
    match s.find(p) {
        Some(i) => println!("first \"at\": {i}"),
        None => println!("first \"at\": -1"),
    }
    println!("last \"at\": {}", s.rfind(p).map_or(-1, |i| i as i64));
    println!("count of \"at\": {}", s.matches(p).count());
    println!("\"dog\": {}", if s.contains("dog") { "found" } else { "not found" });
    println!("starts with \"the\": {}", s.starts_with("the"));
}
`,
      },
      out: {
        c: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
        cpp: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
        java: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
        python: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
        js: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
        go: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
        rust: 'first "at": 5\nlast "at": 20\ncount of "at": 3\n"dog": not found\nstarts with "the": true\n',
      },
      note: 'To count, search again starting just after the last match (index + length of the pattern). That counts matches that do not overlap, which is also what Python\'s count, Go\'s Count and Rust\'s matches do.',
    },
    {
      t: 'compare',
      title: 'Searching',
      rows: [
        { aspect: 'First match', cells: { c: '`strstr(s, p)` (a pointer)', cpp: '`s.find(p)`', java: '`s.indexOf(p)`', python: '`s.find(p)`', js: '`s.indexOf(p)`', go: '`strings.Index(s, p)`', rust: '`s.find(p)`' } },
        { aspect: 'Not found', cells: { c: '`NULL`', cpp: '`std::string::npos`', java: '-1', python: '-1 (`index` raises `ValueError`)', js: '-1', go: '-1', rust: '`None`' } },
        { aspect: 'Yes or no', cells: { c: '`strstr(s, p) != NULL`', cpp: '`s.contains(p)` (C++23)', java: '`s.contains(p)`', python: '`p in s`', js: '`s.includes(p)`', go: '`strings.Contains(s, p)`', rust: '`s.contains(p)`' } },
        { aspect: 'Starts with', cells: { c: '`strncmp(s, p, strlen(p)) == 0`', cpp: '`s.starts_with(p)` (C++20)', java: '`s.startsWith(p)`', python: '`s.startswith(p)`', js: '`s.startsWith(p)`', go: '`strings.HasPrefix(s, p)`', rust: '`s.starts_with(p)`' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'if (s.find(p)) is backwards',
          md: '`find` returns 0 when the match is at the very start, which counts as false, and `npos` (a huge number, true) when there is no match at all. Always compare: `s.find(p) != std::string::npos`, or use `contains` in C++23.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Indexes in Go and Rust are bytes',
      md: 'Go\'s `strings.Index` and Rust\'s `find` give a **byte** offset into the UTF-8 text, not a count of characters. For plain English text the two are the same. For "नमस्ते" they are not: each of its letters takes 3 bytes (see the Text topic).',
    },
    { t: 'check', ids: ['st-sea-first', 'st-sea-count', 'st-sea-minus', 'st-sea-npos'] },
  ],
}

export const slice: Page = {
  id: 'slice',
  title: 'Slicing',
  summary: 'Taking part of a string: start is included, end is not. Python\'s negative indexes, C++\'s substr(start, count), and why Go and Rust slices count bytes.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A **slice** (or substring) is a run of characters taken out of a string. Almost every language describes it with two indexes, **start and end, where start is included and end is not**: \`s[2:5]\` is the characters at 2, 3 and 4. Written as a range, that is **[start, end)**.

This "half-open" rule is chosen on purpose:

- The length is simply **end − start**.
- \`s[0:k]\` and \`s[k:]\` split a string in two with nothing lost and nothing repeated.
- \`end = length\` means "to the end", and \`s[k:k]\` is the empty string.

The exceptions to watch:

- **C++** \`substr(start, count)\` takes a **count**, not an end: \`s.substr(5, 2)\` is two characters from index 5.
- **Python** and JavaScript's \`slice()\` accept **negative** indexes, counted from the end: \`s[-3:]\` is the last three characters.
- **C** has no substring type. You either point into the middle (\`s + 5\`), print part of it (\`%.2s\`), or copy the characters into a new array yourself.
- **Go and Rust** slice by **byte** offsets. Rust stops your program with a panic if you cut through the middle of a multi-byte character.`,
    },
    { t: 'viz', algo: 'pl-str-slice', caption: 'Start is in, end is out. Try negative ends, or a start after the end.' },
    {
      t: 'lab',
      title: 'Taking a date and a file name apart',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *date = "2026-12-11";
    const char *file = "report.final.pdf";
    // %.4s prints at most 4 characters: a slice without copying
    printf("year: %.4s\n", date);
    printf("month: %.2s\n", date + 5);           // start 5 characters in
    printf("day: %s\n", date + 8);               // from 8 to the end
    const char *dot = strrchr(file, '.');        // the last '.'
    printf("name: %.*s\n", (int)(dot - file), file);
    printf("extension: %s\n", dot + 1);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

int main() {
    std::string date = "2026-12-11";
    std::string file = "report.final.pdf";
    std::cout << "year: " << date.substr(0, 4) << "\n";    // (start, COUNT)
    std::cout << "month: " << date.substr(5, 2) << "\n";
    std::cout << "day: " << date.substr(8) << "\n";        // to the end
    auto dot = file.rfind('.');                             // the last '.'
    std::cout << "name: " << file.substr(0, dot) << "\n";
    std::cout << "extension: " << file.substr(dot + 1) << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        String date = "2026-12-11";
        String file = "report.final.pdf";
        System.out.println("year: " + date.substring(0, 4));   // start in, end out
        System.out.println("month: " + date.substring(5, 7));
        System.out.println("day: " + date.substring(8));       // to the end
        int dot = file.lastIndexOf('.');
        System.out.println("name: " + file.substring(0, dot));
        System.out.println("extension: " + file.substring(dot + 1));
    }
}
`,
        python: prog`
date = "2026-12-11"
file = "report.final.pdf"
print("year:", date[0:4])               # start in, end out
print("month:", date[5:7])
print("day:", date[8:])                 # to the end
name, _, ext = file.rpartition(".")     # cut at the last "."
print("name:", name)
print("extension:", ext)
`,
        js: prog`
const date = "2026-12-11";
const file = "report.final.pdf";
console.log("year:", date.slice(0, 4));      // start in, end out
console.log("month:", date.slice(5, 7));
console.log("day:", date.slice(8));          // to the end
const dot = file.lastIndexOf(".");
console.log("name:", file.slice(0, dot));
console.log("extension:", file.slice(dot + 1));
`,
        go: prog`
package main

import (
	"fmt"
	"strings"
)

func main() {
	date := "2026-12-11"
	file := "report.final.pdf"
	fmt.Println("year:", date[0:4]) // start in, end out (bytes)
	fmt.Println("month:", date[5:7])
	fmt.Println("day:", date[8:]) // to the end
	dot := strings.LastIndex(file, ".")
	fmt.Println("name:", file[:dot])
	fmt.Println("extension:", file[dot+1:])
}
`,
        rust: prog`
fn main() {
    let date = "2026-12-11";
    let file = "report.final.pdf";
    println!("year: {}", &date[0..4]); // start in, end out (bytes)
    println!("month: {}", &date[5..7]);
    println!("day: {}", &date[8..]); // to the end
    let dot = file.rfind('.').unwrap(); // the last '.'
    println!("name: {}", &file[..dot]);
    println!("extension: {}", &file[dot + 1..]);
}
`,
      },
      out: {
        c: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
        cpp: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
        java: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
        python: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
        js: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
        go: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
        rust: 'year: 2026\nmonth: 12\nday: 11\nname: report.final\nextension: pdf\n',
      },
      note: 'Searching for the last dot (not the first) keeps "report.final" whole. Every program here assumes the dot is there; real code checks for -1, npos, NULL or None first.',
    },
    {
      t: 'compare',
      title: 'Slicing',
      rows: [
        { aspect: 'Characters 5 and 6', cells: { c: '`printf("%.2s", s + 5)`', cpp: '`s.substr(5, 2)`', java: '`s.substring(5, 7)`', python: '`s[5:7]`', js: '`s.slice(5, 7)`', go: '`s[5:7]`', rust: '`&s[5..7]`' } },
        { aspect: 'From 8 to the end', cells: { c: '`s + 8`', cpp: '`s.substr(8)`', java: '`s.substring(8)`', python: '`s[8:]`', js: '`s.slice(8)`', go: '`s[8:]`', rust: '`&s[8..]`' } },
        { aspect: 'The last 3', cells: { c: '`s + strlen(s) - 3`', cpp: '`s.substr(s.size() - 3)`', java: '`s.substring(s.length() - 3)`', python: '`s[-3:]`', js: '`s.slice(-3)`', go: '`s[len(s)-3:]`', rust: '`&s[s.len() - 3..]`' } },
        { aspect: 'A copy?', cells: { c: 'no, a pointer into s', cpp: 'a new string (`string_view` shares)', java: 'a new string', python: 'a new string', js: 'a new string', go: 'shares the bytes', rust: 'borrows (shares) the bytes' } },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Slicing through a character panics',
          md: '`&"नमस्ते"[0..1]` compiles, then panics: "byte index 1 is not a char boundary". Each Devanagari letter here is 3 bytes. To take characters rather than bytes, use `s.chars().take(2).collect::<String>()`, or find a boundary with `char_indices()`.',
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
          title: 'slice, substring and substr',
          md: '`slice(a, b)` is the one to use: negatives count from the end. `substring(a, b)` treats negatives as 0 and quietly swaps a and b if a > b. `substr(a, length)` takes a length and is deprecated.',
        },
      ],
    },
    { t: 'check', ids: ['st-slc-py', 'st-slc-cpp', 'st-slc-neg', 'st-slc-java'] },
  ],
}

export const split: Page = {
  id: 'split',
  title: 'Splitting and joining',
  summary: 'Cutting a line into fields at a delimiter, keeping empty fields, splitting on runs of spaces, and joining the pieces back together.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `**Splitting** cuts a string at every delimiter and gives back the pieces: \`"ravi,19,Pune"\` split at \`","\` is \`["ravi", "19", "Pune"]\`. It is how a line of a CSV file or a log becomes fields.

Two rules make splitting predictable:

1. **n delimiters give n + 1 fields.** Two commas in a row leave an **empty field** between them, and a comma at the very end leaves an empty last field. Keeping them keeps every field in its column.
2. **Splitting on whitespace is different.** Python's \`split()\` with no argument, Go's \`strings.Fields\`, Rust's \`split_whitespace\` and C++'s \`>>\` treat any run of spaces, tabs and newlines as one gap and ignore them at the ends. That suits words typed by a person, not columns.

Where the languages differ:

- **Java**'s \`split\` takes a **regular expression** (\`"."\` means any character: write \`"\\\\."\`) and drops empty fields at the end unless you pass \`-1\`.
- **C++** has no split for strings: loop with \`find\`, or read pieces with \`std::getline(stream, piece, ',')\`.
- **C**'s \`strtok\` changes the string it cuts and **skips empty fields**, so it is fine for words but wrong for columns.

**Joining** is the reverse: \`", ".join(parts)\` in Python, \`String.join\`, \`parts.join(", ")\` in JavaScript and Rust, \`strings.Join\` in Go.`,
    },
    { t: 'viz', algo: 'pl-str-split', caption: 'Each delimiter ends a field. Try two commas in a row, or one at the end.' },
    {
      t: 'lab',
      title: 'Fields and words',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *line = "ravi,19,,Pune";
    // strtok would skip the empty field, so walk the commas with strchr
    int fields = 1;
    for (const char *c = strchr(line, ','); c != NULL; c = strchr(c + 1, ',')) {
        fields++;                                 // one more field per comma
    }
    printf("fields: %d\n", fields);
    const char *start = line;
    for (int i = 0; ; i++) {
        const char *comma = strchr(start, ',');
        int len = comma ? (int)(comma - start) : (int)strlen(start);
        printf("%s[%.*s]", i ? " " : "", len, start);
        if (comma == NULL) break;
        start = comma + 1;
    }
    printf("\n");

    char text[] = "  a  b   c ";      // strtok writes into it, so an array
    char *word[8];
    int n = 0;
    for (char *w = strtok(text, " "); w != NULL && n < 8; w = strtok(NULL, " ")) {
        word[n++] = w;                // a run of spaces counts as one
    }
    printf("words: %d\n", n);
    for (int i = 0; i < n; i++) {
        printf("%s[%s]", i ? " " : "", word[i]);
    }
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

void show(const std::vector<std::string> &parts) {
    for (std::size_t i = 0; i < parts.size(); i++) {
        std::cout << (i ? " " : "") << "[" << parts[i] << "]";
    }
    std::cout << "\n";
}

int main() {
    std::string line = "ravi,19,,Pune";
    std::vector<std::string> fields;
    std::size_t from = 0;
    while (true) {
        std::size_t comma = line.find(',', from);
        fields.push_back(line.substr(from, comma - from)); // npos: to the end
        if (comma == std::string::npos) break;
        from = comma + 1;
    }
    std::cout << "fields: " << fields.size() << "\n";
    show(fields);

    std::istringstream in("  a  b   c ");
    std::vector<std::string> words;
    std::string w;
    while (in >> w) {                    // >> skips any run of spaces
        words.push_back(w);
    }
    std::cout << "words: " << words.size() << "\n";
    show(words);
}
`,
        java: prog`
public class Main {
    static String show(String[] parts) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) sb.append(' ');
            sb.append('[').append(parts[i]).append(']');
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        String[] fields = "ravi,19,,Pune".split(",", -1); // -1: keep every empty field
        System.out.println("fields: " + fields.length);
        System.out.println(show(fields));
        String[] words = "  a  b   c ".trim().split("\\s+");  // a regex: one or more spaces
        System.out.println("words: " + words.length);
        System.out.println(show(words));
    }
}
`,
        python: prog`
def show(parts):
    return " ".join(f"[{p}]" for p in parts)

fields = "ravi,19,,Pune".split(",")
print("fields:", len(fields))
print(show(fields))
words = "  a  b   c ".split()      # no argument: split on runs of whitespace
print("words:", len(words))
print(show(words))
`,
        js: prog`
const show = (parts) => parts.map((p) => ${BT}[${'$'}{p}]${BT}).join(" ");

const fields = "ravi,19,,Pune".split(",");
console.log("fields:", fields.length);
console.log(show(fields));
const words = "  a  b   c ".trim().split(/\s+/); // a regex: one or more spaces
console.log("words:", words.length);
console.log(show(words));
`,
        go: prog`
package main

import (
	"fmt"
	"strings"
)

func show(parts []string) string {
	out := make([]string, len(parts))
	for i, p := range parts {
		out[i] = "[" + p + "]"
	}
	return strings.Join(out, " ")
}

func main() {
	fields := strings.Split("ravi,19,,Pune", ",")
	fmt.Println("fields:", len(fields))
	fmt.Println(show(fields))
	words := strings.Fields("  a  b   c ") // runs of whitespace
	fmt.Println("words:", len(words))
	fmt.Println(show(words))
}
`,
        rust: prog`
fn show(parts: &[&str]) -> String {
    parts.iter().map(|p| format!("[{p}]")).collect::<Vec<_>>().join(" ")
}

fn main() {
    let fields: Vec<&str> = "ravi,19,,Pune".split(',').collect();
    println!("fields: {}", fields.len());
    println!("{}", show(&fields));
    let words: Vec<&str> = "  a  b   c ".split_whitespace().collect();
    println!("words: {}", words.len());
    println!("{}", show(&words));
}
`,
      },
      out: {
        c: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
        cpp: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
        java: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
        python: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
        js: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
        go: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
        rust: 'fields: 4\n[ravi] [19] [] [Pune]\nwords: 3\n[a] [b] [c]\n',
      },
      note: 'Three commas, four fields: the empty one stays in its place, so "Pune" is still the fourth field. The words line uses the whitespace kind of split, so the extra spaces disappear.',
    },
    {
      t: 'compare',
      title: 'Splitting and joining',
      rows: [
        { aspect: 'At a delimiter', cells: { c: '`strchr` loop (`strtok` skips empties)', cpp: '`find` loop, or `getline(in, piece, \',\')`', java: '`s.split(",", -1)` (a regex)', python: '`s.split(",")`', js: '`s.split(",")`', go: '`strings.Split(s, ",")`', rust: '`s.split(\',\')`' } },
        { aspect: 'Into words', cells: { c: '`strtok(s, " \\t\\n")`', cpp: '`while (in >> w)`', java: '`s.trim().split("\\\\s+")`', python: '`s.split()`', js: '`s.trim().split(/\\s+/)`', go: '`strings.Fields(s)`', rust: '`s.split_whitespace()`' } },
        { aspect: 'Join', cells: { c: 'a loop with `snprintf`', cpp: 'a loop with `+=`', java: '`String.join(", ", parts)`', python: '`", ".join(parts)`', js: '`parts.join(", ")`', go: '`strings.Join(parts, ", ")`', rust: '`parts.join(", ")`' } },
      ],
    },
    {
      t: 'only',
      langs: ['java'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'split takes a regex',
          md: '`"a.b.c".split(".")` gives an empty array: "." matches every character, every field is empty, and empty fields at the end are dropped. Write `split("\\\\.")`, or `split(Pattern.quote("."))`. The same goes for `|`, `+`, `*`, `?`, `$`, `(`, `[` and `\\`.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Real CSV needs a parser',
      md: 'A field like `"Rao, Asha"` has a comma inside quotes, so a plain split cuts it in two. For real CSV files use the language\'s CSV reader: Python\'s `csv` module, Go\'s `encoding/csv`, Rust\'s `csv` crate, or a library in Java, JavaScript and C++.',
    },
    { t: 'check', ids: ['st-spl-count', 'st-spl-java', 'st-spl-space', 'st-spl-strtok'] },
  ],
}
