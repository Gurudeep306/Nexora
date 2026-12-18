import type { Page } from '@/learn/types'
import { prog, BT } from '../prog'

/*
 * Iterating and transforming — pages 4 and 5: lazy pipelines, and the
 * everyday helpers enumerate, zip, sort by key and reverse.
 */

export const pipelines: Page = {
  id: 'pipelines',
  title: 'Lazy pipelines',
  summary: 'An eager chain finishes each step for every item and builds a new list each time; a lazy one sends each item through every step and stops at the answer. Streams, iterator chains, ranges and generators.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A chain like "numbers → keep the odd ones → square them → find the first over 50" can run in two ways.

- **Eager**: each step runs over **every** item and builds a **new list**, then the next step starts. JavaScript's array methods (\`filter\`, \`map\`) work this way, as do Python's list comprehensions.
- **Lazy**: nothing runs until something asks for a result. Then **one item at a time** goes through every step, and the chain **stops** as soon as the answer is found. Java streams, Rust iterator chains, C++20 ranges, Python generators and JavaScript's **iterator helpers** (\`numbers().filter(…).map(…)\`) work this way.

Lazy pipelines do less work when the answer comes early, never build the in-between lists, and can even start from an **endless** source (1, 2, 3, … for ever), which an eager pipeline could never finish.

The flip side: in a lazy chain the steps run **interleaved** and **later**, not where they are written. A step that prints or changes something (a "side effect") runs in a surprising order, or not at all if nothing asks for the result. Keep the steps of a pipeline free of side effects; the lab below breaks this rule once, on purpose, only to count.`,
    },
    { t: 'viz', algo: 'pl-it-lazy', caption: 'Switch between lazy and eager: the same answer, but very different amounts of work.' },
    {
      t: 'lab',
      title: 'The first odd square over 50',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    // One loop does all three steps for each number and stops at the
    // answer: that is what a lazy pipeline does for you.
    int looked = 0, answer = 0;
    for (int n = 1; ; n++) {
        looked++;
        if (n % 2 == 0) continue;            // filter: odd only
        int s = n * n;                       // map: square
        if (s > 50) {                        // find: the first over 50
            answer = s;
            break;
        }
    }
    printf("first odd square over 50: %d\n", answer);
    printf("numbers looked at: %d\n", looked);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <ranges>

int main() {
    int looked = 0;
    auto squares = std::views::iota(1)                  // 1, 2, 3, ... for ever
        | std::views::filter([&](int n) { looked++; return n % 2 == 1; })
        | std::views::transform([](int n) { return n * n; });
    for (int s : squares) {                             // nothing ran until now
        if (s > 50) {
            std::cout << "first odd square over 50: " << s << "\n";
            break;
        }
    }
    std::cout << "numbers looked at: " << looked << "\n";
}
`,
        java: prog`
import java.util.stream.IntStream;

public class Main {
    public static void main(String[] args) {
        int[] looked = {0};                             // a lambda may change an array item
        int answer = IntStream.iterate(1, n -> n + 1)   // 1, 2, 3, ... for ever
                .peek(n -> looked[0]++)
                .filter(n -> n % 2 == 1)
                .map(n -> n * n)
                .filter(s -> s > 50)
                .findFirst()                            // nothing ran until now
                .getAsInt();
        System.out.println("first odd square over 50: " + answer);
        System.out.println("numbers looked at: " + looked[0]);
    }
}
`,
        python: prog`
from itertools import count

looked = 0

def numbers():
    global looked
    for n in count(1):           # 1, 2, 3, ... for ever
        looked += 1
        yield n

odd = (n for n in numbers() if n % 2 == 1)     # nothing runs yet
squares = (n * n for n in odd)
answer = next(s for s in squares if s > 50)    # now it runs, up to the answer
print("first odd square over 50:", answer)
print("numbers looked at:", looked)
`,
        js: prog`
let looked = 0;
function* numbers() {
  for (let n = 1; ; n++) {       // 1, 2, 3, ... for ever
    looked++;
    yield n;
  }
}
const answer = numbers()         // iterator helpers: lazy, unlike array methods
  .filter((n) => n % 2 === 1)
  .map((n) => n * n)
  .find((s) => s > 50);
console.log("first odd square over 50:", answer);
console.log("numbers looked at:", looked);
`,
        go: prog`
package main

import (
	"fmt"
	"iter"
)

func main() {
	looked := 0
	var numbers iter.Seq[int] = func(yield func(int) bool) {
		for n := 1; ; n++ { // 1, 2, 3, ... for ever
			looked++
			if !yield(n) {
				return
			}
		}
	}
	answer := 0
	for n := range numbers {
		if n%2 == 0 {
			continue // filter: odd only
		}
		if s := n * n; s > 50 { // map, then find
			answer = s
			break // this also stops the sequence
		}
	}
	fmt.Println("first odd square over 50:", answer)
	fmt.Println("numbers looked at:", looked)
}
`,
        rust: prog`
fn main() {
    let mut looked = 0;
    let answer = (1..) // 1, 2, 3, ... for ever
        .inspect(|_| looked += 1)
        .filter(|n| n % 2 == 1)
        .map(|n| n * n)
        .find(|&s| s > 50) // nothing ran until now
        .unwrap();
    println!("first odd square over 50: {answer}");
    println!("numbers looked at: {looked}");
}
`,
      },
      out: {
        c: 'first odd square over 50: 81\nnumbers looked at: 9\n',
        cpp: 'first odd square over 50: 81\nnumbers looked at: 9\n',
        java: 'first odd square over 50: 81\nnumbers looked at: 9\n',
        python: 'first odd square over 50: 81\nnumbers looked at: 9\n',
        js: 'first odd square over 50: 81\nnumbers looked at: 9\n',
        go: 'first odd square over 50: 81\nnumbers looked at: 9\n',
        rust: 'first odd square over 50: 81\nnumbers looked at: 9\n',
      },
      note: 'The source is endless, yet each program looks at exactly 9 numbers: 9² = 81 is the first odd square over 50, and the pipeline stops there. An eager version could not even start, because it would try to build the whole endless list first.',
    },
    {
      t: 'compare',
      title: 'Lazy or eager?',
      rows: [
        { aspect: 'The usual chain', cells: { c: 'a loop (does one item at a time)', cpp: 'ranges: lazy; `<algorithm>` on containers: eager', java: 'streams: lazy', python: 'generators: lazy; list comprehensions: eager', js: 'array methods: eager; iterator helpers: lazy', go: 'a loop, or `iter.Seq`: lazy', rust: 'iterator chains: lazy' } },
        { aspect: 'Runs when', cells: { c: 'at once', cpp: 'the range is looped over', java: 'a terminal step: `toList`, `findFirst`, `sum`…', python: 'something asks: `next`, `list`, `for`…', js: 'the iterator is used', go: '`range` over it', rust: 'a consumer: `collect`, `find`, `sum`…' } },
        { aspect: 'Endless source', cells: { c: '`for (int n = 1; ; n++)`', cpp: '`std::views::iota(1)`', java: '`IntStream.iterate(1, n -> n + 1)`', python: '`itertools.count(1)`', js: 'a `function*` with an endless loop', go: 'an `iter.Seq` with an endless loop', rust: '`(1..)`' } },
        { aspect: 'Fold to one value (reduce)', cells: { c: 'a loop with a running total', cpp: '`std::accumulate(b, e, 0)`; `std::ranges::fold_left` (C++23)', java: '`.reduce(0, Integer::sum)`', python: '`functools.reduce(f, xs, 0)`, or just `sum(xs)`', js: '`xs.reduce((acc, x) => acc + x, 0)`', go: 'a loop with a running total', rust: '`.fold(0, |acc, x| acc + x)`, or `.sum()`' } },
      ],
    },
    {
      t: 'only',
      langs: ['java', 'rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A chain with no end step does nothing',
          md: 'In Java, `list.stream().map(x -> { System.out.println(x); return x; });` prints nothing: with no terminal step (`toList`, `forEach`, `count`…) the stream never runs. Rust warns about the same mistake: "iterators are lazy and do nothing unless consumed".',
        },
      ],
    },
    { t: 'check', ids: ['it-pip-count', 'it-pip-which', 'it-pip-java', 'it-pip-endless'] },
  ],
}

