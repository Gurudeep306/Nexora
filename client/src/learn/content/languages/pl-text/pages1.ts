import type { Page } from '@/learn/types'
import { BT, prog } from '../prog'

/*
 * Characters and strings — pages 1 to 3: characters as numbers, Unicode and
 * UTF-8, and writing strings in source code.
 */

export const chars: Page = {
  id: 'chars',
  title: 'Characters are numbers',
  summary: 'How a letter is stored as a number, what a char is in each language, and the small arithmetic that follows.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Memory holds only numbers, so text is stored as numbers too. Every character has a **code**: 'A' is 65, 'a' is 97, '0' is 48 and a space is 32. The first 128 codes are **ASCII**, a table from 1963 that covers English letters, digits and common signs. Unicode, on the next page, keeps those same 128 codes and adds every other writing system.

A **string** is a row of these codes, one after another. Step through it with your own text.`,
    },
    { t: 'viz', algo: 'pl-text-codes', caption: 'Each character is stored as its code; C adds a 0 byte to mark the end.' },
    {
      t: 'md',
      md: `Because the codes are in order, a little arithmetic works on characters:

- **The next letter**: 'A' + 1 is 66, which is 'B'.
- **A digit's value**: '7' − '0' is 55 − 48 = 7. This is how programs turned typed digits into numbers before library functions existed, and it still appears in interview questions.
- **Upper and lower case** are 32 apart: 'a' − 'A' = 32. Use the library functions (\`toupper\`, \`toLowerCase\`, \`lower()\`) instead of adding 32 yourself: they also handle letters outside English.`,
    },
    {
      t: 'lab',
      title: 'Characters and their codes',
      code: {
        c: prog`
#include <stdio.h>
#include <ctype.h>

int main(void) {
    char c = 'A';
    printf("%c is %d\n", c, c);            // the same byte, shown as a letter and as a number
    printf("next letter: %c\n", c + 1);
    char d = '7';
    printf("digit value: %d\n", d - '0');
    printf("lower case: %c\n", tolower(c));
    return 0;
}
`,
        cpp: prog`
#include <cctype>
#include <iostream>

int main() {
    char c = 'A';
    std::cout << c << " is " << static_cast<int>(c) << "\n";
    std::cout << "next letter: " << static_cast<char>(c + 1) << "\n";   // c + 1 is an int
    char d = '7';
    std::cout << "digit value: " << d - '0' << "\n";
    std::cout << "lower case: " << static_cast<char>(std::tolower(c)) << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        char c = 'A';
        System.out.println(c + " is " + (int) c);
        System.out.println("next letter: " + (char) (c + 1));   // c + 1 is an int
        char d = '7';
        System.out.println("digit value: " + (d - '0'));
        System.out.println("lower case: " + Character.toLowerCase(c));
    }
}
`,
        python: prog`
c = "A"                      # Python has no char type: a string of length 1
print(c, "is", ord(c))       # ord: character to code
print("next letter:", chr(ord(c) + 1))   # chr: code to character
d = "7"
print("digit value:", ord(d) - ord("0"))
print("lower case:", c.lower())
`,
        js: prog`
const c = "A";               // no char type: a string of length 1
console.log(c, "is", c.codePointAt(0));
console.log("next letter:", String.fromCodePoint(c.codePointAt(0) + 1));
const d = "7";
console.log("digit value:", d.codePointAt(0) - "0".codePointAt(0));
console.log("lower case:", c.toLowerCase());
`,
        go: prog`
package main

import (
	"fmt"
	"unicode"
)

func main() {
	c := 'A' // a rune: Go's name for a Unicode code point (an int32)
	fmt.Printf("%c is %d\n", c, c)
	fmt.Printf("next letter: %c\n", c+1)
	d := '7'
	fmt.Println("digit value:", d-'0')
	fmt.Printf("lower case: %c\n", unicode.ToLower(c))
}
`,
        rust: prog`
fn main() {
    let c = 'A'; // a char: any Unicode code point, 4 bytes
    println!("{c} is {}", c as u32);
    println!("next letter: {}", char::from_u32(c as u32 + 1).unwrap());
    let d = '7';
    println!("digit value: {}", d.to_digit(10).unwrap());
    println!("lower case: {}", c.to_ascii_lowercase());
}
`,
      },
      out: {
        c: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
        cpp: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
        java: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
        python: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
        js: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
        go: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
        rust: 'A is 65\nnext letter: B\ndigit value: 7\nlower case: a\n',
      },
      note: "Rust will not add a number to a char directly: a char must always be a valid code point, so it makes you go through u32 and back (from_u32 returns None for codes that are not characters).",
    },
    {
      t: 'compare',
      title: 'The character type',
      rows: [
        { aspect: 'Name', cells: { c: '`char`', cpp: '`char` (and `char8_t`, `char16_t`, `char32_t`)', java: '`char`', python: 'none: a 1-character `str`', js: 'none: a 1-character string', go: '`rune` (and `byte`)', rust: '`char`' } },
        { aspect: 'Size', cells: { c: '1 byte', cpp: '1 byte', java: '2 bytes (one UTF-16 unit)', python: '—', js: '—', go: '`rune` 4 bytes, `byte` 1', rust: '4 bytes' } },
        { aspect: 'Holds', cells: { c: 'one byte of text', cpp: 'one byte of text', java: 'most characters; emoji need two', python: '—', js: '—', go: 'any code point', rust: 'any code point' } },
        { aspect: 'Literal', cells: { c: "`'A'` (an int in C!)", cpp: "`'A'`", java: "`'A'`", python: '`"A"` or `\'A\'`', js: '`"A"` or `\'A\'`', go: "`'A'`", rust: "`'A'`" } },
        { aspect: 'Code ↔ character', cells: { c: 'just use it as a number', cpp: '`static_cast<int>` / `<char>`', java: '`(int) c`, `(char) n`', python: '`ord(c)`, `chr(n)`', js: '`s.codePointAt(0)`, `String.fromCodePoint(n)`', go: '`int(r)`, `rune(n)`', rust: '`c as u32`, `char::from_u32(n)`' } },
      ],
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'char may be signed',
          md: "Whether a plain `char` is signed or unsigned is left to the compiler (signed on most PCs, unsigned on ARM Linux). A byte above 127, which every non-English character in UTF-8 has, can therefore read as a negative number. Pass `(unsigned char) c` to `isalpha`, `toupper` and friends: a negative value there is undefined behaviour.",
        },
      ],
    },
    { t: 'check', ids: ['pt-char-code', 'pt-char-digit', 'pt-char-case', 'pt-char-python'] },
  ],
}

