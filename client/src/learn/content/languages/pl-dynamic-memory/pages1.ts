import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Dynamic memory in C and C++ — pages 1 to 3: malloc, calloc and free; growing
 * a block with realloc; and new and delete for objects.
 */

export const malloc: Page = {
  id: 'malloc',
  title: 'malloc and free',
  summary: 'malloc asks the heap for a block of bytes and returns its address, or NULL. calloc also zeroes it. Every block must be given back with free, exactly once.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `C has four functions for the heap, all in \`<stdlib.h>\`:

- \`malloc(bytes)\` returns the address of a new block of that many bytes, as a \`void *\`. The contents are **whatever was there before**: read them before writing and you read garbage.
- \`calloc(count, size)\` returns a block for \`count\` items of \`size\` bytes, **all set to zero**. It also checks that \`count × size\` does not overflow.
- \`realloc(p, bytes)\` resizes a block (next page).
- \`free(p)\` gives the block back. \`free(NULL)\` is allowed and does nothing.

Three habits make the calls safe:

1. **Size from the pointer, not the type**: \`int *a = malloc(n * sizeof *a);\`. If a's type changes later, the size follows by itself.
2. **Check for NULL.** On a busy or small machine malloc can fail. Using the NULL it returns is a crash.
3. **One free per malloc**, and only once. Forgetting it is a leak; doing it twice, or using the block afterwards, is undefined behaviour (page 4).

In C++, \`new int[n]\` and \`delete[] p\` do the same job for arrays, \`new int[n]()\` zeroes them, and \`new\` throws \`std::bad_alloc\` instead of returning null. But everyday C++ rarely writes \`new\` at all: \`std::vector\`, \`std::string\` and the smart pointers of the next topic call it for you.`,
    },
    {
      t: 'lab',
      title: 'Asking for a block',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 5;
    int *z = calloc(n, sizeof *z);          // n ints, all set to 0
    int *a = malloc(n * sizeof *a);         // n ints, contents unknown
    if (z == NULL || a == NULL) {
        free(z);
        free(a);                            // free(NULL) does nothing, so this is safe
        printf("out of memory\n");
        return 1;
    }

    printf("calloc gives:");
    for (int i = 0; i < n; i++) {
        printf(" %d", z[i]);
    }
    printf("\n");

    for (int i = 0; i < n; i++) {
        a[i] = i * i;                       // malloc's block must be filled before it is read
    }
    printf("malloc, then filled:");
    for (int i = 0; i < n; i++) {
        printf(" %d", a[i]);
    }
    printf("\n");

    free(a);
    free(z);
    printf("both blocks freed\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int n = 5;
    int *z = new int[n]();                  // the () sets every int to 0
    int *a = new int[n];                    // contents unknown
    // new never returns null: if memory runs out it throws std::bad_alloc.

    std::cout << "new int[n]() gives:";
    for (int i = 0; i < n; i++) {
        std::cout << " " << z[i];
    }
    std::cout << "\n";

    for (int i = 0; i < n; i++) {
        a[i] = i * i;                       // fill before reading
    }
    std::cout << "new int[n], then filled:";
    for (int i = 0; i < n; i++) {
        std::cout << " " << a[i];
    }
    std::cout << "\n";

    delete[] a;                             // new[] pairs with delete[]
    delete[] z;
    std::cout << "both blocks freed\n";
}
`,
      },
      out: {
        c: 'calloc gives: 0 0 0 0 0\nmalloc, then filled: 0 1 4 9 16\nboth blocks freed\n',
        cpp: 'new int[n]() gives: 0 0 0 0 0\nnew int[n], then filled: 0 1 4 9 16\nboth blocks freed\n',
      },
      note: 'Only the zeroed block is printed before it is filled. Printing the malloc or plain new[] block first would show leftovers from earlier use: often zeros in a small fresh program, which hides the bug until it matters.',
    },
    {
      t: 'compare',
      title: 'Heap memory for an array of n ints',
      rows: [
        { aspect: 'Ask, contents unknown', cells: { c: '`malloc(n * sizeof *p)`', cpp: '`new int[n]`' } },
        { aspect: 'Ask, zeroed', cells: { c: '`calloc(n, sizeof *p)`', cpp: '`new int[n]()` or `new int[n]{}`' } },
        { aspect: 'Out of memory', cells: { c: 'returns NULL: check it', cpp: 'throws `std::bad_alloc`' } },
        { aspect: 'Give it back', cells: { c: '`free(p)`', cpp: '`delete[] p`' } },
        { aspect: 'What to use day to day', cells: { c: 'malloc and free, carefully', cpp: '`std::vector<int> v(n);`: no new or delete at all' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'sizeof the pointer, not the item',
      md: '`int *a = malloc(n * sizeof a);` asks for n × 8 bytes (the size of a pointer), which happens to be too much here, but the same slip with a `char *` and `sizeof(char *)` gives too little for anything bigger. Write `sizeof *a`: the size of what a points to.',
    },
    { t: 'check', ids: ['dyn-mal-zero', 'dyn-mal-null', 'dyn-mal-size', 'dyn-mal-pair'] },
  ],
}

export const grow: Page = {
  id: 'grow',
  title: 'Growing a block',
  summary: 'realloc resizes a block, often by moving it. A growable array doubles its block when it is full, so adding an item costs O(1) on average. This is what std::vector does.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A block from malloc has a fixed size. To grow it, call \`realloc(p, new_bytes)\`. It may extend the block in place if the bytes after it are free; otherwise it gets a new block, copies the old contents, frees the old block and returns the new address. Either way, **use the address it returns** and never the old one.

\`realloc\` can fail, and then it returns NULL **but leaves the old block alone**. So never write \`p = realloc(p, …)\`: on failure you lose the only pointer to the old block, which leaks it. Keep the result in a second variable first.

A **growable array** (a "dynamic array") keeps three things: the block, how many items are in use (\`count\`), and how many fit (\`cap\`). When count reaches cap, it **doubles** cap. Doubling matters: each item is copied at most about twice over its life, so adding n items costs O(n) in total, and O(1) per item on average ("amortised"). Growing by a fixed 10 items each time would cost O(n²).

This is exactly how C++'s \`std::vector\`, Java's \`ArrayList\`, Python's list, Go's slices and Rust's \`Vec\` grow (topic *Arrays and lists*). In C you build it yourself.`,
    },
    { t: 'viz', algo: 'pl-dyn-grow', caption: 'When the block is full, a block twice as big is made and the items are copied over.' },
    {
      t: 'lab',
      title: 'A growable array',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>

struct IntList {
    int *items;
    int count;
    int cap;
};

// Adds x at the end, doubling the block when it is full.
// Returns 0 if memory ran out (the list is then unchanged).
int push(struct IntList *list, int x) {
    if (list->count == list->cap) {
        int new_cap = list->cap * 2;
        int *bigger = realloc(list->items, new_cap * sizeof *bigger);
        if (bigger == NULL) {
            return 0;                       // the old block is still valid
        }
        printf("grew from %d to %d\n", list->cap, new_cap);
        list->items = bigger;
        list->cap = new_cap;
    }
    list->items[list->count++] = x;
    return 1;
}

int main(void) {
    struct IntList list = {malloc(2 * sizeof(int)), 0, 2};
    if (list.items == NULL) {
        return 1;
    }
    for (int x = 1; x <= 10; x++) {
        if (!push(&list, x)) {
            printf("out of memory\n");
            break;
        }
    }
    printf("%d items, capacity %d:", list.count, list.cap);
    for (int i = 0; i < list.count; i++) {
        printf(" %d", list.items[i]);
    }
    printf("\n");
    free(list.items);
    return 0;
}
`,
        cpp: prog`
#include <algorithm>
#include <iostream>

// Written by hand to show the work; real code would just use std::vector<int>.
struct IntList {
    int *items = new int[2];
    int count = 0;
    int cap = 2;
};

void push(IntList &list, int x) {
    if (list.count == list.cap) {
        int newCap = list.cap * 2;
        int *bigger = new int[newCap];
        std::copy(list.items, list.items + list.count, bigger);
        delete[] list.items;                // free the old block
        std::cout << "grew from " << list.cap << " to " << newCap << "\n";
        list.items = bigger;
        list.cap = newCap;
    }
    list.items[list.count++] = x;
}

int main() {
    IntList list;
    for (int x = 1; x <= 10; x++) {
        push(list, x);
    }
    std::cout << list.count << " items, capacity " << list.cap << ":";
    for (int i = 0; i < list.count; i++) {
        std::cout << " " << list.items[i];
    }
    std::cout << "\n";
    delete[] list.items;
}
`,
      },
      out: {
        c: 'grew from 2 to 4\ngrew from 4 to 8\ngrew from 8 to 16\n10 items, capacity 16: 1 2 3 4 5 6 7 8 9 10\n',
        cpp: 'grew from 2 to 4\ngrew from 4 to 8\ngrew from 8 to 16\n10 items, capacity 16: 1 2 3 4 5 6 7 8 9 10\n',
      },
      note: 'Ten items needed only three growths, which copied 2 + 4 + 8 = 14 items in all. The C version keeps realloc\'s result in bigger and checks it before overwriting list->items, so running out of memory loses nothing.',
    },
    {
      t: 'compare',
      title: 'Resizing',
      rows: [
        { aspect: 'Resize a block', cells: { c: '`q = realloc(p, bytes)`, then use q', cpp: 'no realloc for new[]: allocate, `std::copy`, `delete[]`' } },
        { aspect: 'On failure', cells: { c: 'returns NULL; p is still valid', cpp: '`new` throws; the old block is untouched' } },
        { aspect: 'The ready-made version', cells: { c: 'none: write a small struct like the lab', cpp: '`std::vector<T>`: `push_back`, `reserve`, `capacity()`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Old pointers die when the block moves',
      md: 'Any pointer into the old block (say `int *first = &list.items[0];`) is dangling after a growth that moves the block. The same is true of `std::vector`: `push_back` may invalidate every pointer, reference and iterator into it. Store indexes instead, or `reserve` enough room first.',
    },
    { t: 'check', ids: ['dyn-grw-copies', 'dyn-grw-fail', 'dyn-grw-why', 'dyn-grw-out'] },
  ],
}

export const objects: Page = {
  id: 'objects',
  title: 'new and delete',
  summary: 'In C++, new makes an object on the heap and runs its constructor; delete runs its destructor and frees it. C does the same with a create function and a destroy function.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `For a single object, C++ has \`new\` and \`delete\`:

- \`Point *p = new Point(1, 2);\` gets memory for a Point **and runs its constructor**.
- \`delete p;\` **runs the destructor** and then frees the memory.

They pair up strictly: \`new\` with \`delete\`, \`new T[n]\` with \`delete[]\`, \`malloc\` with \`free\`. Mixing them (say \`delete\` on a \`new[]\` block, or \`free\` on a \`new\` object) is undefined behaviour, because each pair may keep its own bookkeeping, and \`free\` never runs a destructor.

C has no constructors, so C code uses a pair of functions by convention: \`point_new\` mallocs and fills a struct and returns a pointer, \`point_free\` cleans up and frees it. The lab shows both side by side, with the same output.

A heap object lives until someone deletes it, in whatever order the program chooses. That freedom is the whole point, and the danger: the compiler does not check that every object is deleted exactly once.`,
    },
    {
      t: 'lab',
      title: 'Making and freeing objects',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>

struct Point {
    int x, y;
};

// Makes a Point on the heap. The caller must give it to point_free.
struct Point *point_new(int x, int y) {
    struct Point *pt = malloc(sizeof *pt);
    if (pt == NULL) {
        return NULL;
    }
    pt->x = x;
    pt->y = y;
    printf("made (%d, %d)\n", x, y);
    return pt;
}

void point_free(struct Point *pt) {
    if (pt == NULL) {
        return;
    }
    printf("freed (%d, %d)\n", pt->x, pt->y);
    free(pt);
}

int main(void) {
    struct Point *a = point_new(1, 2);
    struct Point *b = point_new(3, 4);
    if (a == NULL || b == NULL) {
        point_free(a);
        point_free(b);
        return 1;
    }
    printf("using (%d, %d) and (%d, %d)\n", a->x, a->y, b->x, b->y);
    point_free(b);
    point_free(a);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

struct Point {
    int x, y;
    Point(int px, int py) : x(px), y(py) {
        std::cout << "made (" << x << ", " << y << ")\n";
    }
    ~Point() {
        std::cout << "freed (" << x << ", " << y << ")\n";
    }
};

int main() {
    Point *a = new Point(1, 2);             // memory, then the constructor
    Point *b = new Point(3, 4);
    std::cout << "using (" << a->x << ", " << a->y << ") and ("
              << b->x << ", " << b->y << ")\n";
    delete b;                               // the destructor, then the memory
    delete a;
}
`,
      },
      out: {
        c: 'made (1, 2)\nmade (3, 4)\nusing (1, 2) and (3, 4)\nfreed (3, 4)\nfreed (1, 2)\n',
        cpp: 'made (1, 2)\nmade (3, 4)\nusing (1, 2) and (3, 4)\nfreed (3, 4)\nfreed (1, 2)\n',
      },
      note: 'In C the printing happens because point_new and point_free were written to do it; in C++ the constructor and destructor run by themselves as part of new and delete. Either way, the program decides when each object dies: here b first, then a.',
    },
    {
      t: 'compare',
      title: 'Objects on the heap',
      rows: [
        { aspect: 'Make one', cells: { c: '`point_new(1, 2)` (malloc inside)', cpp: '`new Point(1, 2)`' } },
        { aspect: 'Set it up', cells: { c: 'the create function fills the fields', cpp: 'the constructor runs' } },
        { aspect: 'Free it', cells: { c: '`point_free(p)` (free inside)', cpp: '`delete p;` (the destructor runs first)' } },
        { aspect: 'Pairs that must match', cells: { c: '`malloc`/`calloc`/`realloc` with `free`', cpp: '`new` with `delete`, `new[]` with `delete[]`' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'tip',
          title: 'Modern C++ almost never writes delete',
          md: '`auto p = std::make_unique<Point>(1, 2);` makes the same heap object, and the `unique_ptr` deletes it when it goes out of scope, even if an exception is thrown. The C++ Core Guidelines say: no naked `new` and `delete`. The next topic, *RAII and smart pointers*, is about exactly this.',
        },
      ],
    },
    { t: 'check', ids: ['dyn-obj-order', 'dyn-obj-match', 'dyn-obj-ctor', 'dyn-obj-mix'] },
  ],
}