export const combine: Page = {
  id: 'combine',
  title: 'Counting, pairing and sorting',
  summary: 'The everyday helpers: the index with each item (enumerate), two lists side by side (zip), sorting by a key, and going backwards.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A handful of small helpers turn awkward index loops into clear ones.

- **The index too** (enumerate): Python \`enumerate(xs, start=1)\`, JavaScript \`xs.entries()\` or the second argument of \`forEach\`/\`map\`, Go's \`for i, x := range xs\`, Rust \`.enumerate()\`, C++23 \`std::views::enumerate\`. Java and C use a counting loop.
- **Two lists side by side** (zip): Python \`zip(a, b)\`, Rust \`a.iter().zip(b)\`, C++23 \`std::views::zip\`. It stops at the **shorter** list. Elsewhere, loop over the indexes.
- **Sort by a key**: say what to compare, not how. Python \`sorted(xs, key=…)\` (with \`reverse=True\` for largest first), Java \`Comparator.comparing(…)\`, Rust \`sort_by_key\`, JavaScript \`sort((a, b) => …)\`, C++ \`std::sort\` with a comparison, Go \`sort.Slice\`.
- **Backwards**: Python \`reversed(xs)\`, C++ \`rbegin()\`/\`rend()\`, Rust \`.rev()\`, Go \`slices.Reverse\` (on a copy), Java \`Collections.reverse\` (in place). JavaScript's \`reverse()\` reverses the array **in place**; \`toReversed()\` makes a copy.

A common use of zip: keeping two lists that belong together, such as names and marks, in step while you sort them. Pair them up first, then sort the pairs, so each name stays with its own mark.`,
    },
    {
      t: 'lab',
      title: 'A ranked list',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    const char *names[] = {"asha", "ravi", "meena"};
    int marks[] = {91, 78, 85};
    int n = 3;
    int order[] = {0, 1, 2};               // sort positions, so name and mark stay together
    for (int i = 0; i < n; i++) {          // a small selection sort, best mark first
        for (int j = i + 1; j < n; j++) {
            if (marks[order[j]] > marks[order[i]]) {
                int t = order[i];
                order[i] = order[j];
                order[j] = t;
            }
        }
    }
    for (int r = 0; r < n; r++) {
        printf("%d. %s %d\n", r + 1, names[order[r]], marks[order[r]]);
    }
    printf("reversed:");
    for (int i = n - 1; i >= 0; i--) printf(" %s", names[i]);
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::string> names = {"asha", "ravi", "meena"};
    std::vector<int> marks = {91, 78, 85};
    std::vector<std::pair<std::string, int>> rows;          // pair them up (zip)
    for (std::size_t i = 0; i < names.size(); i++) rows.push_back({names[i], marks[i]});
    std::sort(rows.begin(), rows.end(), [](const auto &a, const auto &b) {
        return a.second > b.second;                         // best mark first
    });
    for (std::size_t r = 0; r < rows.size(); r++) {         // count as you go
        std::cout << r + 1 << ". " << rows[r].first << " " << rows[r].second << "\n";
    }
    std::cout << "reversed:";
    for (auto it = names.rbegin(); it != names.rend(); ++it) std::cout << " " << *it;
    std::cout << "\n";
}
`,
        java: prog`
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class Main {
    record Row(String name, int mark) {}

    public static void main(String[] args) {
        List<String> names = List.of("asha", "ravi", "meena");
        List<Integer> marks = List.of(91, 78, 85);
        List<Row> rows = new ArrayList<>();
        for (int i = 0; i < names.size(); i++) {
            rows.add(new Row(names.get(i), marks.get(i)));      // pair them up (zip)
        }
        rows.sort(Comparator.comparingInt(Row::mark).reversed()); // best mark first
        for (int r = 0; r < rows.size(); r++) {
            System.out.println((r + 1) + ". " + rows.get(r).name() + " " + rows.get(r).mark());
        }
        List<String> back = new ArrayList<>(names);             // a copy: List.of cannot change
        Collections.reverse(back);
        System.out.println("reversed: " + String.join(" ", back));
    }
}
`,
        python: prog`
