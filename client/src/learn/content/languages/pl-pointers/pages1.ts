import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Pointers (C and C++) — pages 1 to 3: addresses and dereferencing, pointer
 * arithmetic over arrays, and the null pointer.
 */

export const address: Page = {
  id: 'address',
  title: 'Addresses and *',
  summary: 'Every variable lives at an address. & gives that address, a pointer stores it, and * follows it back to the value: to read it or to change it.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Memory is a long row of bytes, each with a number: its **address**. An \`int\` takes 4 bytes, so \`int x = 5;\` occupies four of them, and the address of x is the address of the first.

A **pointer** is a variable whose value is an address. Three pieces of syntax do all the work:

- \`int *p;\` declares p as a "pointer to int": it will hold the address of an int.
- \`&x\` is the **address of** x. \`p = &x;\` stores it in p. We say "p points to x".
- \`*p\` **dereferences** p: it follows the address to the int that lives there. Reading \`*p\` reads x; \`*p = 20;\` changes x.

So after \`int *p = &x;\`, the expressions \`*p\` and \`x\` are two names for the same 4 bytes. The pointer itself is a separate variable with its own address, and it can be changed to point somewhere else.

Why have pointers at all? They let a function change the caller's variables (\`scanf("%d", &n)\`, \`swap(&a, &b)\`), they let you walk arrays and strings, they are how heap memory is reached (next topic), and they link structs into lists and trees.`,
    },
    { t: 'viz', algo: 'pl-ptr-deref', caption: 'p holds an address. *p is whatever int lives at that address: first x, then y.' },
    {
      t: 'lab',
      title: 'An address and what is there',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int x = 5;
    int *p = &x;            // p holds the address of x
    printf("x = %d\n", x);
    printf("*p = %d\n", *p);
    printf("p == &x: %s\n", p == &x ? "yes" : "no");
    *p = 20;                // write through p: this changes x
    printf("after *p = 20, x = %d\n", x);
    printf("sizeof(int) = %zu, sizeof(int *) = %zu\n", sizeof(int), sizeof(int *));
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int x = 5;
    int *p = &x;            // p holds the address of x
    std::cout << "x = " << x << "\n";
    std::cout << "*p = " << *p << "\n";
    std::cout << "p == &x: " << (p == &x ? "yes" : "no") << "\n";
    *p = 20;                // write through p: this changes x
    std::cout << "after *p = 20, x = " << x << "\n";
    std::cout << "sizeof(int) = " << sizeof(int) << ", sizeof(int *) = " << sizeof(int *) << "\n";
}
`,
      },
      out: {
        c: 'x = 5\n*p = 5\np == &x: yes\nafter *p = 20, x = 20\nsizeof(int) = 4, sizeof(int *) = 8\n',
        cpp: 'x = 5\n*p = 5\np == &x: yes\nafter *p = 20, x = 20\nsizeof(int) = 4, sizeof(int *) = 8\n',
      },
      note: 'The line *p = 20 never names x, yet x changes, because p holds x\'s address. A pointer is 8 bytes on a 64-bit machine, whatever it points to. The lab does not print the address itself (printf("%p", (void *)p) would), because it is different on every run: the system places memory at random places to make attacks harder.',
    },
    {
      t: 'compare',
      title: 'The pointer toolkit',
      rows: [
        { aspect: 'Declare a pointer', cells: { c: '`int *p;`', cpp: '`int *p;` (or `auto p = &x;`)' } },
        { aspect: 'Address of x', cells: { c: '`&x`', cpp: '`&x` (or `std::addressof(x)`)' } },
        { aspect: 'The value p points to', cells: { c: '`*p`', cpp: '`*p`' } },
        { aspect: 'Print an address', cells: { c: '`printf("%p", (void *)p)`', cpp: '`std::cout << p` (a `char *` prints as text, so cast it to `void *`)' } },
        { aspect: 'The safer cousin', cells: { c: 'none', cpp: 'a reference, `int &r = x;` (page 5)' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Where does the * belong?',
      md: '`int *p, q;` makes p a pointer and q a plain int: the `*` belongs to the name, not the type. Declare one pointer per line, or write `int *p, *q;`. And note that `*` means two things: in a declaration (`int *p`) it says "p is a pointer"; in an expression (`*p = 3`) it follows the pointer.',
    },
    { t: 'check', ids: ['ptr-adr-out', 'ptr-adr-size', 'ptr-adr-which', 'ptr-adr-decl'] },
  ],
}

export const arithmetic: Page = {
  id: 'arithmetic',
  title: 'Pointers and arrays',
  summary: 'An array\'s name turns into a pointer to its first item. p + 1 points to the next item, not the next byte, so a[i] is just *(a + i).',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Arrays and pointers are close relatives in C and C++:

- **An array's name decays to a pointer.** In almost every expression, \`a\` means \`&a[0]\`, the address of the first item. That is why you can write \`int *p = a;\`, and why a function parameter written \`int a[]\` is really \`int *a\`.
- **Adding to a pointer moves it by whole items.** If p points to an int, \`p + 1\` is the next int: the address goes up by \`sizeof(int)\`, which is 4, not by 1. For a \`double *\` it goes up by 8.
- **So indexing is pointer arithmetic.** \`a[i]\` is defined as \`*(a + i)\`: start at a, move i items, follow.
- **Subtracting two pointers into the same array** gives the number of items between them (a \`ptrdiff_t\`), and comparing them with \`<\` or \`!=\` tells you which comes first.

The classic loop walks a pointer from the start to **one past the end**: \`for (int *p = a; p != a + n; p++)\`. Pointing one past the end is allowed; reading there is not. C++'s \`begin()\` and \`end()\`, and every range-for loop, are built on exactly this idea.`,
    },
    { t: 'viz', algo: 'pl-ptr-arith', caption: 'p starts at a and moves 4 bytes at a time until it reaches end, one place past the last int.' },
    {
      t: 'lab',
      title: 'Walking an array by pointer',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int a[5] = {10, 20, 30, 40, 50};
    int n = 5;
    printf("a[2] = %d, *(a + 2) = %d\n", a[2], *(a + 2));

    int total = 0;
    for (int *p = a; p != a + n; p++) {   // a + n: one past the end
        total += *p;
    }
    printf("sum by walking p: %d\n", total);

    int *end = a + n;
    printf("end - a = %td items\n", end - a);
    printf("bytes from a[0] to a[1]: %td\n", (char *)&a[1] - (char *)&a[0]);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

int main() {
    int a[5] = {10, 20, 30, 40, 50};
    int n = 5;
    std::cout << "a[2] = " << a[2] << ", *(a + 2) = " << *(a + 2) << "\n";

    int total = 0;
    for (int *p = a; p != a + n; p++) {   // a + n: one past the end
        total += *p;
    }
    std::cout << "sum by walking p: " << total << "\n";

    int *end = a + n;
    std::cout << "end - a = " << (end - a) << " items\n";
    auto bytes = reinterpret_cast<char *>(&a[1]) - reinterpret_cast<char *>(&a[0]);
    std::cout << "bytes from a[0] to a[1]: " << bytes << "\n";
}
`,
      },
      out: {
        c: 'a[2] = 30, *(a + 2) = 30\nsum by walking p: 150\nend - a = 5 items\nbytes from a[0] to a[1]: 4\n',
        cpp: 'a[2] = 30, *(a + 2) = 30\nsum by walking p: 150\nend - a = 5 items\nbytes from a[0] to a[1]: 4\n',
      },
      note: 'end - a counts items (5), while the same distance in bytes is 5 × 4 = 20. Casting to char * makes the arithmetic count bytes, because a char is exactly 1 byte: that is how the last line sees the 4 bytes between neighbours.',
    },
    {
      t: 'compare',
      title: 'Arrays as pointers',
      rows: [
        { aspect: 'Pointer to the first item', cells: { c: '`a` or `&a[0]`', cpp: '`a`, `&a[0]`, or `v.data()` for a vector' } },
        { aspect: 'One past the end', cells: { c: '`a + n`', cpp: '`a + n`, or `std::end(a)`, `v.end()`' } },
        { aspect: 'Item i', cells: { c: '`a[i]` is `*(a + i)`', cpp: '`a[i]` is `*(a + i)`' } },
        { aspect: 'Items between p and q', cells: { c: '`q - p` (a `ptrdiff_t`, print with `%td`)', cpp: '`q - p`, or `std::distance(p, q)`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'No bounds check, ever',
      md: 'Nothing stops `p + 10` or `*(a + 7)` on a 5-item array. Moving more than one past the end, or reading at the end, is **undefined behaviour**: it may print junk, crash, or quietly change another variable. Keep the end pointer next to the start, and test against it every time.',
    },
    { t: 'check', ids: ['ptr-ari-addr', 'ptr-ari-same', 'ptr-ari-diff', 'ptr-ari-out'] },
  ],
}

export const nullptrs: Page = {
  id: 'null',
  title: 'Null and dangling pointers',
  summary: 'A null pointer points nowhere and must be checked before use. A dangling pointer is worse: it looks fine but points at memory that is gone.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `A pointer often needs a way to say "nothing here". That is the **null pointer**: \`NULL\` in C (or plain \`0\`; C23 adds \`nullptr\`), and \`nullptr\` in C++. It is a perfect answer from a search that found nothing, or the \`next\` of the last node in a list.

The rule is simple: **check before you dereference.** \`*p\` when p is null is undefined behaviour, and on every common system it crashes at once with a segmentation fault. That crash is the friendly case, because you find the bug.

The unfriendly case is a **dangling pointer**: one that still holds an address, but the thing that lived there is gone. It happens when:

- a function returns the address of its own local (its frame has been wiped);
- memory is freed with \`free\` or \`delete\` and the pointer is used afterwards ("use after free");
- a vector grows and moves its items, and an old pointer into it is kept.

A dangling pointer is not null, so a null check does not help. Reading through it may even seem to work, until the memory is reused. Tools such as AddressSanitizer (\`-fsanitize=address\`) and Valgrind catch these (topic *Dynamic memory*).`,
    },
    {
      t: 'lab',
      title: 'A search that may find nothing',
      code: {
        c: prog`
#include <stdio.h>
#include <stddef.h>

// Returns a pointer to the first item equal to want, or NULL if there is none.
int *find(int *a, int n, int want) {
    for (int i = 0; i < n; i++) {
        if (a[i] == want) {
            return &a[i];
        }
    }
    return NULL;
}

int main(void) {
    int a[5] = {10, 20, 30, 40, 50};

    int *hit = find(a, 5, 30);
    if (hit != NULL) {
        printf("found 30 at index %td\n", hit - a);
        *hit = 33;              // change the item through the pointer
        printf("changed it: a[2] = %d\n", a[2]);
    }

    int *miss = find(a, 5, 99);
    if (miss == NULL) {
        printf("99: not found (NULL)\n");
    } else {
        printf("99: found\n");
    }
    return 0;
}
`,
        cpp: prog`
#include <iostream>

// Returns a pointer to the first item equal to want, or nullptr if there is none.
int *find(int *a, int n, int want) {
    for (int i = 0; i < n; i++) {
        if (a[i] == want) {
            return &a[i];
        }
    }
    return nullptr;
}

int main() {
    int a[5] = {10, 20, 30, 40, 50};

    int *hit = find(a, 5, 30);
    if (hit != nullptr) {
        std::cout << "found 30 at index " << (hit - a) << "\n";
        *hit = 33;              // change the item through the pointer
        std::cout << "changed it: a[2] = " << a[2] << "\n";
    }

    int *miss = find(a, 5, 99);
    if (miss == nullptr) {
        std::cout << "99: not found (NULL)\n";
    } else {
        std::cout << "99: found\n";
    }
}
`,
      },
      out: {
        c: 'found 30 at index 2\nchanged it: a[2] = 33\n99: not found (NULL)\n',
        cpp: 'found 30 at index 2\nchanged it: a[2] = 33\n99: not found (NULL)\n',
      },
      note: 'The pointer find returns does two jobs: it says whether the item was found (null or not), and it lets the caller change the item in place. hit - a turns the pointer back into an index. Without the miss == NULL check, *miss would crash the program.',
    },
    {
      t: 'compare',
      title: '"Points nowhere"',
      rows: [
        { aspect: 'Spelling', cells: { c: '`NULL` (C23 also `nullptr`)', cpp: '`nullptr` (avoid `NULL` and `0`)' } },
        { aspect: 'Check', cells: { c: '`if (p != NULL)` or `if (p)`', cpp: '`if (p != nullptr)` or `if (p)`' } },
        { aspect: 'Dereferencing null', cells: { c: 'undefined: usually a segmentation fault', cpp: 'undefined: usually a segmentation fault' } },
        { aspect: 'Instead of a maybe-null pointer', cells: { c: 'return a found flag, or an index with -1', cpp: '`std::optional<T>`, or an iterator compared with `end()` (`std::find`)' } },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Set it to null after freeing',
      md: 'After `free(p);` write `p = NULL;` (or `p = nullptr;` after `delete p;`). A later mistaken `*p` then crashes at once instead of reading reused memory, and `free(NULL)` is defined to do nothing, so a second free becomes harmless. Other copies of the pointer can still dangle, so this is a habit, not a cure.',
    },
    { t: 'check', ids: ['ptr-nul-check', 'ptr-nul-dangle', 'ptr-nul-which', 'ptr-nul-free'] },
  ],
}
