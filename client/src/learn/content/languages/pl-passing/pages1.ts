import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Passing values and references — pages 1 to 3: pass by value, pass by
 * reference (pointers, C++ references, &mut), and pass by sharing.
 */

export const values: Page = {
  id: 'values',
  title: 'Pass by value',
  summary: 'A parameter is a new variable that gets a copy of the argument. Changing the copy never changes the caller\'s variable.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `When you call \`bump(x)\`, what does \`bump\` actually receive? In every language here the answer starts the same way: the parameter is a **new variable** in the function's own stack frame, and the argument's **value is copied** into it. This is **pass by value**.

So after the call starts there are two boxes: \`x\` in the caller and \`n\` in \`bump\`. They hold the same number, but they are not linked. Changing \`n\` changes only \`n\`.

For numbers, characters and booleans, all seven languages work this way, with no exceptions. The interesting differences come with bigger things (arrays, strings, objects), in the next pages.`,
    },
    { t: 'viz', algo: 'pl-pass-copy', caption: 'Two frames, two boxes. The copy in bump changes; x in main does not.' },
    {
      t: 'lab',
      title: 'Changing a copy',
      code: {
        c: prog`
#include <stdio.h>

void bump(int n) {
    n = n + 10;                          // changes the copy only
    printf("inside: %d\n", n);
}

int bumped(int n) {
    return n + 10;                       // hands the new value back
}

int main(void) {
    int x = 5;
    bump(x);                             // the value 5 is copied into n
    printf("after: %d\n", x);
    x = bumped(x);                       // the caller stores the result itself
    printf("returned: %d\n", x);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

void bump(int n) {
    n = n + 10;                          // changes the copy only
    std::cout << "inside: " << n << "\n";
}

int bumped(int n) {
    return n + 10;                       // hands the new value back
}

int main() {
    int x = 5;
    bump(x);                             // the value 5 is copied into n
    std::cout << "after: " << x << "\n";
    x = bumped(x);                       // the caller stores the result itself
    std::cout << "returned: " << x << "\n";
}
`,
        java: prog`
public class Main {
    static void bump(int n) {
        n = n + 10;                      // changes the copy only
        System.out.println("inside: " + n);
    }

    static int bumped(int n) {
        return n + 10;                   // hands the new value back
    }

    public static void main(String[] args) {
        int x = 5;
        bump(x);                         // the value 5 is copied into n
        System.out.println("after: " + x);
        x = bumped(x);                   // the caller stores the result itself
        System.out.println("returned: " + x);
    }
}
`,
        python: prog`
def bump(n):
    n = n + 10                          # n now names a new number; x is untouched
    print("inside:", n)


def bumped(n):
    return n + 10                       # hands the new value back


x = 5
bump(x)
print("after:", x)
x = bumped(x)                           # the caller stores the result itself
print("returned:", x)
`,
        js: prog`
function bump(n) {
  n = n + 10;                           // changes the copy only
  console.log("inside:", n);
}

function bumped(n) {
  return n + 10;                        // hands the new value back
}

let x = 5;
bump(x);                                // the value 5 is copied into n
console.log("after:", x);
x = bumped(x);                          // the caller stores the result itself
console.log("returned:", x);
`,
        go: prog`
package main

import "fmt"

func bump(n int) {
	n = n + 10 // changes the copy only
	fmt.Println("inside:", n)
}

func bumped(n int) int {
	return n + 10 // hands the new value back
}

func main() {
	x := 5
	bump(x) // the value 5 is copied into n
	fmt.Println("after:", x)
	x = bumped(x) // the caller stores the result itself
	fmt.Println("returned:", x)
}
`,
        rust: prog`
fn bump(mut n: i32) {
    n = n + 10; // changes the copy only (mut lets bump change its own n)
    println!("inside: {n}");
}

fn bumped(n: i32) -> i32 {
    n + 10 // hands the new value back
}

fn main() {
    let mut x = 5;
    bump(x); // the value 5 is copied into n
    println!("after: {x}");
    x = bumped(x); // the caller stores the result itself
    println!("returned: {x}");
}
`,
      },
      out: {
        c: 'inside: 15\nafter: 5\nreturned: 15\n',
        cpp: 'inside: 15\nafter: 5\nreturned: 15\n',
        java: 'inside: 15\nafter: 5\nreturned: 15\n',
        python: 'inside: 15\nafter: 5\nreturned: 15\n',
        js: 'inside: 15\nafter: 5\nreturned: 15\n',
        go: 'inside: 15\nafter: 5\nreturned: 15\n',
        rust: 'inside: 15\nafter: 5\nreturned: 15\n',
      },
      note: 'The same in all seven. If a function should produce a new value, return it and let the caller store it: x = bumped(x). That is the clearest way to change a caller\'s number in every language.',
    },
    {
      t: 'md',
      md: `## What gets copied

"A copy of the value" sounds simple until the value is big. A C \`struct\`, a Go \`struct\` or a Go array is copied **whole**, every field. So is a C++ object passed by value, through its copy constructor, and a C++ \`std::vector\` or \`std::string\`: every element is copied. In Java, Python and JavaScript an object is never copied by a call; only the reference to it is, as the sharing page shows.`,
    },
    {
      t: 'compare',
      title: 'Passing a number',
      rows: [
        { aspect: 'What the parameter gets', cells: { c: 'a copy', cpp: 'a copy (unless the parameter is `int&`)', java: 'a copy', python: 'the same int object, which cannot change', js: 'a copy', go: 'a copy', rust: 'a copy (`i32` is `Copy`)' } },
        { aspect: 'Can the function change its parameter?', cells: { c: 'yes, its own copy', cpp: 'yes, its own copy', java: 'yes, its own copy', python: 'it can rebind the name', js: 'yes, its own copy', go: 'yes, its own copy', rust: 'only if declared `mut n`' } },
        { aspect: 'Changing the caller\'s number', cells: { c: 'pass `&x`, take `int *`', cpp: 'take `int &`', java: 'return the new value', python: 'return the new value', js: 'return the new value', go: 'pass `&x`, take `*int`', rust: 'pass `&mut x`, take `&mut i32`' } },
      ],
    },
    {
      t: 'only',
      langs: ['python'],
      blocks: [
        {
          t: 'callout',
          kind: 'note',
          title: 'Python numbers are objects too',
          md: 'Strictly, Python passes the same int object, not a copy. It behaves exactly like a copy because ints cannot be changed: `n = n + 10` makes a new int object and points n at it, leaving x on the old one.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Forgetting to store the result',
      md: 'A common bug is calling a function that returns a new value and throwing the result away: `bumped(x);` on its own line changes nothing. Python\'s `s.upper()`, Java\'s `s.trim()` and JavaScript\'s `s.replace(...)` all work this way: they return a new string.',
    },
    { t: 'check', ids: ['pa-val-out', 'pa-val-store', 'pa-val-struct', 'pa-val-mut'] },
  ],
}

