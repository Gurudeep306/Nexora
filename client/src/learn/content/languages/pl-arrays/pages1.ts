import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Arrays and lists — pages 1 to 3: fixed-size arrays, indexes and bounds,
 * and growable lists.
 */

export const fixed: Page = {
  id: 'fixed',
  title: 'Fixed-size arrays',
  summary: 'An array: a numbered row of values of one type, stored side by side in one block of memory. Making one, indexing from 0, and its length.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `An **array** holds many values of the same type in a row, numbered from **0**. \`a[0]\` is the first, \`a[n − 1]\` the last of n. The values sit **side by side in one block of memory**, which makes indexing fast: the address of \`a[i]\` is simply the start of the block plus \`i\` times the size of one value. No searching.

A plain array has a **fixed length**, chosen when it is made:

- **C**: \`int a[5]\`. The length is not stored anywhere; \`sizeof a / sizeof a[0]\` works only where the array was declared.
- **C++**: \`std::array<int, 5>\` knows its own \`size()\` (a C array also works).
- **Java**: \`new int[5]\` (filled with zeros) or \`{3, 1, 4, 1, 5}\`; the length is \`a.length\`.
- **Go**: \`[5]int\`. The length is part of the type: \`[5]int\` and \`[6]int\` are different types.
- **Rust**: \`[i32; 5]\`, length \`a.len()\`.
- **Python and JavaScript** have no fixed-size array in everyday code: their list and Array grow as needed (later on this topic).`,
    },
    { t: 'viz', algo: 'pl-arr-index', caption: 'The address of a[i] is start + i × 4. Try an index past the end, or a negative one.' },
    {
      t: 'lab',
      title: 'An array of five',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int n = sizeof a / sizeof a[0];      // total bytes / bytes per item = 5
    a[2] = 9;                            // change the third item
    printf("length: %d\n", n);
    printf("first: %d, last: %d\n", a[0], a[n - 1]);
    printf("all:");
    for (int i = 0; i < n; i++) {
        printf(" %d", a[i]);
    }
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a = {3, 1, 4, 1, 5};
    a[2] = 9;                            // change the third item
    std::cout << "length: " << a.size() << "\n";
    std::cout << "first: " << a[0] << ", last: " << a[a.size() - 1] << "\n";
    std::cout << "all:";
    for (int x : a) {
        std::cout << " " << x;
    }
    std::cout << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        a[2] = 9;                        // change the third item
        System.out.println("length: " + a.length);
        System.out.println("first: " + a[0] + ", last: " + a[a.length - 1]);
        System.out.print("all:");
        for (int x : a) {
            System.out.print(" " + x);
        }
        System.out.println();
    }
}
`,
        python: prog`
a = [3, 1, 4, 1, 5]                     # a list: Python's everyday array
a[2] = 9                                # change the third item
print("length:", len(a))
print(f"first: {a[0]}, last: {a[-1]}")  # -1 counts from the end
print("all:", *a)
`,
        js: prog`
const a = [3, 1, 4, 1, 5];
a[2] = 9;                               // change the third item
console.log("length:", a.length);
console.log(${'`'}first: ${'$'}{a[0]}, last: ${'$'}{a[a.length - 1]}${'`'});
console.log("all:", a.join(" "));
`,
        go: prog`
package main

import "fmt"

func main() {
	a := [5]int{3, 1, 4, 1, 5} // the length is part of the type
	a[2] = 9                   // change the third item
	fmt.Println("length:", len(a))
	fmt.Printf("first: %d, last: %d\n", a[0], a[len(a)-1])
	fmt.Print("all:")
	for _, x := range a {
		fmt.Print(" ", x)
	}
	fmt.Println()
}
`,
        rust: prog`
