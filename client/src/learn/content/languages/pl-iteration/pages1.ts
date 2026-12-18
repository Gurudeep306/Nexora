import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Iterating and transforming — pages 1 to 3: the iterator behind for-each,
 * generators, and comprehensions.
 */

export const protocol: Page = {
  id: 'protocol',
  title: 'What a for-each loop does',
  summary: 'Underneath every for-each loop is an iterator: an object that hands out the next item and says when there are no more. How each language spells it.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `The Loops topic used for-each loops: \`for x in xs\`, \`for (int x : xs)\`, \`for (const x of xs)\`. Underneath, each one is the same small conversation with an **iterator**: an object that knows where it is in a collection and can do two things, **hand out the next item** and **say when there are no more**.

\`for x in xs: body\` really means: get an iterator from xs; ask it for the next item; if there is one, run the body with it and ask again; if not, stop. Each language spells the two moves differently:

- **Python**: \`it = iter(xs)\`, then \`next(it)\`, which raises \`StopIteration\` at the end.
- **Java**: \`it = xs.iterator()\`, then \`it.hasNext()\` and \`it.next()\`.
- **JavaScript**: \`it = xs[Symbol.iterator]()\`, then \`it.next()\`, which returns \`{ value, done }\`.
- **Rust**: \`it.next()\` returns \`Some(item)\` or \`None\`.
- **C++**: a pair of positions, \`begin()\` and \`end()\` (one past the last item); \`*it\` reads, \`++it\` moves on.
- **Go**: \`range\` works directly on slices, maps, strings and channels; since Go 1.23 it also takes **iterator functions** (\`iter.Seq\`).
- **C**: a pointer that walks the array, stopping at one past the end.

Anything that can hand out an iterator can be used in a for-each loop: lists, sets, maps, strings, files (line by line), and your own types.`,
    },
    { t: 'viz', algo: 'pl-it-next', caption: 'next() hands out one item and moves on. One more ask finds nothing left, and the loop ends.' },
    {
      t: 'lab',
      title: 'A for-each loop, by hand',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int xs[] = {10, 20, 30};
    int *it = xs;                        // where we are
    int *end = xs + 3;                   // one past the last item
    while (it != end) {
        printf("next: %d\n", *it);       // read the item...
        it++;                            // ...then move on
    }
    printf("done\n");
    printf("for-each:");
    for (int i = 0; i < 3; i++) printf(" %d", xs[i]);
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs = {10, 20, 30};
    auto it = xs.begin();                     // where we are
    while (it != xs.end()) {                  // end(): one past the last item
        std::cout << "next: " << *it << "\n";
        ++it;
    }
    std::cout << "done\n";
    std::cout << "for-each:";
    for (int x : xs) std::cout << " " << x;   // the same loop, written for you
    std::cout << "\n";
}
`,
        java: prog`
import java.util.Iterator;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Integer> xs = List.of(10, 20, 30);
        Iterator<Integer> it = xs.iterator();
        while (it.hasNext()) {
            System.out.println("next: " + it.next());
        }
        System.out.println("done");
        System.out.print("for-each:");
        for (int x : xs) System.out.print(" " + x);   // the same loop, written for you
        System.out.println();
    }
}
`,
        python: prog`
xs = [10, 20, 30]
it = iter(xs)
while True:
    try:
        x = next(it)
    except StopIteration:        # the iterator's way of saying "no more"
        break
    print("next:", x)
print("done")
print("for-each:", end="")
for x in xs:                     # does all of the above for you
    print(" ", x, sep="", end="")
print()
`,
        js: prog`
const xs = [10, 20, 30];
const it = xs[Symbol.iterator]();
for (let r = it.next(); !r.done; r = it.next()) {   // r is { value, done }
  console.log("next:", r.value);
}
console.log("done");
let line = "for-each:";
for (const x of xs) line += " " + x;                 // for...of does the same
console.log(line);
`,
        go: prog`
package main

import (
	"fmt"
	"iter"
	"slices"
)

