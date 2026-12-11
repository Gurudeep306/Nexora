import type { Page } from '@/learn/types'
import { prog, BT } from '../prog'

/*
 * Maps and sets — pages 1 to 3: maps, sets, and counting and grouping.
 */

export const maps: Page = {
  id: 'maps',
  title: 'Maps',
  summary: 'A map stores values under keys: put, get, check, remove. How a hash map finds a key in one step, and what each language does when the key is missing.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A **map** (also called a dictionary, hash map or associative array) stores **values under keys**: a name → a mark, a word → how often it appears, a roll number → a student. Each key appears at most once; putting a value under an existing key **replaces** the old one.

Every language has one built in, except C:

- **C++** \`std::unordered_map\` (hash) and \`std::map\` (sorted)
- **Java** \`HashMap\` and \`TreeMap\`
- **Python** \`dict\`, written \`{"asha": 91}\`
- **JavaScript** \`Map\` (plain objects \`{}\` also work for string keys)
- **Go** \`map[string]int\`
- **Rust** \`HashMap\` and \`BTreeMap\`

A **hash map** is fast because it never searches the whole map. It turns the key into a number, its **hash**, and the hash picks one **bucket**. The key can only be in that bucket, so a lookup compares the key with just the few keys there. Putting, getting and removing take about the same time with ten keys or ten million: **O(1) on average**.`,
    },
    { t: 'viz', algo: 'pl-map-get', caption: 'Hash the key, go straight to its bucket, compare only there. Try a key that is not in the map.' },
    {
      t: 'lab',
      title: 'Marks by name',
      code: {
        c: prog`
#include <stdio.h>
#include <string.h>

// C has no map in its library. This one is an array searched from the
// start: fine for a handful of keys, slow for many (a real one hashes).
struct entry { const char *key; int value; };
static struct entry map[10];
static int count = 0;

static int find(const char *key) {
    for (int i = 0; i < count; i++) {
        if (strcmp(map[i].key, key) == 0) return i;
    }
    return -1;                                   // not there
}

static void put(const char *key, int value) {
    int i = find(key);
    if (i >= 0) {
        map[i].value = value;                    // the key is there: replace
    } else {
        map[count].key = key;                    // a new key
        map[count].value = value;
        count++;
    }
}

static void erase(const char *key) {
    int i = find(key);
    if (i >= 0) map[i] = map[--count];           // move the last entry into the gap
}

int main(void) {
    put("asha", 91);
    put("ravi", 78);
    put("meena", 85);
    put("ravi", 80);                             // replaces 78
    printf("asha: %d\n", map[find("asha")].value);
    printf("ravi: %d\n", map[find("ravi")].value);
    int j = find("john");
    if (j < 0) printf("john: not found\n");
    else printf("john: %d\n", map[j].value);
    erase("meena");
    printf("size after removing meena: %d\n", count);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <string>
#include <unordered_map>

int main() {
    std::unordered_map<std::string, int> marks;
    marks["asha"] = 91;
    marks["ravi"] = 78;
    marks["meena"] = 85;
    marks["ravi"] = 80;                                  // replaces 78
    std::cout << "asha: " << marks.at("asha") << "\n";   // at() throws if missing
    std::cout << "ravi: " << marks.at("ravi") << "\n";
    auto it = marks.find("john");                        // find never adds a key
    if (it == marks.end()) std::cout << "john: not found\n";
    else std::cout << "john: " << it->second << "\n";
    marks.erase("meena");
    std::cout << "size after removing meena: " << marks.size() << "\n";
}
`,
        java: prog`
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> marks = new HashMap<>();
        marks.put("asha", 91);
        marks.put("ravi", 78);
        marks.put("meena", 85);
        marks.put("ravi", 80);                           // replaces 78
        System.out.println("asha: " + marks.get("asha"));
        System.out.println("ravi: " + marks.get("ravi"));
        Integer j = marks.get("john");                   // null if missing
        System.out.println("john: " + (j == null ? "not found" : j));
        marks.remove("meena");
        System.out.println("size after removing meena: " + marks.size());
    }
}
`,
        python: prog`
marks = {"asha": 91, "ravi": 78, "meena": 85}
marks["ravi"] = 80                               # replaces 78
print("asha:", marks["asha"])
print("ravi:", marks["ravi"])
print("john:", marks.get("john", "not found"))   # marks["john"] would raise KeyError
del marks["meena"]
print("size after removing meena:", len(marks))
`,
        js: prog`
const marks = new Map([["asha", 91], ["ravi", 78], ["meena", 85]]);
marks.set("ravi", 80);                           // replaces 78
console.log("asha:", marks.get("asha"));
console.log("ravi:", marks.get("ravi"));
console.log("john:", marks.has("john") ? marks.get("john") : "not found");
marks.delete("meena");
console.log("size after removing meena:", marks.size);
`,
        go: prog`
package main

import "fmt"

func main() {
	marks := map[string]int{"asha": 91, "ravi": 78, "meena": 85}
	marks["ravi"] = 80 // replaces 78
	fmt.Println("asha:", marks["asha"])
	fmt.Println("ravi:", marks["ravi"])
	if v, ok := marks["john"]; ok { // marks["john"] alone would give 0
		fmt.Println("john:", v)
	} else {
		fmt.Println("john: not found")
	}
	delete(marks, "meena")
	fmt.Println("size after removing meena:", len(marks))
}
`,
        rust: prog`
use std::collections::HashMap;

fn main() {
    let mut marks = HashMap::new();
    marks.insert("asha", 91);
    marks.insert("ravi", 78);
    marks.insert("meena", 85);
    marks.insert("ravi", 80); // replaces 78
    println!("asha: {}", marks["asha"]); // panics if missing
    println!("ravi: {}", marks["ravi"]);
    match marks.get("john") {
        Some(v) => println!("john: {v}"),
        None => println!("john: not found"),
    }
    marks.remove("meena");
    println!("size after removing meena: {}", marks.len());
}
`,
      },
      out: {
        c: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
        cpp: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
        java: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
        python: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
        js: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
        go: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
        rust: 'asha: 91\nravi: 80\njohn: not found\nsize after removing meena: 2\n',
      },
      note: 'Putting "ravi" a second time did not add a second ravi: it replaced 78 with 80. The C version searches its array from the start every time, which is exactly the slow way a hash map avoids.',
    },
    {
      t: 'compare',
      title: 'A map',
      rows: [
        { aspect: 'Put', cells: { c: 'your own code', cpp: '`m[k] = v`', java: '`m.put(k, v)`', python: '`m[k] = v`', js: '`m.set(k, v)`', go: '`m[k] = v`', rust: '`m.insert(k, v)`' } },
        { aspect: 'Get a missing key', cells: { c: 'your own code', cpp: '`m[k]` adds k with 0; `m.at(k)` throws', java: '`m.get(k)` is `null`', python: '`m[k]` raises `KeyError`; `m.get(k)` is `None`', js: '`m.get(k)` is `undefined`', go: '`m[k]` is 0; `v, ok := m[k]` tells you', rust: '`m[k]` panics; `m.get(k)` is `None`' } },
        { aspect: 'Is it there?', cells: { c: 'your own code', cpp: '`m.contains(k)` (C++20)', java: '`m.containsKey(k)`', python: '`k in m`', js: '`m.has(k)`', go: '`_, ok := m[k]`', rust: '`m.contains_key(k)`' } },
        { aspect: 'Remove', cells: { c: 'your own code', cpp: '`m.erase(k)`', java: '`m.remove(k)`', python: '`del m[k]`', js: '`m.delete(k)`', go: '`delete(m, k)`', rust: '`m.remove(k)`' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Reading with [] adds the key',
          md: '`if (marks["john"] > 50)` quietly adds "john" with mark 0, so the map grows every time you check a name. Use `find`, `contains` or `at` to read; keep `[]` for writing.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A missing key reads as 0',
          md: '`marks["john"]` gives 0, the zero value, with no error, so a missing student looks like one who scored 0. Ask with two results: `v, ok := marks["john"]`. Writing to a nil map (`var m map[string]int` without `make`) panics.',
        },
      ],
    },
    { t: 'check', ids: ['ms-map-replace', 'ms-map-missing', 'ms-map-cpp', 'ms-map-cost'] },
  ],
}