fn main() {
    let mut a: [i32; 5] = [3, 1, 4, 1, 5];
    a[2] = 9; // change the third item
    println!("length: {}", a.len());
    println!("first: {}, last: {}", a[0], a[a.len() - 1]);
    print!("all:");
    for x in a {
        print!(" {x}");
    }
    println!();
}
`,
      },
      out: {
        c: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
        cpp: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
        java: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
        python: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
        js: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
        go: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
        rust: 'length: 5\nfirst: 3, last: 5\nall: 3 1 9 1 5\n',
      },
      note: 'a[2] is the third item, because counting starts at 0. The last item is always a[length − 1]; Python also lets you write a[-1].',
    },
    {
      t: 'compare',
      title: 'A fixed array',
      rows: [
        { aspect: 'Make one', cells: { c: '`int a[5] = {…};`', cpp: '`std::array<int, 5> a = {…};`', java: '`int[] a = {…};` or `new int[5]`', python: '`[0] * 5` (a list)', js: '`new Array(5).fill(0)` (an Array)', go: '`var a [5]int` or `[5]int{…}`', rust: '`let a = [0; 5];`' } },
        { aspect: 'Length', cells: { c: '`sizeof a / sizeof a[0]` (only where declared)', cpp: '`a.size()`', java: '`a.length`', python: '`len(a)`', js: '`a.length`', go: '`len(a)`', rust: '`a.len()`' } },
        { aspect: 'Items not set', cells: { c: 'garbage (locals), 0 (globals)', cpp: 'garbage, unless `= {}`', java: '0, false or null', python: 'n/a', js: 'empty slots, read as undefined', go: '0 (the zero value)', rust: 'not allowed: every item must be set' } },
        { aspect: 'Assigning `b = a`', cells: { c: 'not allowed', cpp: 'copies all items', java: 'shares the array', python: 'shares the list', js: 'shares the array', go: 'copies all items', rust: 'copies (or moves) all items' } },
      ],
    },
    {
      t: 'only',
      langs: ['c'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'The length is lost in a function',
          md: 'Inside `void f(int a[])`, a is really a pointer (`int *a`), so `sizeof a / sizeof a[0]` gives 2 on a 64-bit machine, not the length. GCC warns about exactly this. Pass the length as its own parameter: `void f(const int *a, int n)`.',
        },
      ],
    },
    { t: 'check', ids: ['ar-fix-index', 'ar-fix-last', 'ar-fix-addr', 'ar-fix-copy'] },
  ],
}

export const bounds: Page = {
  id: 'bounds',
  title: 'Out of bounds',
  summary: 'What happens when an index is past the end, or negative: an exception, a panic, undefined, Python\'s count from the end, or C\'s silent undefined behaviour.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `An array of 5 has indexes 0 to 4. Asking for \`a[5]\` is an **out-of-bounds** access, and the languages react in four very different ways:

- **An error you can catch**: Java throws \`ArrayIndexOutOfBoundsException\`, Python raises \`IndexError\`, C++'s \`.at(5)\` throws \`std::out_of_range\`.
- **A panic** that stops the program: Go ("index out of range [5] with length 5") and Rust ("index out of bounds: the len is 5 but the index is 5"). Rust's \`a.get(5)\` returns \`None\` instead, so you can check.
- **A quiet undefined**: JavaScript gives \`undefined\` and carries on.
- **No check at all**: C, and C++'s \`a[5]\`, read whatever is in memory just past the array. That is **undefined behaviour**: wrong values, a crash, or a security hole (the famous buffer overflows).

Negative indexes are another split: Python counts from the end (\`a[-1]\` is the last item); JavaScript has \`a.at(-1)\` for the same; everywhere else -1 is out of bounds.`,
    },
    {
      t: 'lab',
      title: 'One past the end',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {3, 1, 4, 1, 5};
    int n = 5;
    int i = 5;
    printf("last: %d\n", a[n - 1]);
    // a[5] would compile and read memory past the array: undefined
    // behaviour. In C the check is your job.
    if (i >= 0 && i < n) {
        printf("a[%d] = %d\n", i, a[i]);
    } else {
        printf("index %d is out of bounds for length %d\n", i, n);
    }
    return 0;
}
`,
        cpp: prog`
#include <array>
#include <iostream>
#include <stdexcept>

int main() {
    std::array<int, 5> a = {3, 1, 4, 1, 5};
    std::cout << "last: " << a.back() << "\n";
    // a[5] is not checked (undefined behaviour); a.at(5) is.
    try {
        std::cout << a.at(5) << "\n";
    } catch (const std::out_of_range &) {
        std::cout << "at(5) threw std::out_of_range\n";
    }
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[] a = {3, 1, 4, 1, 5};
        System.out.println("last: " + a[a.length - 1]);
        try {
            System.out.println(a[5]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("error: " + e.getMessage());
        }
    }
}
`,
        python: prog`
