import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Passing values and references — pages 4 and 5: lending without letting
 * the callee change it (const, borrows, moves), and strings.
 */

export const readonly: Page = {
  id: 'readonly',
  title: 'Lending without copying',
  summary: 'Passing big things cheaply and safely: const references in C and C++, shared borrows and moves in Rust, and what the other languages offer.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Copying a big vector or struct on every call is slow, and handing out a reference lets the function change it. Often you want neither: the function should **read** the caller's data, without a copy and without the power to change it.

- **C**: take a pointer to \`const\`: \`const int *xs\`. Writing \`xs[0] = 1\` is then a compile error.
- **C++**: take a **const reference**: \`const std::vector<int> &xs\`. No copy is made, and the function cannot change the vector. This is the usual way to pass anything bigger than a few numbers.
- **Rust**: lend it with a **shared borrow**, \`&v\`, taken as \`&[i32]\` or \`&Vec<i32>\`. Any number of shared borrows may exist at once, and none can change the data. Passing \`v\` itself, without \`&\`, **moves** it into the function: the caller can no longer use \`v\`.
- **Go**: a slice is cheap to pass, but there is no read-only slice. A function that must not change it is a promise in the comments.
- **Java, Python and JavaScript**: a reference is cheap to pass, but the language has no read-only parameter. \`final\` in Java only stops the parameter from being re-pointed. Use an unchangeable object instead (\`List.of\`, a tuple, \`Object.freeze\`) or copy it.`,
    },
    {
      t: 'lab',
      title: 'A total that only reads',
      code: {
        c: prog`
#include <stdio.h>

int total(const int *xs, int n) {       // const: total may read, not write
    int sum = 0;
    for (int i = 0; i < n; i++) {
        sum += xs[i];
    }
    return sum;
}

int main(void) {
    int xs[4] = {1, 2, 3, 4};
    printf("total: %d\n", total(xs, 4));
    printf("first is still %d\n", xs[0]);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

int total(const std::vector<int> &xs) { // no copy, and no changes allowed
    int sum = 0;
    for (int x : xs) {
        sum += x;
    }
    return sum;
}

int main() {
    std::vector<int> xs = {1, 2, 3, 4};
    std::cout << "total: " << total(xs) << "\n";
    std::cout << "first is still " << xs[0] << "\n";
}
`,
        java: prog`
import java.util.List;

public class Main {
    static int total(List<Integer> xs) {
        int sum = 0;
        for (int x : xs) {
            sum += x;
        }
        return sum;
    }

    public static void main(String[] args) {
        List<Integer> xs = List.of(1, 2, 3, 4); // unchangeable: set() would throw
        System.out.println("total: " + total(xs));
        System.out.println("first is still " + xs.get(0));
    }
}
`,
        python: prog`
def total(xs):
    s = 0
    for x in xs:
        s += x
    return s


xs = (1, 2, 3, 4)                       # a tuple cannot be changed, by anyone
print("total:", total(xs))
print("first is still", xs[0])
`,
        js: prog`
function total(xs) {
  let sum = 0;
  for (const x of xs) {
    sum += x;
  }
  return sum;
}

const xs = Object.freeze([1, 2, 3, 4]); // frozen: writes are ignored (or throw in strict mode)
console.log("total:", total(xs));
console.log("first is still", xs[0]);
`,
        go: prog`
package main

import "fmt"

// total only reads xs. Go cannot enforce that: it is a promise.
func total(xs []int) int {
	sum := 0
	for _, x := range xs {
		sum += x
	}
	return sum
}

func main() {
	xs := []int{1, 2, 3, 4}
	fmt.Println("total:", total(xs))
	fmt.Println("first is still", xs[0])
}
`,
        rust: prog`
fn total(xs: &[i32]) -> i32 {
    let mut sum = 0;
    for x in xs {
        sum += x;
    }
    sum
}

fn main() {
    let xs = vec![1, 2, 3, 4];
    println!("total: {}", total(&xs)); // lend it: xs is still ours afterwards
    println!("first is still {}", xs[0]);
}
`,
      },
      out: {
        c: 'total: 10\nfirst is still 1\n',
        cpp: 'total: 10\nfirst is still 1\n',
        java: 'total: 10\nfirst is still 1\n',
        python: 'total: 10\nfirst is still 1\n',
        js: 'total: 10\nfirst is still 1\n',
        go: 'total: 10\nfirst is still 1\n',
        rust: 'total: 10\nfirst is still 1\n',
      },
      note: 'C, C++ and Rust promise in the parameter type that total will not write. Java, Python and JavaScript make the data itself unchangeable instead. Go relies on the programmer.',
    },
    {
      t: 'compare',
      title: 'Read-only parameters',
      rows: [
        { aspect: 'Read-only, no copy', cells: { c: '`const T *p`', cpp: '`const T &x`', java: 'none (pass an unchangeable object)', python: 'none (pass a tuple or frozenset)', js: 'none (pass a frozen object)', go: 'none', rust: '`&T` (a shared borrow)' } },
        { aspect: 'What stops a write', cells: { c: 'the compiler', cpp: 'the compiler', java: 'the object, at run time', python: 'the object, at run time', js: 'the object, silently', go: 'nothing', rust: 'the compiler' } },
        { aspect: 'Giving it away', cells: { c: 'n/a', cpp: '`std::move(x)`', java: 'n/a', python: 'n/a', js: 'n/a', go: 'n/a', rust: 'pass `x`: it is moved' } },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Passing a Vec moves it',
          md: 'With `fn total(xs: Vec<i32>)`, the call `total(xs)` moves the vector into the function, and the next line `xs[0]` fails: "borrow of moved value: `xs`" (E0382). Numbers are `Copy`, so they are copied instead; a `Vec` or `String` is moved. Lend it with `&xs` when the function only needs to read.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'The usual rule',
          md: 'Pass small, cheap things (`int`, `double`, pointers) by value. Pass anything bigger that the function only reads by `const &`. Pass by `&` when the function must change the caller\'s object.',
        },
      ],
    },
    { t: 'check', ids: ['pa-ro-const', 'pa-ro-move', 'pa-ro-final', 'pa-ro-rule'] },
  ],
}