func main() {
	xs := []int{10, 20, 30}
	next, stop := iter.Pull(slices.Values(xs)) // a next() function over xs
	defer stop()
	for {
		x, ok := next() // ok is false when there are no more
		if !ok {
			break
		}
		fmt.Println("next:", x)
	}
	fmt.Println("done")
	fmt.Print("for-each:")
	for _, x := range xs {
		fmt.Print(" ", x)
	}
	fmt.Println()
}
`,
        rust: prog`
fn main() {
    let xs = vec![10, 20, 30];
    let mut it = xs.iter();
    while let Some(x) = it.next() { // None when there are no more
        println!("next: {x}");
    }
    println!("done");
    print!("for-each:");
    for x in &xs {
        print!(" {x}"); // for calls next() for you
    }
    println!();
}
`,
      },
      out: {
        c: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
        cpp: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
        java: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
        python: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
        js: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
        go: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
        rust: 'next: 10\nnext: 20\nnext: 30\ndone\nfor-each: 10 20 30\n',
      },
      note: 'The first loop in each program is what the for-each line at the end does for you. Seeing the iterator explains two later ideas: an iterator can only go forward, and once it is used up it stays used up.',
    },
    {
      t: 'compare',
      title: 'The iterator',
      rows: [
        { aspect: 'Get one', cells: { c: 'a pointer to the first item', cpp: '`xs.begin()`', java: '`xs.iterator()`', python: '`iter(xs)`', js: '`xs[Symbol.iterator]()`', go: '`iter.Pull(slices.Values(xs))`', rust: '`xs.iter()`' } },
        { aspect: 'The next item', cells: { c: '`*p++`', cpp: '`*it`, then `++it`', java: '`it.next()`', python: '`next(it)`', js: '`it.next().value`', go: '`x, ok := next()`', rust: '`it.next()` gives `Some(x)`' } },
        { aspect: 'No more', cells: { c: '`p == end`', cpp: '`it == xs.end()`', java: '`!it.hasNext()`', python: '`StopIteration` is raised', js: '`done` is true', go: '`ok` is false', rust: '`None`' } },
        { aspect: 'Your own type in for-each', cells: { c: 'n/a', cpp: 'give it `begin()` and `end()`', java: '`implements Iterable<T>`', python: 'define `__iter__`', js: 'define `[Symbol.iterator]()`', go: 'a method returning `iter.Seq[T]`', rust: '`impl IntoIterator`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'An iterator is used up once',
      md: 'In Python, `it = iter(xs)`, then `list(it)` gives all the items, and a second `list(it)` gives `[]`: the iterator is already at the end. The same holds for a Java `Iterator`, a JavaScript iterator, a Python generator or file, and a Java stream. Ask the collection for a new iterator to go round again.',
    },
    { t: 'check', ids: ['it-pro-asks', 'it-pro-used', 'it-pro-match', 'it-pro-end'] },
  ],
}

export const generators: Page = {
  id: 'generators',
  title: 'Generators',
  summary: 'A function that hands out values one at a time with yield, pausing in between: values made only when asked for, even an endless supply.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Writing an iterator class by hand means keeping its state in fields and working out "where was I?" in every call to \`next\`. A **generator** lets you write the same thing as an ordinary-looking function with \`yield\` in it:

- Calling the generator function runs **nothing** yet: it returns a paused generator, which is an iterator.
- Each time someone asks for the next value, the function runs **until the next \`yield\`**, hands that value out, and **pauses** right there, local variables and all.
- When the function returns, the iterator is finished.

Because values are made only when asked for, a generator can describe an **endless** sequence (all Fibonacci numbers, every line a server will ever send) and the caller takes as many as it needs. This is called **laziness**.

Who has them: Python (\`def\` with \`yield\`), JavaScript (\`function*\` with \`yield\`), and Go 1.23+ (an \`iter.Seq\` function that calls \`yield\`). C++23 adds \`std::generator\` with \`co_yield\`. Java and Rust have no \`yield\` for iterators, so you write the iterator yourself (a class or struct with \`next\`), or build one from library pieces such as \`Stream.iterate\` and \`std::iter::successors\`. C keeps the state in a struct and calls a "next" function.`,
    },
    { t: 'viz', algo: 'pl-it-gen', caption: 'The generator runs only when asked, up to the next yield, and keeps a and b while it waits.' },
    {
      t: 'lab',
      title: 'An endless supply of Fibonacci numbers',
      code: {
        c: prog`
#include <stdio.h>

// C has no generators: keep the state in a struct, and a function that
// hands out the next value each time it is called.
struct fib { long a, b; };

static long fib_next(struct fib *f) {
    long r = f->a;
    long t = f->a + f->b;
    f->a = f->b;
    f->b = t;
    return r;
}

int main(void) {
    struct fib f = {0, 1};
    printf("first 10:");
    for (int i = 0; i < 10; i++) printf(" %ld", fib_next(&f));
    printf("\n");
    struct fib g = {0, 1};               // a fresh one, from the start
    long x;
    do {
        x = fib_next(&g);
    } while (x <= 1000);
    printf("first over 1000: %ld\n", x);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    // A lambda that keeps its own a and b between calls: a hand-made
    // generator. (C++23 adds std::generator with co_yield.)
    auto make_fib = [] {
        return [a = 0L, b = 1L]() mutable {
            long r = a;
            a = b;
            b = r + b;
            return r;
        };
    };
    auto fib = make_fib();
    std::cout << "first 10:";
    for (int i = 0; i < 10; i++) std::cout << " " << fib();
    std::cout << "\n";
    auto g = make_fib();                  // a fresh one, from the start
    long x;
    do {
        x = g();
    } while (x <= 1000);
    std::cout << "first over 1000: " << x << "\n";
}
`,
        java: prog`
import java.util.Iterator;

public class Main {
    // Java has no yield for iterators: a class keeps the state between calls.
    static class Fib implements Iterator<Long> {
        private long a = 0, b = 1;

        public boolean hasNext() {
            return true;                  // it never runs out
        }

        public Long next() {
            long r = a;
            a = b;
            b = r + b;
            return r;
        }
    }

    public static void main(String[] args) {
        Fib fib = new Fib();
        StringBuilder sb = new StringBuilder("first 10:");
        for (int i = 0; i < 10; i++) sb.append(' ').append(fib.next());
        System.out.println(sb);
        Fib g = new Fib();                // a fresh one, from the start
        long x;
        do {
            x = g.next();
        } while (x <= 1000);
        System.out.println("first over 1000: " + x);
    }
}
`,
        python: prog`
from itertools import islice

def fib():
    a, b = 0, 1
    while True:          # never ends: values are made only when asked for
        yield a
        a, b = b, a + b

print("first 10:", *islice(fib(), 10))
print("first over 1000:", next(x for x in fib() if x > 1000))
`,
        js: prog`
function* fib() {
  let [a, b] = [0, 1];
  while (true) {         // never ends: values are made only when asked for
    yield a;
    [a, b] = [b, a + b];
  }
}

console.log("first 10:", [...fib().take(10)].join(" "));
console.log("first over 1000:", fib().find((x) => x > 1000));
`,
        go: prog`
package main

import (
	"fmt"
	"iter"
)

// A Go iterator (Go 1.23+): a function that calls yield for each value
// and stops as soon as yield returns false.
func fib() iter.Seq[int] {
	return func(yield func(int) bool) {
		a, b := 0, 1
		for {
			if !yield(a) {
				return
			}
			a, b = b, a+b
		}
	}
}

func main() {
	fmt.Print("first 10:")
	i := 0
	for x := range fib() {
		if i == 10 {
			break
		}
		fmt.Print(" ", x)
		i++
	}
	fmt.Println()
	for x := range fib() {
		if x > 1000 {
			fmt.Println("first over 1000:", x)
			break
		}
	}
}
`,
        rust: prog`
// An iterator is a struct with a next() method that returns an Option.
struct Fib {
    a: u64,
    b: u64,
}

impl Iterator for Fib {
    type Item = u64;
    fn next(&mut self) -> Option<u64> {
        let r = self.a;
        self.a = self.b;
        self.b += r;
        Some(r) // never None: it never runs out
    }
}

fn fib() -> Fib {
    Fib { a: 0, b: 1 }
}

fn main() {
    let first: Vec<String> = fib().take(10).map(|x| x.to_string()).collect();
    println!("first 10: {}", first.join(" "));
    println!("first over 1000: {}", fib().find(|&x| x > 1000).unwrap());
}
`,
      },
      out: {
        c: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
        cpp: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
        java: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
        python: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
        js: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
        go: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
        rust: 'first 10: 0 1 1 2 3 5 8 13 21 34\nfirst over 1000: 1597\n',
      },
      note: 'Each sequence is endless, yet the programs finish: the caller takes 10 values, or stops at the first one over 1000, and nothing past that is ever worked out. Python, JavaScript and Go write it as a function with yield; the others keep the state themselves.',
    },
    {
      t: 'compare',
      title: 'Generators',
      rows: [
        { aspect: 'Write one', cells: { c: 'a struct and a next function', cpp: 'a class, a lambda with state, or C++23 `std::generator`', java: 'a class implementing `Iterator`', python: '`def` with `yield`', js: '`function*` with `yield`', go: 'a func returning `iter.Seq[T]`', rust: 'a struct with `impl Iterator`' } },
        { aspect: 'Take the first k', cells: { c: 'a counted loop', cpp: '`std::views::take(k)` on a range', java: '`stream.limit(k)`', python: '`itertools.islice(g, k)`', js: '`g.take(k)`', go: 'a loop with `break`', rust: '`it.take(k)`' } },
        { aspect: 'Finished when', cells: { c: 'you decide', cpp: 'the generator returns', java: '`hasNext()` is false', python: 'the function returns', js: 'the function returns', go: 'the func returns', rust: '`next` returns `None`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Big files, one line at a time',
      md: 'A file object in Python, `BufferedReader.lines()` in Java, `bufio.Scanner` in Go and `BufRead::lines()` in Rust all hand out lines lazily. A loop over them reads a 10 GB log using only a little memory, because only one line is held at a time.',
    },
    { t: 'check', ids: ['it-gen-call', 'it-gen-take', 'it-gen-out', 'it-gen-who'] },
  ],
}

export const comprehensions: Page = {
  id: 'comprehensions',
  title: 'Comprehensions',
  summary: 'Building a new list, set or map from an old one in a single expression: Python\'s comprehensions, and what the other languages write instead.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Very many loops have one shape: **go through some items, keep some, change each one, collect the results**. Python gives that shape its own syntax, the **comprehension**:

\`\`\`python
[len(w) for w in words if len(w) > 3]    # a list
{w[0] for w in words}                     # a set
{w: len(w) for w in words}                # a dict
(n * n for n in range(10))                # a generator: lazy, nothing built
\`\`\`

Read it from the middle: **for** each w in words, **if** the test holds, **give** len(w). Square brackets build a list, braces a set or dict, parentheses a lazy generator.

The other languages say the same with a chain of filter and map (see Lambdas and closures), finished by a step that **collects** the result:

- **JavaScript**: \`words.filter(…).map(…)\`, which builds arrays directly.
- **Java**: \`words.stream().filter(…).map(…).toList()\`, or \`.collect(Collectors.toSet())\`.
- **Rust**: \`words.iter().filter(…).map(…).collect::<Vec<_>>()\`: the type you collect into decides what is built.
- **C++20**: ranges, \`words | std::views::filter(…) | std::views::transform(…)\`.
- **Go** and **C**: a plain loop with \`append\` (or an array). Go chose not to have comprehensions; a loop says it just as plainly.

Keep comprehensions short. A comprehension with two \`for\`s and a long condition is harder to read than the loop it replaced.`,
    },
    {
      t: 'lab',
      title: 'Lists from lists',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *words[] = {"apple", "kiwi", "banana", "fig", "cherry"};
    int n = 5;
    printf("long words:");
    for (int i = 0; i < n; i++) {
        if (strlen(words[i]) > 3) printf(" %s", words[i]);
    }
    printf("\ntheir lengths:");
    for (int i = 0; i < n; i++) {
        if (strlen(words[i]) > 3) printf(" %zu", strlen(words[i]));
    }
    bool seen[26] = {false};                         // a set of letters
    for (int i = 0; i < n; i++) seen[words[i][0] - 'a'] = true;
    printf("\nfirst letters:");
    for (int c = 0; c < 26; c++) {
        if (seen[c]) printf(" %c", 'a' + c);
    }
    printf("\neven squares:");
    for (int k = 1; k <= 10; k++) {
        if (k % 2 == 0) printf(" %d", k * k);
    }
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <ranges>
#include <set>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words = {"apple", "kiwi", "banana", "fig", "cherry"};
    auto is_long = [](const std::string &w) { return w.size() > 3; };
    auto length = [](const std::string &w) { return w.size(); };
    std::cout << "long words:";
    for (const auto &w : words | std::views::filter(is_long)) std::cout << " " << w;
    std::cout << "\ntheir lengths:";
    for (auto n : words | std::views::filter(is_long) | std::views::transform(length)) std::cout << " " << n;
    std::set<char> letters;                          // sorted, no repeats
    for (const auto &w : words) letters.insert(w[0]);
    std::cout << "\nfirst letters:";
    for (char c : letters) std::cout << " " << c;
    std::cout << "\neven squares:";
    auto even = [](int k) { return k % 2 == 0; };
    auto square = [](int k) { return k * k; };
    for (int s : std::views::iota(1, 11) | std::views::filter(even) | std::views::transform(square)) {
        std::cout << " " << s;
    }
    std::cout << "\n";
}
`,
        java: prog`
import java.util.List;
import java.util.TreeSet;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        List<String> words = List.of("apple", "kiwi", "banana", "fig", "cherry");
        List<String> longWords = words.stream().filter(w -> w.length() > 3).toList();
        System.out.println("long words: " + String.join(" ", longWords));
        String lengths = longWords.stream()
                .map(w -> String.valueOf(w.length()))
                .collect(Collectors.joining(" "));
        System.out.println("their lengths: " + lengths);
        TreeSet<Character> letters = words.stream()
                .map(w -> w.charAt(0))
                .collect(Collectors.toCollection(TreeSet::new));   // sorted, no repeats
        String letterText = letters.stream().map(String::valueOf).collect(Collectors.joining(" "));
        System.out.println("first letters: " + letterText);
        String squares = IntStream.rangeClosed(1, 10)
                .filter(k -> k % 2 == 0)
                .map(k -> k * k)
                .mapToObj(String::valueOf)
                .collect(Collectors.joining(" "));
        System.out.println("even squares: " + squares);
    }
}
`,
        python: prog`