export const unicode: Page = {
  id: 'unicode',
  title: 'Unicode and UTF-8',
  summary: 'One number for every character in every script, how UTF-8 stores it in 1 to 4 bytes, and why "length" means different things.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `ASCII has no room for न, é, ₹ or 🙂. **Unicode** gives every character in every writing system its own number, called a **code point** and written U+ followed by hex: A is U+0041, न is U+0928, ₹ is U+20B9 and 🙂 is U+1F642. There are over a million possible code points.

A code point is a number, not yet bytes. An **encoding** decides the bytes. The web, Linux, macOS, Go and Rust use **UTF-8**: plain ASCII stays one byte (so old English text is already valid UTF-8), and other characters take 2, 3 or 4 bytes. Java, JavaScript and Windows use **UTF-16** inside: most characters are one 16-bit unit, and emoji and rare characters are two (a "surrogate pair").`,
    },
    { t: 'viz', algo: 'pl-text-utf8', caption: 'Try A, é, न and 🙂: the marker bits on each byte say how many bytes the character has.' },
    {
      t: 'md',
      md: `So "how long is this string?" has three honest answers: the number of **bytes**, the number of **code points**, or the number of **UTF-16 units**. Each language picks one for its length function. (What a reader sees as one letter can be several code points, such as स्ते, which is four. That count needs a Unicode library.)`,
    },
    {
      t: 'lab',
      title: 'How long is नमस्ते?',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

// Count code points: in UTF-8, every byte except the "following" ones (10xxxxxx) starts a character.
static size_t code_points(const char *s) {
    size_t n = 0;
    for (; *s; s++)
        if (((unsigned char) *s & 0xC0) != 0x80) n++;
    return n;
}

int main(void) {
    const char *word = "नमस्ते";
    const char *face = "🙂";
    printf("word: strlen = %zu, code points = %zu\n", strlen(word), code_points(word));
    printf("face: strlen = %zu, code points = %zu\n", strlen(face), code_points(face));
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

// Count code points: in UTF-8, every byte except the "following" ones (10xxxxxx) starts a character.
static std::size_t code_points(const std::string& s) {
    std::size_t n = 0;
    for (unsigned char b : s)
        if ((b & 0xC0) != 0x80) n++;
    return n;
}

int main() {
    std::string word = "नमस्ते";
    std::string face = "🙂";
    std::cout << "word: size() = " << word.size() << ", code points = " << code_points(word) << "\n";
    std::cout << "face: size() = " << face.size() << ", code points = " << code_points(face) << "\n";
}
`,
        java: prog`
import java.nio.charset.StandardCharsets;

public class Main {
    static void measure(String name, String s) {
        System.out.println(name + ": length() = " + s.length()
                + ", code points = " + s.codePointCount(0, s.length())
                + ", UTF-8 bytes = " + s.getBytes(StandardCharsets.UTF_8).length);
    }

    public static void main(String[] args) {
        measure("word", "नमस्ते");
        measure("face", "🙂");
    }
}
`,
        python: prog`
word = "नमस्ते"
face = "🙂"
print(f"word: len = {len(word)}, UTF-8 bytes = {len(word.encode())}")
print(f"face: len = {len(face)}, UTF-8 bytes = {len(face.encode())}")
`,
        js: prog`
function measure(name, s) {
  const points = [...s].length;                    // spreading a string splits it by code point
  const bytes = new TextEncoder().encode(s).length;
  console.log(${BT}${'$'}{name}: length = ${'$'}{s.length}, code points = ${'$'}{points}, UTF-8 bytes = ${'$'}{bytes}${BT});
}
measure("word", "नमस्ते");
measure("face", "🙂");
`,
        go: prog`
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	word := "नमस्ते"
	face := "🙂"
	fmt.Printf("word: len = %d, runes = %d\n", len(word), utf8.RuneCountInString(word))
	fmt.Printf("face: len = %d, runes = %d\n", len(face), utf8.RuneCountInString(face))
}
`,
        rust: prog`
fn main() {
    let word = "नमस्ते";
    let face = "🙂";
    println!("word: len() = {}, chars = {}", word.len(), word.chars().count());
    println!("face: len() = {}, chars = {}", face.len(), face.chars().count());
}
`,
      },
      out: {
        c: 'word: strlen = 18, code points = 6\nface: strlen = 4, code points = 1\n',
        cpp: 'word: size() = 18, code points = 6\nface: size() = 4, code points = 1\n',
        java: 'word: length() = 6, code points = 6, UTF-8 bytes = 18\nface: length() = 2, code points = 1, UTF-8 bytes = 4\n',
        python: 'word: len = 6, UTF-8 bytes = 18\nface: len = 1, UTF-8 bytes = 4\n',
        js: 'word: length = 6, code points = 6, UTF-8 bytes = 18\nface: length = 2, code points = 1, UTF-8 bytes = 4\n',
        go: 'word: len = 18, runes = 6\nface: len = 4, runes = 1\n',
        rust: 'word: len() = 18, chars = 6\nface: len() = 4, chars = 1\n',
      },
      note: 'नमस्ते is 6 code points (न म स ् त े), each 3 bytes in UTF-8. The emoji is one code point, 4 bytes in UTF-8 and 2 units in UTF-16.',
    },
    {
      t: 'compare',
      title: 'What "length" counts',
      rows: [
        { aspect: 'Length function', cells: { c: '`strlen(s)`', cpp: '`s.size()`', java: '`s.length()`', python: '`len(s)`', js: '`s.length`', go: '`len(s)`', rust: '`s.len()`' } },
        { aspect: 'It counts', cells: { c: 'bytes', cpp: 'bytes', java: 'UTF-16 units', python: 'code points', js: 'UTF-16 units', go: 'bytes', rust: 'bytes' } },
        { aspect: 'Code points', cells: { c: 'count by hand (lab)', cpp: 'count by hand (lab)', java: '`s.codePointCount(0, s.length())`', python: '`len(s)`', js: '`[...s].length`', go: '`utf8.RuneCountInString(s)`', rust: '`s.chars().count()`' } },
        { aspect: '`s[0]` gives', cells: { c: 'the first byte', cpp: 'the first byte', java: '`s.charAt(0)`: the first UTF-16 unit', python: 'the first code point', js: 'the first UTF-16 unit', go: 'the first byte', rust: 'not allowed: use `s.chars().next()`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Cutting a string in the middle of a character',
      md: 'Where length counts bytes or UTF-16 units, cutting a string at a position can split one character in half: the first 2 bytes of न are not a character at all, and `"🙂".slice(0, 1)` in JavaScript is half an emoji. Rust refuses at run time (`byte index 1 is not a char boundary`). Cut at character boundaries, or work on code points.',
    },
    { t: 'check', ids: ['pt-uni-bytes', 'pt-uni-len', 'pt-uni-ascii', 'pt-uni-emoji'] },
  ],
}

export const literals: Page = {
  id: 'literals',
  title: 'Writing strings in code',
  summary: 'Quotes, escape sequences, raw strings for paths and patterns, and strings over several lines.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A string in source code is a **literal**: the text between quotes. Some characters cannot be typed between the quotes directly: the quote itself, a new line, a tab. A **backslash** starts an **escape sequence** that stands for one of them:

| Escape | Means |
|---|---|
| \`\\n\` | new line |
| \`\\t\` | tab |
| \`\\"\` | a double quote inside "…" |
| \`\\\\\` | one backslash |
| \`\\u0928\` | the character U+0928 (न); C, C++, Java, Python, JavaScript and Go |

Because a backslash starts an escape, a Windows path or a regular expression full of backslashes is painful to write: \`"C:\\\\temp\\\\new"\`. Write \`"C:\\temp\\new"\` by mistake and you get a tab and a new line, with no error. That is why most languages have **raw strings**, where a backslash is just a backslash.`,
    },
    {
      t: 'lab',
      title: 'Quotes, escapes and raw strings',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    printf("He said \"hi\"\n");
    printf("C:\\temp\\new\n");            // each \\ is one backslash
    printf("name\tmarks\n");               // \t is a tab
    printf("line 1\n"
           "line 2\n");                    // literals next to each other are joined
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    std::cout << "He said \"hi\"\n";
    std::cout << "C:\\temp\\new\n";
    std::cout << R"(C:\temp\new)" << "\n";   // raw string: R"( … )"
    std::cout << "name\tmarks\n";
    std::cout << R"(line 1
line 2)" << "\n";                            // a raw string may span lines
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        System.out.println("He said \"hi\"");
        System.out.println("C:\\temp\\new");   // Java has no raw strings
        System.out.println("name\tmarks");
        String poem = """
                line 1
                line 2""";                   // a text block: indentation up to the least-indented line is removed
        System.out.println(poem);
    }
}
`,
        python: prog`