export const strings: Page = {
  id: 'strings',
  title: 'Strings and the whole picture',
  summary: 'Why a string changed inside a function usually stays the same outside, why C is the exception, and one table of what each language copies.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Strings mix the earlier pages together. In Java, Python, JavaScript and Go a string is passed cheaply, by sharing, but it is **immutable**: nobody can change its characters. So \`s += "!"\` inside a function does not change the shared string; it builds a new one and re-points the parameter, which, as the sharing page showed, the caller never sees.

C++ copies a \`std::string\` passed by value, so the result is the same. Rust lends a \`&str\` that cannot be changed. C is the exception: a C string is a \`char\` array, passed as a pointer to its first character, so a function that writes into it changes the caller's characters.`,
    },
    {
      t: 'lab',
      title: 'Adding to a string inside a function',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

void shout(char *s) {                   // a pointer to the caller's characters
    strcat(s, "!");                     // writes into the caller's array
    printf("inside: %s\n", s);
}

int main(void) {
    char word[16] = "hi";               // room for more characters
    shout(word);
    printf("after: %s\n", word);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>

void shout(std::string s) {             // by value: a copy of the string
    s += "!";
    std::cout << "inside: " << s << "\n";
}

int main() {
    std::string word = "hi";
    shout(word);
    std::cout << "after: " << word << "\n";
}
`,
        java: prog`
public class Main {
    static void shout(String s) {
        s = s + "!";                    // a new String; s now points at it
        System.out.println("inside: " + s);
    }

    public static void main(String[] args) {
        String word = "hi";
        shout(word);
        System.out.println("after: " + word);
    }
}
`,
        python: prog`
def shout(s):
    s += "!"                            # a new str; s now points at it
    print("inside:", s)


word = "hi"
shout(word)
print("after:", word)
`,
        js: prog`
function shout(s) {
  s += "!";                             // a new string; s now points at it
  console.log("inside:", s);
}

const word = "hi";
shout(word);
console.log("after:", word);
`,
        go: prog`
package main

import "fmt"

func shout(s string) {
	s += "!" // a new string; s now points at it
	fmt.Println("inside:", s)
}

func main() {
	word := "hi"
	shout(word)
	fmt.Println("after:", word)
}
`,
        rust: prog`
fn shout(s: &str) {
    let s = format!("{s}!"); // a new String; the borrowed one cannot change
    println!("inside: {s}");
}

fn main() {
    let word = String::from("hi");
    shout(&word);
    println!("after: {word}");
}
`,
      },
      out: {
        c: 'inside: hi!\nafter: hi!\n',
        cpp: 'inside: hi!\nafter: hi\n',
        java: 'inside: hi!\nafter: hi\n',
        python: 'inside: hi!\nafter: hi\n',
        js: 'inside: hi!\nafter: hi\n',
        go: 'inside: hi!\nafter: hi\n',
        rust: 'inside: hi!\nafter: hi\n',
      },
      note: 'Only C changes the caller\'s word, because strcat writes into the very array main owns. Everywhere else the function built a new string. To hand it back, return it: word = shouted(word).',
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Room to grow',
          md: '`char word[16] = "hi"` leaves room for 15 characters. With `char word[] = "hi"` the array has exactly 3 bytes, and `strcat` would write past its end: undefined behaviour. With `char *word = "hi"` the characters are a string literal, which must never be written at all. The function cannot tell which one it was given.',
        },
      ],
    },
    {
      t: 'md',
      md: `## The whole picture

Every language here passes **by value**: the parameter is a new variable holding a copy. What differs is what the value is. For a number it is the number. For an object in Java, Python or JavaScript, it is a reference, so the object is shared. C, Go and Rust let you choose by passing an address or a borrow, and C++ adds true references.`,
    },
    {
      t: 'compare',
      title: 'What a call copies',
      rows: [
        { aspect: 'A number', cells: { c: 'the number', cpp: 'the number', java: 'the number', python: 'a reference to an unchangeable int', js: 'the number', go: 'the number', rust: 'the number' } },
        { aspect: 'An array or list', cells: { c: 'a pointer to it', cpp: 'the whole vector (by value)', java: 'a reference', python: 'a reference', js: 'a reference', go: 'a slice header', rust: 'moved, or borrowed with `&`' } },
        { aspect: 'A string', cells: { c: 'a pointer to the characters', cpp: 'the whole string (by value)', java: 'a reference (immutable)', python: 'a reference (immutable)', js: 'the string (immutable)', go: 'a small header (immutable)', rust: 'moved (`String`), or borrowed (`&str`)' } },
        { aspect: 'A struct or object', cells: { c: 'the whole struct', cpp: 'the whole object', java: 'a reference', python: 'a reference', js: 'a reference', go: 'the whole struct', rust: 'moved, or copied if `Copy`' } },
        { aspect: 'True pass by reference', cells: { c: 'no (pointers)', cpp: 'yes: `T &`', java: 'no', python: 'no', js: 'no', go: 'no (pointers)', rust: 'borrows: `&` and `&mut`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'One question to ask',
      md: 'For any call, ask: "after this line, are there one or two of this thing?" Two (a copy) means the function cannot affect yours. One (shared, referenced or borrowed) means it can, unless the type or the language forbids writing.',
    },
    { t: 'check', ids: ['pa-str-out', 'pa-str-c', 'pa-str-return', 'pa-str-match'] },
  ],
}