export const sets: Page = {
  id: 'sets',
  title: 'Sets',
  summary: 'A set holds each value at most once and answers "is it there?" fast. Removing repeats, and union, intersection and difference.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A **set** is a map with keys only: it holds each value **at most once** and answers "is x in it?" in one step. Adding a value that is already there does nothing.

Sets are the natural tool for two jobs:

1. **Removing repeats**: put everything in a set, and what is left is one of each.
2. **Comparing groups**: the **union** (in either), the **intersection** (in both) and the **difference** (in the first but not the second).

Each language has a hash set and a sorted set: \`HashSet\`/\`TreeSet\` in Java, \`std::unordered_set\`/\`std::set\` in C++, \`HashSet\`/\`BTreeSet\` in Rust. Python has \`set\` (with \`|\`, \`&\` and \`-\` for the three operations) and JavaScript has \`Set\`. **Go has no set type**: the custom is a \`map[T]bool\` (or \`map[T]struct{}\`, which takes no room for the values).

A hash set has **no order**. When the output must be in order, sort it, or use a sorted set.`,
    },
    {
      t: 'lab',
      title: 'Repeats and two groups',
      code: {
        c: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int by_text(const void *a, const void *b) {
    return strcmp(*(const char *const *)a, *(const char *const *)b);
}

int main(void) {
    const char *colours[] = {"red", "green", "red", "blue", "green", "red"};
    const char *unique[6];
    int n = 0;
    for (int i = 0; i < 6; i++) {
        bool seen = false;
        for (int j = 0; j < n; j++) {
            if (strcmp(unique[j], colours[i]) == 0) seen = true;
        }
        if (!seen) unique[n++] = colours[i];     // keep the first of each
    }
    qsort(unique, (size_t)n, sizeof unique[0], by_text);
    printf("unique colours: %d\n", n);
    for (int i = 0; i < n; i++) printf("%s%s", i ? " " : "", unique[i]);
    printf("\n");

    // A set of small numbers: one true/false flag per possible value.
    bool a[10] = {false}, b[10] = {false};
    a[1] = a[2] = a[3] = a[4] = true;
    b[3] = b[4] = b[5] = true;
    printf("union:");
    for (int x = 0; x < 10; x++) if (a[x] || b[x]) printf(" %d", x);
    printf("\nboth:");
    for (int x = 0; x < 10; x++) if (a[x] && b[x]) printf(" %d", x);
    printf("\nonly in a:");
    for (int x = 0; x < 10; x++) if (a[x] && !b[x]) printf(" %d", x);
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <set>
#include <string>
#include <vector>

void show(const std::string &label, const std::set<int> &s) {
    std::cout << label;
    for (int x : s) std::cout << " " << x;
    std::cout << "\n";
}

int main() {
    std::vector<std::string> colours = {"red", "green", "red", "blue", "green", "red"};
    std::set<std::string> unique(colours.begin(), colours.end());   // sorted, no repeats
    std::cout << "unique colours: " << unique.size() << "\n";
    bool first = true;
    for (const auto &c : unique) {
        std::cout << (first ? "" : " ") << c;
        first = false;
    }
    std::cout << "\n";

    std::set<int> a = {1, 2, 3, 4}, b = {3, 4, 5};
    std::set<int> all = a, both, only;
    all.insert(b.begin(), b.end());
    for (int x : a) {
        if (b.contains(x)) both.insert(x);
        else only.insert(x);
    }
    show("union:", all);
    show("both:", both);
    show("only in a:", only);
}
`,
        java: prog`
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class Main {
    static String show(Set<Integer> s) {
        StringBuilder sb = new StringBuilder();
        for (int x : s) {
            if (sb.length() > 0) sb.append(' ');
            sb.append(x);
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        List<String> colours = List.of("red", "green", "red", "blue", "green", "red");
        Set<String> unique = new TreeSet<>(colours);    // TreeSet: sorted, no repeats
        System.out.println("unique colours: " + unique.size());
        System.out.println(String.join(" ", unique));

        Set<Integer> a = new TreeSet<>(List.of(1, 2, 3, 4));
        Set<Integer> b = new TreeSet<>(List.of(3, 4, 5));
        Set<Integer> union = new TreeSet<>(a);
        union.addAll(b);
        Set<Integer> both = new TreeSet<>(a);
        both.retainAll(b);                              // keep only what b also has
        Set<Integer> only = new TreeSet<>(a);
        only.removeAll(b);
        System.out.println("union: " + show(union));
        System.out.println("both: " + show(both));
        System.out.println("only in a: " + show(only));
    }
}
`,
        python: prog`
colours = ["red", "green", "red", "blue", "green", "red"]
unique = set(colours)
print("unique colours:", len(unique))
print(*sorted(unique))            # a set has no order: sort to print

a = {1, 2, 3, 4}
b = {3, 4, 5}
print("union:", *sorted(a | b))
print("both:", *sorted(a & b))
print("only in a:", *sorted(a - b))
`,
        js: prog`
const colours = ["red", "green", "red", "blue", "green", "red"];
const unique = new Set(colours);
console.log("unique colours:", unique.size);
console.log([...unique].sort().join(" "));

const a = new Set([1, 2, 3, 4]);
const b = new Set([3, 4, 5]);
const show = (xs) => [...xs].sort((x, y) => x - y).join(" ");
console.log("union:", show(new Set([...a, ...b])));
console.log("both:", show([...a].filter((x) => b.has(x))));
console.log("only in a:", show([...a].filter((x) => !b.has(x))));
`,
        go: prog`
package main

import (
	"fmt"
	"sort"
	"strings"
)

func show(label string, xs []int) {
	sort.Ints(xs) // map order is random: sort to print
	fmt.Print(label)
	for _, x := range xs {
		fmt.Print(" ", x)
	}
	fmt.Println()
}

func main() {
	colours := []string{"red", "green", "red", "blue", "green", "red"}
	unique := map[string]bool{} // Go has no set type: a map to bool
	for _, c := range colours {
		unique[c] = true
	}
	names := make([]string, 0, len(unique))
	for c := range unique {
		names = append(names, c)
	}
	sort.Strings(names)
	fmt.Println("unique colours:", len(unique))
	fmt.Println(strings.Join(names, " "))

	a := map[int]bool{1: true, 2: true, 3: true, 4: true}
	b := map[int]bool{3: true, 4: true, 5: true}
	var union, both, only []int
	for x := range a {
		union = append(union, x)
		if b[x] {
			both = append(both, x)
		} else {
			only = append(only, x)
		}
	}
	for x := range b {
		if !a[x] {
			union = append(union, x)
		}
	}
	show("union:", union)
	show("both:", both)
	show("only in a:", only)
}
`,
        rust: prog`
use std::collections::BTreeSet;

fn show(label: &str, s: &BTreeSet<i32>) {
    let parts: Vec<String> = s.iter().map(|x| x.to_string()).collect();
    println!("{label} {}", parts.join(" "));
}

fn main() {
    let colours = ["red", "green", "red", "blue", "green", "red"];
    let unique: BTreeSet<&str> = colours.iter().copied().collect(); // sorted, no repeats
    println!("unique colours: {}", unique.len());
    println!("{}", unique.iter().copied().collect::<Vec<_>>().join(" "));

    let a: BTreeSet<i32> = [1, 2, 3, 4].into_iter().collect();
    let b: BTreeSet<i32> = [3, 4, 5].into_iter().collect();
    show("union:", &a.union(&b).copied().collect());
    show("both:", &a.intersection(&b).copied().collect());
    show("only in a:", &a.difference(&b).copied().collect());
}
`,
      },
      out: {
        c: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
        cpp: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
        java: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
        python: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
        js: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
        go: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
        rust: 'unique colours: 3\nblue green red\nunion: 1 2 3 4 5\nboth: 3 4\nonly in a: 1 2\n',
      },
      note: 'Six colours, three different. The sorted sets (C++ std::set, Java TreeSet, Rust BTreeSet) print in order by themselves; Python, JavaScript and Go sort before printing. C uses one flag per possible number, which only works when the values are small.',
    },
    {
      t: 'compare',
      title: 'A set',
      rows: [
        { aspect: 'Make one', cells: { c: 'flags, or your own code', cpp: '`std::unordered_set<int> s;`', java: '`new HashSet<>()`', python: '`set()` or `{1, 2}`', js: '`new Set()`', go: '`map[int]bool{}`', rust: '`HashSet::new()`' } },
        { aspect: 'Add, check', cells: { c: '`s[x] = true`, `s[x]`', cpp: '`s.insert(x)`, `s.contains(x)`', java: '`s.add(x)`, `s.contains(x)`', python: '`s.add(x)`, `x in s`', js: '`s.add(x)`, `s.has(x)`', go: '`s[x] = true`, `s[x]`', rust: '`s.insert(x)`, `s.contains(&x)`' } },
        { aspect: 'Union, both, difference', cells: { c: 'loops', cpp: 'loops, or `std::set_union` …', java: '`addAll`, `retainAll`, `removeAll` (on a copy)', python: '`a | b`, `a & b`, `a - b`', js: '`a.union(b)` … (2024), or `filter`', go: 'loops', rust: '`a.union(&b)`, `intersection`, `difference`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'note',
      title: 'Did add do anything?',
      md: 'Java\'s `add`, Rust\'s `insert` and the second value of C++\'s `insert` tell you whether the value was new. That turns "have I seen this before?" into one call: `if (!seen.add(x)) { … a repeat … }`.',
    },
    { t: 'check', ids: ['ms-set-size', 'ms-set-ops', 'ms-set-go', 'ms-set-fill'] },
  ],
}

export const counting: Page = {
  id: 'counting',
  title: 'Counting and grouping',
  summary: 'The most common use of a map: counting how often each thing appears, and grouping things under a key. Then sorting the result, because a hash map has no order.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Two patterns cover a large share of everyday map use.

**Counting**: for each item, add 1 to its count. The only question is what happens the first time, when the key is not there yet:

- C++ \`count[w]++\` and Go \`count[w]++\` start a missing key at 0, so the line just works.
- Python: \`count[w] = count.get(w, 0) + 1\`, or \`collections.Counter\`, which does the whole job.
- Java: \`count.merge(w, 1, Integer::sum)\`. Rust: \`*count.entry(w).or_insert(0) += 1\`. JavaScript: \`count.set(w, (count.get(w) ?? 0) + 1)\`.

**Grouping**: for each item, add it to the **list** under its key (students by class, words by first letter). Same pattern with a list instead of a number: \`setdefault(k, []).append(x)\` in Python, \`computeIfAbsent(k, …).add(x)\` in Java, \`entry(k).or_default().push(x)\` in Rust, \`m[k] = append(m[k], x)\` in Go.

Then the output. A hash map gives its keys back in **no useful order**: Go even shuffles it on purpose every run. To print "most common first", copy the entries into a list and sort it.`,
    },
    { t: 'viz', algo: 'pl-map-count', caption: 'Each word goes to the bucket its hash picks: a new word is added with 1, a repeat has its count raised.' },
    {
      t: 'lab',
      title: 'Word counts, most common first',
      stdin: 'the cat and the dog\nand the bird\n',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct count { char word[32]; int n; };

static int most_first(const void *a, const void *b) {
    const struct count *x = a, *y = b;
    if (x->n != y->n) return y->n - x->n;        // bigger count first
    return strcmp(x->word, y->word);             // then a to z
}

int main(void) {
    struct count c[100];
    int n = 0;
    char w[32];
    while (scanf("%31s", w) == 1) {
        int i = 0;
        while (i < n && strcmp(c[i].word, w) != 0) i++;   // look it up
        if (i == n) {                                     // a new word
            if (n == 100) break;
            strcpy(c[n].word, w);
            c[n].n = 0;
            n++;
        }
        c[i].n++;
    }
    qsort(c, (size_t)n, sizeof c[0], most_first);
    for (int i = 0; i < n; i++) printf("%s: %d\n", c[i].word, c[i].n);
    return 0;
}
`,
        cpp: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    std::unordered_map<std::string, int> count;
    std::string w;
    while (std::cin >> w) {
        count[w]++;                              // a new word starts at 0
    }
    std::vector<std::pair<std::string, int>> rows(count.begin(), count.end());
    std::sort(rows.begin(), rows.end(), [](const auto &a, const auto &b) {
        if (a.second != b.second) return a.second > b.second;   // bigger count first
        return a.first < b.first;                               // then a to z
    });
    for (const auto &[word, n] : rows) {
        std::cout << word << ": " << n << "\n";
    }
}
`,
        java: prog`
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> count = new HashMap<>();
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            count.merge(in.next(), 1, Integer::sum);     // 1 if new, else add 1
        }
        List<Map.Entry<String, Integer>> rows = new ArrayList<>(count.entrySet());
        rows.sort((a, b) -> a.getValue().equals(b.getValue())
                ? a.getKey().compareTo(b.getKey())       // then a to z
                : b.getValue() - a.getValue());          // bigger count first
        for (Map.Entry<String, Integer> e : rows) {
            System.out.println(e.getKey() + ": " + e.getValue());
        }
    }
}
`,
        python: prog`
import sys

count = {}
for w in sys.stdin.read().split():
    count[w] = count.get(w, 0) + 1      # collections.Counter does this for you

# bigger count first, then a to z
for w, n in sorted(count.items(), key=lambda kv: (-kv[1], kv[0])):
    print(f"{w}: {n}")
`,
        js: prog`
const fs = require("fs");
const words = fs.readFileSync(0, "utf8").split(/\s+/).filter((w) => w !== "");
const count = new Map();
for (const w of words) {
  count.set(w, (count.get(w) ?? 0) + 1);
}
// bigger count first, then a to z
const rows = [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
for (const [w, n] of rows) {
  console.log(${BT}${'$'}{w}: ${'$'}{n}${BT});
}
`,
        go: prog`
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
)

func main() {
	count := map[string]int{}
	sc := bufio.NewScanner(os.Stdin)
	sc.Split(bufio.ScanWords)
	for sc.Scan() {
		count[sc.Text()]++ // a missing key reads as 0
	}
	words := make([]string, 0, len(count))
	for w := range count {
		words = append(words, w)
	}
	sort.Slice(words, func(i, j int) bool {
		a, b := words[i], words[j]
		if count[a] != count[b] {
			return count[a] > count[b] // bigger count first
		}
		return a < b // then a to z
	})
	for _, w := range words {
		fmt.Printf("%s: %d\n", w, count[w])
	}
}
`,
        rust: prog`
use std::collections::HashMap;
use std::io::Read;

fn main() {
    let mut text = String::new();
    std::io::stdin().read_to_string(&mut text).unwrap();
    let mut count: HashMap<&str, i32> = HashMap::new();
    for w in text.split_whitespace() {
        *count.entry(w).or_insert(0) += 1; // add the key with 0 if new, then + 1
    }
    let mut rows: Vec<(&str, i32)> = count.into_iter().collect();
    rows.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0))); // bigger count, then a to z
    for (w, n) in rows {
        println!("{w}: {n}");
    }
}
`,
      },
      out: {
        c: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
        cpp: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
        java: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
        python: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
        js: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
        go: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
        rust: 'the: 3\nand: 2\nbird: 1\ncat: 1\ndog: 1\n',
      },
      note: 'The input is "the cat and the dog" and "and the bird". Sorting by count and then by word makes the output the same in every language and on every run; without the second rule, bird, cat and dog could come out in any order.',
    },
    {
      t: 'compare',
      title: 'Counting and grouping',
      rows: [
        { aspect: 'Add 1 to a count', cells: { c: 'find or add the entry, then `n++`', cpp: '`count[w]++`', java: '`count.merge(w, 1, Integer::sum)`', python: '`count[w] = count.get(w, 0) + 1`', js: '`count.set(w, (count.get(w) ?? 0) + 1)`', go: '`count[w]++`', rust: '`*count.entry(w).or_insert(0) += 1`' } },
        { aspect: 'Add to a group', cells: { c: 'your own code', cpp: '`groups[k].push_back(x)`', java: '`groups.computeIfAbsent(k, z -> new ArrayList<>()).add(x)`', python: '`groups.setdefault(k, []).append(x)`', js: '`(groups.get(k) ?? groups.set(k, []).get(k)).push(x)`', go: '`groups[k] = append(groups[k], x)`', rust: '`groups.entry(k).or_default().push(x)`' } },
        { aspect: 'Order of the keys', cells: { c: 'yours', cpp: 'none (`unordered_map`)', java: 'none (`HashMap`)', python: 'the order they were added', js: 'the order they were added (`Map`)', go: 'random, on purpose', rust: 'none (`HashMap`)' } },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Map order changes every run',
          md: 'Go starts each `range` over a map at a random place, so a program that prints a map directly can print it differently every time. That is on purpose, so nobody comes to depend on an order that was never promised. Collect the keys and sort them, as the lab does.',
        },
      ],
    },
    { t: 'check', ids: ['ms-cnt-result', 'ms-cnt-order', 'ms-cnt-py', 'ms-cnt-match'] },
  ],
}