words = ["apple", "kiwi", "banana", "fig", "cherry"]
long_words = [w for w in words if len(w) > 3]        # a list comprehension
print("long words:", *long_words)
print("their lengths:", *[len(w) for w in long_words])
letters = {w[0] for w in words}                      # a set comprehension
print("first letters:", *sorted(letters))
print("even squares:", *[k * k for k in range(1, 11) if k % 2 == 0])
`,
        js: prog`
const words = ["apple", "kiwi", "banana", "fig", "cherry"];
const longWords = words.filter((w) => w.length > 3);
console.log("long words:", longWords.join(" "));
console.log("their lengths:", longWords.map((w) => w.length).join(" "));
const letters = new Set(words.map((w) => w[0]));
console.log("first letters:", [...letters].sort().join(" "));
const squares = Array.from({ length: 10 }, (_, i) => i + 1)
  .filter((k) => k % 2 === 0)
  .map((k) => k * k);
console.log("even squares:", squares.join(" "));
`,
        go: prog`
package main

import (
	"fmt"
	"sort"
	"strings"
)

func main() {
	words := []string{"apple", "kiwi", "banana", "fig", "cherry"}
	var longWords, lengths []string
	for _, w := range words { // no comprehensions in Go: a loop says it plainly
		if len(w) > 3 {
			longWords = append(longWords, w)
			lengths = append(lengths, fmt.Sprint(len(w)))
		}
	}
	fmt.Println("long words:", strings.Join(longWords, " "))
	fmt.Println("their lengths:", strings.Join(lengths, " "))
	seen := map[string]bool{}
	var letters []string
	for _, w := range words {
		c := w[:1]
		if !seen[c] {
			seen[c] = true
			letters = append(letters, c)
		}
	}
	sort.Strings(letters)
	fmt.Println("first letters:", strings.Join(letters, " "))
	fmt.Print("even squares:")
	for k := 1; k <= 10; k++ {
		if k%2 == 0 {
			fmt.Print(" ", k*k)
		}
	}
	fmt.Println()
}
`,
        rust: prog`