names = ["asha", "ravi", "meena"]
marks = [91, 78, 85]
rows = sorted(zip(names, marks), key=lambda row: row[1], reverse=True)
for rank, (name, mark) in enumerate(rows, start=1):
    print(f"{rank}. {name} {mark}")
print("reversed:", *reversed(names))
`,
        js: prog`
const names = ["asha", "ravi", "meena"];
const marks = [91, 78, 85];
const rows = names.map((name, i) => [name, marks[i]]);  // pair them up by index
rows.sort((a, b) => b[1] - a[1]);                        // best mark first
for (const [i, [name, mark]] of rows.entries()) {         // entries(): [index, item]
  console.log(${BT}${'$'}{i + 1}. ${'$'}{name} ${'$'}{mark}${BT});
}
console.log("reversed:", names.toReversed().join(" ")); // a copy; reverse() changes names
`,
        go: prog`
package main

import (
	"fmt"
	"slices"
	"sort"
)

func main() {
	names := []string{"asha", "ravi", "meena"}
	marks := []int{91, 78, 85}
	type row struct {
		name string
		mark int
	}
	rows := make([]row, len(names))
	for i := range names { // pair them up by index
		rows[i] = row{names[i], marks[i]}
	}
	sort.Slice(rows, func(a, b int) bool { return rows[a].mark > rows[b].mark })
	for i, r := range rows { // range gives the index too
		fmt.Printf("%d. %s %d\n", i+1, r.name, r.mark)
	}
	back := slices.Clone(names)
	slices.Reverse(back)
	fmt.Print("reversed:")
	for _, n := range back {
		fmt.Print(" ", n)
	}
	fmt.Println()
}
`,
        rust: prog`
