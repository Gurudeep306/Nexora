import type { Page } from '@/learn/types'
import { prog, BT } from '../prog'

/*
 * Maps and sets — pages 4 and 5: ordered maps, and what makes a good key.
 */

export const ordered: Page = {
  id: 'ordered',
  title: 'Ordered maps',
  summary: 'TreeMap, std::map and BTreeMap keep their keys sorted, so the smallest, the largest and everything in between come out in order. Python and JavaScript keep the order keys were added, which is different.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A hash map is fastest, but its keys come out in no useful order. When order matters (a leaderboard by name, events by time, "the first key after 10:00"), use an **ordered map**:

- **C++** \`std::map\` and \`std::set\`
- **Java** \`TreeMap\` and \`TreeSet\`
- **Rust** \`BTreeMap\` and \`BTreeSet\`

They keep the keys in a **search tree**: smaller keys to one side, larger to the other, kept balanced. Every operation costs about **log₂ n** comparisons instead of one hash (20 comparisons for a million keys), and in return the keys are always sorted. That also gives you the smallest and largest key, and "the next key after x", for free.

Two look-alikes are **not** sorted:

- **Python's \`dict\`** and **JavaScript's \`Map\`** remember the order keys were **added** (insertion order). Handy, and guaranteed, but not sorted.
- **Go** has no ordered map at all: sort the keys yourself.

The keys must have an order: numbers and strings do; for your own types you supply a comparison.`,
    },
    { t: 'viz', algo: 'pl-map-tree', caption: 'Each new key walks down the tree, left if smaller, right if larger. Reading left to right gives the keys in order.' },
    {
      t: 'lab',
      title: 'Scores in name order',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct score { const char *name; int points; };

static int by_name(const void *a, const void *b) {
    return strcmp(((const struct score *)a)->name, ((const struct score *)b)->name);
}

int main(void) {
    // No ordered map in C: keep an array and sort it by key.
    struct score s[] = {{"divya", 91}, {"anil", 72}, {"chetan", 65}, {"bina", 88}};
    int n = sizeof s / sizeof s[0];
    qsort(s, (size_t)n, sizeof s[0], by_name);
    printf("in key order:\n");
    for (int i = 0; i < n; i++) printf("%s %d\n", s[i].name, s[i].points);
    printf("first: %s\n", s[0].name);
    printf("last: %s\n", s[n - 1].name);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> scores;           // kept sorted by key
    scores["divya"] = 91;
    scores["anil"] = 72;
    scores["chetan"] = 65;
    scores["bina"] = 88;
    std::cout << "in key order:\n";
    for (const auto &[name, points] : scores) {
        std::cout << name << " " << points << "\n";
    }
    std::cout << "first: " << scores.begin()->first << "\n";
    std::cout << "last: " << scores.rbegin()->first << "\n";
}
`,
        java: prog`
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        TreeMap<String, Integer> scores = new TreeMap<>();   // kept sorted by key
        scores.put("divya", 91);
        scores.put("anil", 72);
        scores.put("chetan", 65);
        scores.put("bina", 88);
        System.out.println("in key order:");
        for (Map.Entry<String, Integer> e : scores.entrySet()) {
            System.out.println(e.getKey() + " " + e.getValue());
        }
        System.out.println("first: " + scores.firstKey());
        System.out.println("last: " + scores.lastKey());
    }
}
`,
        python: prog`
scores = {"divya": 91, "anil": 72, "chetan": 65, "bina": 88}
# A dict keeps the order keys were added, not sorted order.
print("in key order:")
for name in sorted(scores):
    print(name, scores[name])
print("first:", min(scores))
print("last:", max(scores))
`,
        js: prog`
const scores = new Map([["divya", 91], ["anil", 72], ["chetan", 65], ["bina", 88]]);
// A Map keeps the order keys were added, not sorted order.
const names = [...scores.keys()].sort();
console.log("in key order:");
for (const name of names) {
  console.log(${BT}${'$'}{name} ${'$'}{scores.get(name)}${BT});
}
console.log("first:", names[0]);
console.log("last:", names[names.length - 1]);
`,
        go: prog`