export const references: Page = {
  id: 'references',
  title: 'Pass by reference',
  summary: 'Giving a function access to the caller\'s own variable: pointers in C and Go, references in C++, &mut in Rust, and what Java, Python and JavaScript do instead.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Sometimes a function should change the caller's variable: swap two values, fill in several results, update a counter. For that the function needs the variable itself, not a copy of its value.

- **C and Go**: pass the variable's **address** with \`&a\`, and take a **pointer** (\`int *p\`, \`p *int\`). The pointer is itself copied, but a copy of an address still leads to the same variable. Writing \`*p = 5\` stores 5 in the caller's variable.
- **C++**: a **reference parameter**, \`int &p\`, is a second name for the caller's variable. No \`&\` at the call, no \`*\` inside: \`p = 5\` changes the caller's variable. This is true **pass by reference**.
- **Rust**: a **mutable borrow**, \`&mut a\` at the call and \`*p = 5\` inside. The compiler makes sure nothing else uses \`a\` while it is lent out.
- **Java, Python and JavaScript**: there is no way to pass a number variable by reference. Return the new values instead, or put them in an object or array.`,
    },
    { t: 'viz', algo: 'pl-pass-swap', caption: 'With pointers, p and q lead back to a and b, so the swap reaches main. Type copies to watch the version that does nothing.' },
    {
      t: 'lab',
      title: 'A swap that works',
      code: {
        c: prog`
#include <stdio.h>

void swap(int *p, int *q) {             // p and q hold addresses
    int tmp = *p;                       // *p: the int that p points at
    *p = *q;
    *q = tmp;
}

int main(void) {
    int a = 1, b = 2;
    printf("before: %d %d\n", a, b);
    swap(&a, &b);                       // &a: the address of a
    printf("after: %d %d\n", a, b);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

void swap(int &p, int &q) {             // p and q are other names for a and b
    int tmp = p;
    p = q;
    q = tmp;
}

int main() {
    int a = 1, b = 2;
    std::cout << "before: " << a << " " << b << "\n";
    swap(a, b);                         // no & here: the parameters are references
    std::cout << "after: " << a << " " << b << "\n";
}
`,
        java: prog`
public class Main {
    // An int cannot be passed by reference, so the two values travel in an array.
    static void swap(int[] pair) {
        int tmp = pair[0];
        pair[0] = pair[1];
        pair[1] = tmp;
    }

    public static void main(String[] args) {
        int[] pair = {1, 2};
        System.out.println("before: " + pair[0] + " " + pair[1]);
        swap(pair);
        System.out.println("after: " + pair[0] + " " + pair[1]);
    }
}
`,
        python: prog`
def swapped(a, b):
    return b, a                         # hand both back; the caller rebinds its names


a, b = 1, 2
print("before:", a, b)
a, b = swapped(a, b)                    # or simply: a, b = b, a
print("after:", a, b)
`,
        js: prog`
function swapped(a, b) {
  return [b, a];                        // hand both back; the caller rebinds its names
}

let a = 1, b = 2;
console.log("before:", a, b);
[a, b] = swapped(a, b);                 // or simply: [a, b] = [b, a]
console.log("after:", a, b);
`,
        go: prog`
package main

import "fmt"

func swap(p, q *int) { // p and q hold addresses
	*p, *q = *q, *p
}

func main() {
	a, b := 1, 2
	fmt.Println("before:", a, b)
	swap(&a, &b) // &a: the address of a
	fmt.Println("after:", a, b)
}
`,
        rust: prog`
fn swap(p: &mut i32, q: &mut i32) {
    let tmp = *p; // *p: the i32 that p borrows
    *p = *q;
    *q = tmp;
}

fn main() {
    let mut a = 1;
    let mut b = 2;
    println!("before: {a} {b}");
    swap(&mut a, &mut b); // lend a and b, mutably, for the call
    println!("after: {a} {b}");
}
`,
      },
      out: {
        c: 'before: 1 2\nafter: 2 1\n',
        cpp: 'before: 1 2\nafter: 2 1\n',
        java: 'before: 1 2\nafter: 2 1\n',
        python: 'before: 1 2\nafter: 2 1\n',
        js: 'before: 1 2\nafter: 2 1\n',
        go: 'before: 1 2\nafter: 2 1\n',
        rust: 'before: 1 2\nafter: 2 1\n',
      },
      note: 'C, C++, Go and Rust change the caller\'s variables. Java, Python and JavaScript cannot, so they either change an array the caller also holds (Java) or return both values for the caller to store (Python, JavaScript). The standard libraries already have this: std::swap in C++, std::mem::swap in Rust.',
    },
    {
      t: 'compare',
      title: 'Letting a function change your variable',
      rows: [
        { aspect: 'At the call', cells: { c: '`f(&x)`', cpp: '`f(x)`', java: 'not possible for a local', python: 'not possible', js: 'not possible', go: '`f(&x)`', rust: '`f(&mut x)`' } },
        { aspect: 'The parameter', cells: { c: '`int *p`', cpp: '`int &p`', java: 'none', python: 'none', js: 'none', go: '`p *int`', rust: '`p: &mut i32`' } },
        { aspect: 'Writing through it', cells: { c: '`*p = 5`', cpp: '`p = 5`', java: 'return, or change an object', python: 'return, or change an object', js: 'return, or change an object', go: '`*p = 5`', rust: '`*p = 5`' } },
        { aspect: 'Can it be null?', cells: { c: 'yes: check before `*p`', cpp: 'no: a reference always names a variable', java: 'n/a', python: 'n/a', js: 'n/a', go: 'yes: `nil`', rust: 'no' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'A reference or a pointer?',
          md: 'Prefer a reference (`int &`) when the function must always get a variable, and a pointer (`int *`) when "no variable" (`nullptr`) is a valid input. The C++ Core Guidelines (F.60) say the same.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['rust'],
      blocks: [
        {
          t: 'callout',
          kind: 'insight',
          title: 'One writer at a time',
          md: 'While `a` is lent out as `&mut a`, nothing else may read or write it. That is why `swap(&mut a, &mut a)` does not compile ("cannot borrow `a` as mutable more than once"): two names for one variable, both writing, is the bug the rule prevents.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Several results without pointers',
      md: 'You rarely need pointers just to return two things. Go and Python return several values (`return lo, hi`), Rust returns a tuple, and C++ can return a `std::pair` or a struct. Out-parameters (`int *lo, int *hi`) are mostly a C habit.',
    },
    { t: 'check', ids: ['pa-ref-swap', 'pa-ref-which', 'pa-ref-fill', 'pa-ref-cpp'] },
  ],
}

export const sharing: Page = {
  id: 'sharing',
  title: 'Pass by sharing',
  summary: 'How Java, Python, JavaScript and Go pass arrays and objects: a copy of the reference, so changes to the object show, and re-pointing the parameter does not.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `In Java, Python and JavaScript a variable never holds an array or object directly. It holds a **reference**: an arrow to the object, which lives elsewhere (on the heap). Passing it copies the arrow. This is still pass by value, but the value is a reference; it is often called **pass by sharing** (or "call by object reference").

Two rules follow, and together they explain almost every surprise:

1. **Changing the object** through the parameter (\`xs[0] = 99\`, \`xs.append(4)\`, \`p.name = "x"\`) changes the one shared object. The caller sees it.
2. **Re-pointing the parameter** (\`xs = new list\`) changes only the function's own arrow. The caller does not see it.

Go's slices and maps behave the same way: a slice is a small header that points at an array, and the header is copied. C passes an array as a pointer to its first item, which gives the same picture. C++ is the odd one out: a \`std::vector\` parameter **copies the whole vector**, unless the parameter is a reference.`,
    },
    { t: 'viz', algo: 'pl-pass-share', caption: 'Two arrows, one list. xs[0] = 99 goes through the shared arrow; xs = [7, 7, 7] moves only change\'s own arrow.' },
    {
      t: 'lab',
      title: 'Change it, or re-point it',
      code: {
        c: prog`
#include <stdio.h>

void change(int *xs) {                  // an array arrives as a pointer to its first item
    xs[0] = 99;                         // writes into the caller's array
    int other[3] = {7, 7, 7};
    xs = other;                         // re-points the local pointer only
    printf("inside: %d\n", xs[0]);
}

int main(void) {
    int xs[3] = {1, 2, 3};
    change(xs);
    printf("after: %d\n", xs[0]);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

void change(std::vector<int> xs) {      // by value: the WHOLE vector is copied
    xs[0] = 99;
    xs = {7, 7, 7};
    std::cout << "inside: " << xs[0] << "\n";
}

void change_ref(std::vector<int> &xs) { // by reference: the caller's own vector
    xs[0] = 99;
}

int main() {
    std::vector<int> xs = {1, 2, 3};
    change(xs);
    std::cout << "after: " << xs[0] << "\n";
    change_ref(xs);
    std::cout << "after change_ref: " << xs[0] << "\n";
}
`,
        java: prog`
public class Main {
    static void change(int[] xs) {
        xs[0] = 99;                     // through the shared reference
        xs = new int[] {7, 7, 7};       // re-points the parameter only
        System.out.println("inside: " + xs[0]);
    }

    public static void main(String[] args) {
        int[] xs = {1, 2, 3};
        change(xs);
        System.out.println("after: " + xs[0]);
    }
}
`,
        python: prog`
def change(xs):
    xs[0] = 99                          # through the shared reference
    xs = [7, 7, 7]                      # re-points the parameter only
    print("inside:", xs[0])


xs = [1, 2, 3]
change(xs)
print("after:", xs[0])
`,
        js: prog`
function change(xs) {
  xs[0] = 99;                           // through the shared reference
  xs = [7, 7, 7];                       // re-points the parameter only
  console.log("inside:", xs[0]);
}

const xs = [1, 2, 3];
change(xs);
console.log("after:", xs[0]);
`,
        go: prog`
package main

import "fmt"

func change(xs []int) { // the slice header is copied; the array behind it is shared
	xs[0] = 99            // writes into the shared array
	xs = []int{7, 7, 7}   // re-points the local header only
	fmt.Println("inside:", xs[0])
}

func main() {
	xs := []int{1, 2, 3}
	change(xs)
	fmt.Println("after:", xs[0])
}
`,
        rust: prog`
fn change(xs: &mut Vec<i32>) {
    xs[0] = 99; // through the mutable borrow
    let xs = vec![7, 7, 7]; // a new local that hides the parameter
    println!("inside: {}", xs[0]);
}

fn main() {
    let mut xs = vec![1, 2, 3];
    change(&mut xs);
    println!("after: {}", xs[0]);
}
`,
      },
      out: {
        c: 'inside: 7\nafter: 99\n',
        cpp: 'inside: 7\nafter: 1\nafter change_ref: 99\n',
        java: 'inside: 7\nafter: 99\n',
        python: 'inside: 7\nafter: 99\n',
        js: 'inside: 7\nafter: 99\n',
        go: 'inside: 7\nafter: 99\n',
        rust: 'inside: 7\nafter: 99\n',
      },
      note: 'Six languages print after: 99: the change went through, the re-pointing did not. C++ prints after: 1, because change got its own copy of the whole vector; only change_ref, with a reference, reaches main\'s vector. In Rust, *xs = vec![7, 7, 7] would replace main\'s vector; let xs = … only makes a new local.',
    },
    {
      t: 'compare',
      title: 'Passing an array or list',
      rows: [
        { aspect: 'What is copied', cells: { c: 'a pointer to the first item', cpp: 'the whole vector (by value), or nothing (`&`)', java: 'the reference', python: 'the reference', js: 'the reference', go: 'the slice header (pointer, length, capacity)', rust: 'nothing: it is borrowed (`&` or `&mut`)' } },
        { aspect: '`xs[0] = 99` inside', cells: { c: 'caller sees it', cpp: 'caller sees it only with `&`', java: 'caller sees it', python: 'caller sees it', js: 'caller sees it', go: 'caller sees it', rust: 'caller sees it (needs `&mut`)' } },
        { aspect: 'Re-pointing the parameter', cells: { c: 'local only', cpp: 'with `&`, replaces the caller\'s contents', java: 'local only', python: 'local only', js: 'local only', go: 'local only', rust: '`*xs = …` replaces the caller\'s' } },
      ],
    },
    {
      t: 'only',
      langs: ['go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'append may or may not be seen',
          md: '`append(xs, 4)` inside a function writes into the shared array only if it has spare capacity, and the caller\'s header still has the old length, so the caller never sees the new item. Return the new slice (`xs = add(xs)`), the way `append` itself does.',
        },
      ],
    },
    {
      t: 'only',
      langs: ['python', 'js', 'java'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Copy when you must not change it',
          md: 'If a function needs to change a list without touching the caller\'s, copy it first: `xs = list(xs)` or `xs[:]` in Python, `xs = [...xs]` in JavaScript, `xs = xs.clone()` or `Arrays.copyOf` in Java. These copy one level: the items themselves are still shared.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Is Java pass by reference?',
      md: 'No. Java is always pass by value. For objects the value is a reference, so a method can change the object but cannot make the caller\'s variable point somewhere else: a `swap(Object a, Object b)` method cannot swap the caller\'s variables. The same is true of Python and JavaScript.',
    },
    { t: 'check', ids: ['pa-sh-after', 'pa-sh-rebind', 'pa-sh-cpp', 'pa-sh-append'] },
  ],
}