a = [3, 1, 4, 1, 5]
print("last:", a[-1])                   # negative: counts from the end
try:
    print(a[5])
except IndexError as e:
    print("IndexError:", e)
`,
        js: prog`
const a = [3, 1, 4, 1, 5];
console.log("last:", a.at(-1));         // at() accepts negative indexes
console.log("a[5]:", a[5]);             // no error: just undefined
`,
        go: prog`
package main

import "fmt"

func main() {
	a := []int{3, 1, 4, 1, 5}
	i := 5
	fmt.Println("last:", a[len(a)-1])
	defer func() {
		// recover catches the panic so this page can show its message
		if r := recover(); r != nil {
			fmt.Println("panic:", r)
		}
	}()
	fmt.Println(a[i])
}
`,
        rust: prog`
fn main() {
    let a = [3, 1, 4, 1, 5];
    println!("last: {}", a[a.len() - 1]);
    // a[5] would panic: "index out of bounds: the len is 5 but the index is 5".
    // get() checks and returns an Option instead.
    match a.get(5) {
        Some(x) => println!("a[5] = {x}"),
        None => println!("get(5): None"),
    }
}
`,
      },
      out: {
        c: 'last: 5\nindex 5 is out of bounds for length 5\n',
        cpp: 'last: 5\nat(5) threw std::out_of_range\n',
        java: 'last: 5\nerror: Index 5 out of bounds for length 5\n',
        python: 'last: 5\nIndexError: list index out of range\n',
        js: 'last: 5\na[5]: undefined\n',
        go: 'last: 5\npanic: runtime error: index out of range [5] with length 5\n',
        rust: 'last: 5\nget(5): None\n',
      },
      note: 'Every language except C and C++ (with []) refuses to read past the end; they differ only in how loudly. JavaScript is the quietest: the undefined travels on and shows up as NaN or a wrong answer somewhere else.',
    },
    {
      t: 'compare',
      title: 'Reading a[5] from an array of 5',
      rows: [
        { aspect: 'Plain `a[5]`', cells: { c: 'undefined behaviour', cpp: 'undefined behaviour', java: '`ArrayIndexOutOfBoundsException`', python: '`IndexError`', js: '`undefined`', go: 'panic', rust: 'panic' } },
        { aspect: 'A checked way', cells: { c: 'check `i < n` yourself', cpp: '`a.at(5)` throws', java: 'always checked', python: 'always checked', js: 'check `i < a.length`', go: 'always checked', rust: '`a.get(5)` gives `None`' } },
        { aspect: '`a[-1]`', cells: { c: 'undefined behaviour', cpp: 'undefined behaviour', java: 'exception', python: 'the last item', js: '`undefined` (use `a.at(-1)`)', go: 'compile error for a constant, else panic', rust: 'compile error: indexes are `usize`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Off by one',
      md: 'Most out-of-bounds bugs come from `<=` where `<` was meant: `for (i = 0; i <= n; i++)` visits n + 1 items, the last one past the end. Loop with `i < n`, or better, use a for-each loop, which cannot go past the end.',
    },
    {
      t: 'only',
      langs: ['c', 'cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Let a tool catch it',
          md: 'Compile with `-fsanitize=address` (GCC and Clang) while testing: the program then stops with "stack-buffer-overflow" and the exact line of the bad access, instead of silently reading garbage.',
        },
      ],
    },
    { t: 'check', ids: ['ar-bnd-java', 'ar-bnd-py', 'ar-bnd-js', 'ar-bnd-loop'] },
  ],
}

export const lists: Page = {
  id: 'lists',
  title: 'Growable lists',
  summary: 'Lists that grow and shrink: vector, ArrayList, list, Array, slice and Vec. Appending, inserting, removing, and what each one costs.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Most of the time you do not know in advance how many items there will be. Every language has a **growable list**, built on top of an array:

- **C++**: \`std::vector<int>\` — \`push_back\`, \`insert\`, \`erase\`, \`pop_back\`.
- **Java**: \`ArrayList<Integer>\` — \`add\`, \`add(i, x)\`, \`remove(i)\`. It holds objects, so \`int\` values are boxed as \`Integer\`.
- **Python**: \`list\` — \`append\`, \`insert\`, \`pop\`.
- **JavaScript**: \`Array\` — \`push\`, \`splice\`, \`pop\`, \`shift\`.
- **Go**: a **slice**, \`[]int\` — \`append\`; inserting and removing are done with \`append\` and slicing (or the \`slices\` package).
- **Rust**: \`Vec<i32>\` — \`push\`, \`insert\`, \`remove\`, \`pop\`.
- **C** has none built in: you manage a block with \`malloc\` and \`realloc\` yourself (the next page shows how).

Because the items still sit side by side, adding or removing at the **end** is fast, but inserting or removing in the **middle** must move every item after it.`,
    },
    { t: 'viz', algo: 'pl-arr-insert', caption: 'Every item from the insert position onwards shifts one place right. Try inserting at the end: nothing moves.' },
    {
      t: 'lab',
      title: 'A list that grows',
      code: {
        c: prog`
#include <stdio.h>

// C has no growable list. Here a fixed block with room for 8 and a length
// stand in for one; the next page grows the block when it fills up.
void print_all(const char *name, const int *xs, int n) {
    printf("%s:", name);
    for (int i = 0; i < n; i++) {
        printf(" %d", xs[i]);
    }
    printf("\n");
}

int main(void) {
    int xs[8];
    int n = 0;
    xs[n++] = 10;                        // append
    xs[n++] = 20;
    xs[n++] = 30;
    print_all("after appends", xs, n);
    for (int j = n - 1; j >= 1; j--) {   // insert 15 at index 1: shift right first
        xs[j + 1] = xs[j];
    }
    xs[1] = 15;
    n++;
    print_all("after insert", xs, n);
    for (int j = 0; j < n - 1; j++) {    // remove index 0: shift left
        xs[j] = xs[j + 1];
    }
    n--;
    n--;                                 // remove the last: just shorten
    print_all("after removes", xs, n);
    printf("length: %d\n", n);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

void print_all(const char *name, const std::vector<int> &xs) {
    std::cout << name << ":";
    for (int x : xs) {
        std::cout << " " << x;
    }
    std::cout << "\n";
}

int main() {
    std::vector<int> xs;
    xs.push_back(10);
    xs.push_back(20);
    xs.push_back(30);
    print_all("after appends", xs);
    xs.insert(xs.begin() + 1, 15);      // insert at index 1
    print_all("after insert", xs);
    xs.erase(xs.begin());               // remove index 0
    xs.pop_back();                      // remove the last
    print_all("after removes", xs);
    std::cout << "length: " << xs.size() << "\n";
}
`,
        java: prog`
import java.util.ArrayList;
import java.util.List;

public class Main {
    static void printAll(String name, List<Integer> xs) {
        System.out.print(name + ":");
        for (int x : xs) {
            System.out.print(" " + x);
        }
        System.out.println();
    }

    public static void main(String[] args) {
        List<Integer> xs = new ArrayList<>();
        xs.add(10);
        xs.add(20);
        xs.add(30);
        printAll("after appends", xs);
        xs.add(1, 15);                  // insert at index 1
        printAll("after insert", xs);
        xs.remove(0);                   // remove index 0
        xs.remove(xs.size() - 1);       // remove the last
        printAll("after removes", xs);
        System.out.println("length: " + xs.size());
    }
}
`,
        python: prog`
xs = []
xs.append(10)
xs.append(20)
xs.append(30)
print("after appends:", *xs)
xs.insert(1, 15)                        # insert at index 1
print("after insert:", *xs)
xs.pop(0)                               # remove index 0
xs.pop()                                # remove the last
print("after removes:", *xs)
print("length:", len(xs))
`,
        js: prog`
const xs = [];
xs.push(10);
xs.push(20);
xs.push(30);
console.log("after appends:", xs.join(" "));
xs.splice(1, 0, 15);                    // at index 1, remove 0 items, insert 15
console.log("after insert:", xs.join(" "));
xs.shift();                             // remove index 0
xs.pop();                               // remove the last
console.log("after removes:", xs.join(" "));
console.log("length:", xs.length);
`,
        go: prog`
package main

import (
	"fmt"
	"slices"
)

func main() {
	var xs []int
	xs = append(xs, 10) // append returns the (possibly new) slice: keep it
	xs = append(xs, 20)
	xs = append(xs, 30)
	fmt.Println("after appends:", xs)
	xs = slices.Insert(xs, 1, 15) // insert at index 1
	fmt.Println("after insert:", xs)
	xs = xs[1:]          // remove index 0
	xs = xs[:len(xs)-1]  // remove the last
	fmt.Println("after removes:", xs)
	fmt.Println("length:", len(xs))
}
`,
        rust: prog`
fn main() {
    let mut xs: Vec<i32> = Vec::new();
    xs.push(10);
    xs.push(20);
    xs.push(30);
    println!("after appends: {xs:?}");
    xs.insert(1, 15); // insert at index 1
    println!("after insert: {xs:?}");
    xs.remove(0); // remove index 0
    xs.pop(); // remove the last
    println!("after removes: {xs:?}");
    println!("length: {}", xs.len());
}
`,
      },
      out: {
        c: 'after appends: 10 20 30\nafter insert: 10 15 20 30\nafter removes: 15 20\nlength: 2\n',
        cpp: 'after appends: 10 20 30\nafter insert: 10 15 20 30\nafter removes: 15 20\nlength: 2\n',
        java: 'after appends: 10 20 30\nafter insert: 10 15 20 30\nafter removes: 15 20\nlength: 2\n',
        python: 'after appends: 10 20 30\nafter insert: 10 15 20 30\nafter removes: 15 20\nlength: 2\n',
        js: 'after appends: 10 20 30\nafter insert: 10 15 20 30\nafter removes: 15 20\nlength: 2\n',
        go: 'after appends: [10 20 30]\nafter insert: [10 15 20 30]\nafter removes: [15 20]\nlength: 2\n',
        rust: 'after appends: [10, 20, 30]\nafter insert: [10, 15, 20, 30]\nafter removes: [15, 20]\nlength: 2\n',
      },
      note: 'Go and Rust print a whole slice or Vec directly ([10 20 30], [10, 20, 30] with {:?}); the others loop or join. The C version shows what the libraries do inside: insert shifts right, removing from the front shifts left, removing from the end just shortens.',
    },
    {
      t: 'compare',
      title: 'List operations',
      rows: [
        { aspect: 'Append', cells: { c: '`xs[n++] = x` (with room)', cpp: '`xs.push_back(x)`', java: '`xs.add(x)`', python: '`xs.append(x)`', js: '`xs.push(x)`', go: '`xs = append(xs, x)`', rust: '`xs.push(x)`' } },
        { aspect: 'Insert at i', cells: { c: 'shift by hand', cpp: '`xs.insert(xs.begin() + i, x)`', java: '`xs.add(i, x)`', python: '`xs.insert(i, x)`', js: '`xs.splice(i, 0, x)`', go: '`slices.Insert(xs, i, x)`', rust: '`xs.insert(i, x)`' } },
        { aspect: 'Remove at i', cells: { c: 'shift by hand', cpp: '`xs.erase(xs.begin() + i)`', java: '`xs.remove(i)`', python: '`xs.pop(i)` or `del xs[i]`', js: '`xs.splice(i, 1)`', go: '`slices.Delete(xs, i, i+1)`', rust: '`xs.remove(i)`' } },
        { aspect: 'Cost: at the end / in the middle', cells: { c: 'O(1) / O(n)', cpp: 'O(1) / O(n)', java: 'O(1) / O(n)', python: 'O(1) / O(n)', js: 'O(1) / O(n)', go: 'O(1) / O(n)', rust: 'O(1) / O(n)' } },
      ],
    },
    {
      t: 'only',
      langs: ['java'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'remove(int) or remove(Object)?',
          md: 'For a `List<Integer>`, `xs.remove(1)` removes the item at **index** 1, not the value 1. To remove the value, write `xs.remove(Integer.valueOf(1))`. Overloading picks `remove(int index)` because 1 is an int.',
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
          title: 'Always keep what append returns',
          md: '`append(xs, 4)` on its own does nothing useful: when the slice is full, append makes a new, bigger array and returns a slice of it, while `xs` still describes the old one. Write `xs = append(xs, 4)`. The compiler rejects an unused append result.',
        },
      ],
    },
    { t: 'check', ids: ['ar-lst-out', 'ar-lst-cost', 'ar-lst-java', 'ar-lst-match'] },
  ],
}