package main

import (
	"fmt"
	"sort"
)

func main() {
	scores := map[string]int{"divya": 91, "anil": 72, "chetan": 65, "bina": 88}
	names := make([]string, 0, len(scores))
	for name := range scores {
		names = append(names, name)
	}
	sort.Strings(names) // Go has no ordered map: sort the keys
	fmt.Println("in key order:")
	for _, name := range names {
		fmt.Println(name, scores[name])
	}
	fmt.Println("first:", names[0])
	fmt.Println("last:", names[len(names)-1])
}
`,
        rust: prog`
use std::collections::BTreeMap;

fn main() {
    let mut scores = BTreeMap::new(); // kept sorted by key
    scores.insert("divya", 91);
    scores.insert("anil", 72);
    scores.insert("chetan", 65);
    scores.insert("bina", 88);
    println!("in key order:");
    for (name, points) in &scores {
        println!("{name} {points}");
    }
    println!("first: {}", scores.first_key_value().unwrap().0);
    println!("last: {}", scores.last_key_value().unwrap().0);
}
`,
      },
      out: {
        c: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
        cpp: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
        java: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
        python: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
        js: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
        go: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
        rust: 'in key order:\nanil 72\nbina 88\nchetan 65\ndivya 91\nfirst: anil\nlast: divya\n',
      },
      note: 'The names were added as divya, anil, chetan, bina. C++, Java and Rust print them sorted with no extra work; the other four sort a copy of the keys first. Sorting once at the end is fine; when you need order after every change, an ordered map is the right tool.',
    },
    {
      t: 'compare',
      title: 'Ordered maps',
      rows: [
        { aspect: 'Sorted map', cells: { c: 'a sorted array, or your own tree', cpp: '`std::map`', java: '`TreeMap`', python: 'none built in: `sorted(d)`', js: 'none built in: sort the keys', go: 'none: sort the keys', rust: '`BTreeMap`' } },
        { aspect: 'Smallest key', cells: { c: '`a[0]` after sorting', cpp: '`m.begin()->first`', java: '`m.firstKey()`', python: '`min(d)`', js: 'sort, then `[0]`', go: 'sort, then `[0]`', rust: '`m.first_key_value()`' } },
        { aspect: 'First key ≥ x', cells: { c: 'binary search', cpp: '`m.lower_bound(x)`', java: '`m.ceilingKey(x)`', python: '`bisect` on a sorted list', js: 'your own binary search', go: '`sort.SearchStrings`', rust: '`m.range(x..).next()`' } },
        { aspect: 'Plain map keeps', cells: { c: 'n/a', cpp: 'no order', java: 'no order (`LinkedHashMap`: added order)', python: 'the order added', js: 'the order added', go: 'random order', rust: 'no order' } },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Hash or tree?',
      md: 'Use a hash map by default: one step per operation. Use an ordered map when you need the keys in order often, or questions like "smallest", "largest" or "first after x". If you only need sorted output once, at the end, a hash map plus one sort is simpler and faster.',
    },
    { t: 'check', ids: ['ms-ord-print', 'ms-ord-py', 'ms-ord-cost', 'ms-ord-which'] },
  ],
}

export const keys: Page = {
  id: 'keys',
  title: 'What makes a good key',
  summary: 'A key must hash and compare the same way for as long as it is in the map. Why Python refuses lists as keys, why a JavaScript Set of arrays does not remove repeats, and how to key a map by two values.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A hash map finds a key in two moves: **hash** it to pick a bucket, then compare with **==** inside that bucket. That only works if two rules hold:

1. **Equal keys must have equal hashes.** If two equal keys could hash differently, they would land in different buckets and the map would hold both.
2. **A key must not change while it is in the map.** If it changes, its hash changes, and the map looks in the wrong bucket: the entry is still there but can never be found.

That is why the languages are careful about keys:

- **Python** only accepts **hashable** keys: numbers, strings, tuples. A list can change, so \`{[1, 2]: "x"}\` is a \`TypeError\`. Use a tuple: \`(1, 2)\`.
- **Java** uses \`equals\` and \`hashCode\`. Strings and records get both right. A class of your own must override **both**, or two equal objects count as different keys.
- **JavaScript**'s \`Map\` and \`Set\` compare objects and arrays by **identity**: \`[1, 2]\` and another \`[1, 2]\` are two different keys. Turn the value into a string (\`"1,2"\`) to key by content.
- **Go** allows any type that can be compared with \`==\`: numbers, strings, arrays and structs of them, but not slices or maps.
- **Rust** needs \`Eq + Hash\` (a \`#[derive]\` gives both), and the borrow checker stops you changing a key while the map holds it.
- **C++** \`unordered_map\` needs a \`std::hash\` for the key: built in for numbers and strings, not for \`std::pair\`. \`std::map\` only needs \`<\`, so pairs work there.

A key made of **two values** (a grid position, a date and a room) is the most common case: a tuple, a record, a struct, a pair, or in JavaScript a string.`,
    },
    {
      t: 'lab',
      title: 'Places on a grid',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

struct point { int x, y; };

int main(void) {
    const char *moves = "RRUULLDDRU";
    struct point seen[32] = {{0, 0}};            // the start counts as seen
    int n = 1, again = 0, x = 0, y = 0;
    for (const char *m = moves; *m; m++) {
        switch (*m) {
            case 'R': x++; break;
            case 'L': x--; break;
            case 'U': y++; break;
            case 'D': y--; break;
        }
        int found = 0;
        for (int j = 0; j < n; j++) {
            if (seen[j].x == x && seen[j].y == y) found = 1;   // compare both parts
        }
        if (found) again++;
        else seen[n++] = (struct point){x, y};
    }
    printf("moves: %zu\n", strlen(moves));
    printf("places visited: %d\n", n);
    printf("landed on a seen place: %d\n", again);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <set>
#include <string>
#include <utility>

int main() {
    std::string moves = "RRUULLDDRU";
    std::set<std::pair<int, int>> seen = {{0, 0}};  // pairs have <, so std::set works
    int x = 0, y = 0, again = 0;
    for (char m : moves) {
        if (m == 'R') x++;
        if (m == 'L') x--;
        if (m == 'U') y++;
        if (m == 'D') y--;
        if (!seen.insert({x, y}).second) again++;   // .second: was it new?
    }
    std::cout << "moves: " << moves.size() << "\n";
    std::cout << "places visited: " << seen.size() << "\n";
    std::cout << "landed on a seen place: " << again << "\n";
}
`,
        java: prog`
import java.util.HashSet;
import java.util.Set;

public class Main {
    record Point(int x, int y) {}   // a record gets equals and hashCode for free

    public static void main(String[] args) {
        String moves = "RRUULLDDRU";
        Set<Point> seen = new HashSet<>();
        seen.add(new Point(0, 0));
        int x = 0, y = 0, again = 0;
        for (char m : moves.toCharArray()) {
            if (m == 'R') x++;
            if (m == 'L') x--;
            if (m == 'U') y++;
            if (m == 'D') y--;
            if (!seen.add(new Point(x, y))) again++;   // add says false for a repeat
        }
        System.out.println("moves: " + moves.length());
        System.out.println("places visited: " + seen.size());
        System.out.println("landed on a seen place: " + again);
    }
}
`,
        python: prog`
moves = "RRUULLDDRU"
step = {"R": (1, 0), "L": (-1, 0), "U": (0, 1), "D": (0, -1)}
x = y = again = 0
seen = {(0, 0)}                      # a tuple can be a key; a list cannot
for m in moves:
    dx, dy = step[m]
    x, y = x + dx, y + dy
    if (x, y) in seen:
        again += 1
    seen.add((x, y))
print("moves:", len(moves))
print("places visited:", len(seen))
print("landed on a seen place:", again)
`,
        js: prog`
const moves = "RRUULLDDRU";
// [x, y] arrays would all be different keys: key by a string instead
const seen = new Set(["0,0"]);
let x = 0, y = 0, again = 0;
for (const m of moves) {
  if (m === "R") x++;
  if (m === "L") x--;
  if (m === "U") y++;
  if (m === "D") y--;
  const key = ${BT}${'$'}{x},${'$'}{y}${BT};
  if (seen.has(key)) again++;
  seen.add(key);
}
console.log("moves:", moves.length);
console.log("places visited:", seen.size);
console.log("landed on a seen place:", again);
`,
        go: prog`
package main

import "fmt"

type point struct{ x, y int } // a struct of comparable fields can be a key

func main() {
	moves := "RRUULLDDRU"
	seen := map[point]bool{{0, 0}: true}
	x, y, again := 0, 0, 0
	for _, m := range moves {
		switch m {
		case 'R':
			x++
		case 'L':
			x--
		case 'U':
			y++
		case 'D':
			y--
		}
		p := point{x, y}
		if seen[p] {
			again++
		}
		seen[p] = true
	}
	fmt.Println("moves:", len(moves))
	fmt.Println("places visited:", len(seen))
	fmt.Println("landed on a seen place:", again)
}
`,
        rust: prog`
use std::collections::HashSet;

fn main() {
    let moves = "RRUULLDDRU";
    let mut seen: HashSet<(i32, i32)> = HashSet::new(); // tuples are Eq + Hash
    seen.insert((0, 0));
    let (mut x, mut y, mut again) = (0, 0, 0);
    for m in moves.chars() {
        match m {
            'R' => x += 1,
            'L' => x -= 1,
            'U' => y += 1,
            'D' => y -= 1,
            _ => {}
        }
        if !seen.insert((x, y)) {
            again += 1; // insert says false for a repeat
        }
    }
    println!("moves: {}", moves.len());
    println!("places visited: {}", seen.len());
    println!("landed on a seen place: {again}");
}
`,
      },
      out: {
        c: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
        cpp: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
        java: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
        python: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
        js: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
        go: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
        rust: 'moves: 10\nplaces visited: 9\nlanded on a seen place: 2\n',
      },
      note: 'The walk goes round a 2 × 2 square back to (0, 0), then R lands on (1, 0) again and U reaches (1, 1), the only new place after the square. Each key is a position made of two numbers, compared as one value.',
    },
    {
      t: 'compare',
      title: 'A key of two values',
      rows: [
        { aspect: 'Key type', cells: { c: 'a struct, compared field by field', cpp: '`std::pair<int, int>`', java: '`record Point(int x, int y)`', python: '`(x, y)`, a tuple', js: '`` `${x},${y}` ``, a string', go: '`struct{ x, y int }`', rust: '`(i32, i32)`' } },
        { aspect: 'Not allowed as a key', cells: { c: 'n/a', cpp: '`pair` in `unordered_map` without a hash', java: 'allowed, but a mutable key breaks the map', python: 'a list, set or dict (`TypeError`)', js: 'allowed, but compared by identity', go: 'a slice, map or function (compile error)', rust: '`f64` (no `Eq`)' } },
        { aspect: 'Your own type as a key', cells: { c: 'your own compare', cpp: '`operator<` (map) or a hash (unordered)', java: 'override `equals` and `hashCode`', python: 'define `__eq__` and `__hash__`', js: 'turn it into a string', go: 'works if every field is comparable', rust: '`#[derive(PartialEq, Eq, Hash)]`' } },
      ],
    },
    {
      t: 'only',
      langs: ['java'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'equals without hashCode',
          md: 'A class that overrides `equals` but not `hashCode` breaks every `HashMap` and `HashSet` it goes into: two equal objects get different hashes, land in different buckets, and both stay in the set. Override both, or use a `record`, which writes both for you.',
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
          title: 'A Set of arrays keeps the repeats',
          md: '`new Set([[0, 0], [0, 0]]).size` is 2: the two arrays have the same contents but are different objects, and `Set` compares objects by identity. The same goes for `Map` keys and `includes`. Key by a string such as `"0,0"` when you mean the contents.',
        },
      ],
    },
    { t: 'check', ids: ['ms-key-py', 'ms-key-js', 'ms-key-rule', 'ms-key-java'] },
  ],
}