print('He said "hi"')        # single quotes: no escape needed for "
print("C:\\temp\\new")
print(r"C:\temp\new")        # raw string: r"…"
print("name\tmarks")
print("""line 1
line 2""")                   # triple quotes span lines
`,
        js: prog`
console.log('He said "hi"');
console.log("C:\\temp\\new");
console.log(String.raw${BT}C:\temp\new${BT});   // a raw template literal
console.log("name\tmarks");
console.log(${BT}line 1
line 2${BT});                                  // template literals span lines
`,
        go: prog`
package main

import "fmt"

func main() {
	fmt.Println("He said \"hi\"")
	fmt.Println("C:\\temp\\new")
	fmt.Println(${BT}C:\temp\new${BT}) // backticks make a raw string
	fmt.Println("name\tmarks")
	fmt.Println(${BT}line 1
line 2${BT}) // raw strings span lines
}
`,
        rust: prog`
fn main() {
    println!("He said \"hi\"");
    println!("C:\\temp\\new");
    println!(r"C:\temp\new");          // raw string: r"…"
    println!(r#"He said "hi""#);       // r#"…"# may contain quotes
    println!("name\tmarks");
    println!("line 1
line 2");                              // ordinary strings may span lines
}
`,
      },
      out: {
        c: 'He said "hi"\nC:\\temp\\new\nname\tmarks\nline 1\nline 2\n',
        cpp: 'He said "hi"\nC:\\temp\\new\nC:\\temp\\new\nname\tmarks\nline 1\nline 2\n',
        java: 'He said "hi"\nC:\\temp\\new\nname\tmarks\nline 1\nline 2\n',
        python: 'He said "hi"\nC:\\temp\\new\nC:\\temp\\new\nname\tmarks\nline 1\nline 2\n',
        js: 'He said "hi"\nC:\\temp\\new\nC:\\temp\\new\nname\tmarks\nline 1\nline 2\n',
        go: 'He said "hi"\nC:\\temp\\new\nC:\\temp\\new\nname\tmarks\nline 1\nline 2\n',
        rust: 'He said "hi"\nC:\\temp\\new\nC:\\temp\\new\nHe said "hi"\nname\tmarks\nline 1\nline 2\n',
      },
    },
    {
      t: 'compare',
      title: 'String literals',
      rows: [
        { aspect: 'Quotes', cells: { c: '`"…"` only', cpp: '`"…"` only', java: '`"…"` only', python: '`"…"` or `\'…\'`, the same', js: '`"…"`, `\'…\'` or `` `…` ``', go: '`"…"`, or `` `…` `` raw', rust: '`"…"` only' } },
        { aspect: 'Raw string', cells: { c: 'none', cpp: '`R"(…)"`', java: 'none', python: '`r"…"`', js: '`` String.raw`…` ``', go: '`` `…` ``', rust: '`r"…"`, `r#"…"#`' } },
        { aspect: 'Over several lines', cells: { c: 'adjacent literals are joined', cpp: 'raw string, or adjacent literals', java: 'text block `"""…"""` (Java 15)', python: '`"""…"""`', js: 'template literal `` `…` ``', go: 'raw string `` `…` ``', rust: 'any string literal' } },
        { aspect: 'Values inside', cells: { c: '`printf` formats', cpp: '`std::format` (C++20)', java: '`String.format`, `formatted`', python: 'f-strings `f"{x}"`', js: '`` `${x}` ``', go: '`fmt.Sprintf`', rust: '`format!("{x}")`' } },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'A raw string cannot end in a backslash',
          md: '`r"C:\\temp\\"` is a syntax error: even in a raw string, `\\"` keeps the quote from ending the string. Write `"C:\\\\temp\\\\"`, or join a plain backslash on: `r"C:\\temp" + "\\\\"`.',
        },
      ],
    },
    { t: 'check', ids: ['pt-lit-escape', 'pt-lit-path', 'pt-lit-raw', 'pt-lit-order'] },
  ],
}