fn main() {
    let names = ["asha", "ravi", "meena"];
    let marks = [91, 78, 85];
    let mut rows: Vec<(&str, i32)> = names.iter().copied().zip(marks.iter().copied()).collect();
    rows.sort_by(|a, b| b.1.cmp(&a.1)); // best mark first
    for (i, (name, mark)) in rows.iter().enumerate() {
        println!("{}. {name} {mark}", i + 1);
    }
    let back: Vec<&str> = names.iter().rev().copied().collect();
    println!("reversed: {}", back.join(" "));
}
`,
      },
      out: {
        c: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
        cpp: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
        java: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
        python: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
        js: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
        go: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
        rust: '1. asha 91\n2. meena 85\n3. ravi 78\nreversed: meena ravi asha\n',
      },
      note: 'Sorting the pairs keeps each name with its own mark. Sorting only the marks would have left ravi beside 85, which is meena\'s mark. The ranks are counted while printing, so they always start at 1.',
    },
    {
      t: 'compare',
      title: 'Everyday helpers',
      rows: [
        { aspect: 'Index and item', cells: { c: '`for (int i = 0; i < n; i++)`', cpp: 'a counting loop (C++23 `views::enumerate`)', java: 'a counting loop', python: '`for i, x in enumerate(xs)`', js: '`for (const [i, x] of xs.entries())`', go: '`for i, x := range xs`', rust: '`for (i, x) in xs.iter().enumerate()`' } },
        { aspect: 'Two lists together', cells: { c: 'one index for both', cpp: 'one index (C++23 `views::zip`)', java: 'one index', python: '`zip(a, b)`', js: '`a.map((x, i) => [x, b[i]])`', go: 'one index', rust: '`a.iter().zip(b.iter())`' } },
        { aspect: 'Sort by a key, largest first', cells: { c: '`qsort` with a compare function', cpp: '`std::sort(…, [](a, b) { return a.k > b.k; })`', java: '`Comparator.comparing(…).reversed()`', python: '`sorted(xs, key=…, reverse=True)`', js: '`xs.sort((a, b) => b.k - a.k)`', go: '`sort.Slice(xs, func(i, j int) bool {…})`', rust: '`xs.sort_by(|a, b| b.k.cmp(&a.k))`' } },
        { aspect: 'Backwards, as a copy', cells: { c: 'a loop from n − 1 down', cpp: '`std::vector(xs.rbegin(), xs.rend())`', java: 'copy, then `Collections.reverse`', python: '`xs[::-1]` or `reversed(xs)`', js: '`xs.toReversed()`', go: '`slices.Clone`, then `slices.Reverse`', rust: '`xs.iter().rev()`' } },
      ],
    },
    {
      t: 'only',
      langs: ['js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'sort() compares text',
          md: '`[10, 9, 1].sort()` gives `[1, 10, 9]`: without a compare function, JavaScript sorts numbers as strings. Always pass one for numbers: `sort((a, b) => a - b)`. `sort` and `reverse` also change the array itself; `toSorted` and `toReversed` return a copy.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'zip stops at the shorter list',
          md: '`list(zip([1, 2, 3], "ab"))` is `[(1, \'a\'), (2, \'b\')]`: the 3 is dropped without a word. Pass `strict=True` (Python 3.10+) to get an error when the lengths differ, or use `itertools.zip_longest` to fill the gaps.',
        },
      ],
    },
    { t: 'check', ids: ['it-cmb-zip', 'it-cmb-enum', 'it-cmb-js', 'it-cmb-order'] },
  ],
}