use std::collections::BTreeSet;

fn main() {
    let words = ["apple", "kiwi", "banana", "fig", "cherry"];
    let long_words: Vec<&str> = words.iter().copied().filter(|w| w.len() > 3).collect();
    println!("long words: {}", long_words.join(" "));
    let lengths: Vec<String> = long_words.iter().map(|w| w.len().to_string()).collect();
    println!("their lengths: {}", lengths.join(" "));
    // collect() builds whatever type you ask for: here a sorted set
    let letters: BTreeSet<char> = words.iter().map(|w| w.chars().next().unwrap()).collect();
    let letters: Vec<String> = letters.iter().map(|c| c.to_string()).collect();
    println!("first letters: {}", letters.join(" "));
    let squares: Vec<String> = (1..=10).filter(|k| k % 2 == 0).map(|k| (k * k).to_string()).collect();
    println!("even squares: {}", squares.join(" "));
}
`,
      },
      out: {
        c: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
        cpp: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
        java: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
        python: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
        js: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
        go: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
        rust: 'long words: apple kiwi banana cherry\ntheir lengths: 5 4 6 6\nfirst letters: a b c f k\neven squares: 4 16 36 64 100\n',
      },
      note: '"fig" has 3 letters, so "longer than 3" leaves it out. The set of first letters has no order of its own, so every program either uses a sorted set or sorts before printing.',
    },
    {
      t: 'compare',
      title: 'Building a new collection',
      rows: [
        { aspect: 'Keep some, change each', cells: { c: 'a loop', cpp: '`xs | views::filter(f) | views::transform(g)`', java: '`xs.stream().filter(f).map(g).toList()`', python: '`[g(x) for x in xs if f(x)]`', js: '`xs.filter(f).map(g)`', go: 'a loop with `append`', rust: '`xs.iter().filter(f).map(g).collect()`' } },
        { aspect: 'Into a set', cells: { c: 'flags, or your own code', cpp: 'insert into a `std::set` in a loop', java: '`.collect(Collectors.toSet())`', python: '`{g(x) for x in xs}`', js: '`new Set(xs.map(g))`', go: 'a `map[T]bool` in a loop', rust: '`.collect::<HashSet<_>>()`' } },
        { aspect: 'Into a map', cells: { c: 'your own code', cpp: 'insert in a loop', java: '`.collect(Collectors.toMap(k, v))`', python: '`{k(x): v(x) for x in xs}`', js: '`new Map(xs.map((x) => [k(x), v(x)]))`', go: 'a loop', rust: '`.map(|x| (k(x), v(x))).collect::<HashMap<_, _>>()`' } },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Brackets or no brackets',
          md: '`sum([n * n for n in range(10**7)])` builds a list of ten million numbers and then adds them. `sum(n * n for n in range(10**7))` (no square brackets) is a generator: each square is made, added and forgotten, so it needs almost no memory.',
        },
      ],
    },
    { t: 'check', ids: ['it-com-out', 'it-com-kind', 'it-com-fill', 'it-com-rust'] },
  ],
}
