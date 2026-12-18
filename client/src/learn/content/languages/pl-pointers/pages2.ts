import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Pointers (C and C++) — pages 4 and 5: pointers to structs and linked nodes,
 * then const pointers, pointers to pointers and C++ references.
 */

export const structs: Page = {
  id: 'structs',
  title: 'Pointers to structs',
  summary: 'p->field reads a field through a pointer. A struct that holds a pointer to another struct of its kind links nodes into lists and trees.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A pointer can point at a whole struct. To reach a field through it you could write \`(*p).x\` (the brackets matter: \`.\` binds tighter than \`*\`), but everyone writes the shorthand **\`p->x\`**.

Passing a pointer to a struct is also how a function changes a struct, or avoids copying a big one: \`void move(struct Point *pt, int dx)\` gets 8 bytes, the address, instead of a copy of every field.

The most important use is a struct that holds a pointer to **another struct of the same kind**:

\`\`\`c
struct Node {
    int value;
    struct Node *next;   // the following node, or NULL at the end
};
\`\`\`

Each node knows only where the next one is. Starting from a \`head\` pointer, \`for (p = head; p != NULL; p = p->next)\` visits every node in order. Linked lists, trees and graphs in C and C++ are all built from this one idea. (The DSA course's linked-list chapter does the rest: inserting, deleting, reversing.)`,
    },
    { t: 'viz', algo: 'pl-ptr-list', caption: 'p starts at head and follows each node\'s next field until it becomes NULL.' },
    {
      t: 'lab',
      title: 'Three linked nodes',
      code: {
        c: prog`
#include <stdio.h>
#include <stddef.h>

struct Node {
    int value;
    struct Node *next;
};

int main(void) {
    struct Node c = {3, NULL};  // the last node: next is NULL
    struct Node b = {2, &c};
    struct Node a = {1, &b};
    struct Node *head = &a;

    printf("list:");
    int length = 0;
    for (struct Node *p = head; p != NULL; p = p->next) {
        if (length > 0) {
            printf(" ->");
        }
        printf(" %d", p->value);
        length++;
    }
    printf("\nlength: %d\n", length);

    for (struct Node *p = head; p != NULL; p = p->next) {
        p->value *= 10;         // change each node through p
    }
    printf("after p->value *= 10:");
    for (const struct Node *p = head; p != NULL; p = p->next) {
        printf(" %d", p->value);
    }
    printf("\n");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

struct Node {
    int value;
    Node *next;                 // in C++ the word struct is not needed here
};

int main() {
    Node c{3, nullptr};         // the last node: next is nullptr
    Node b{2, &c};
    Node a{1, &b};
    Node *head = &a;

    std::cout << "list:";
    int length = 0;
    for (Node *p = head; p != nullptr; p = p->next) {
        if (length > 0) {
            std::cout << " ->";
        }
        std::cout << " " << p->value;
        length++;
    }
    std::cout << "\nlength: " << length << "\n";

    for (Node *p = head; p != nullptr; p = p->next) {
        p->value *= 10;         // change each node through p
    }
    std::cout << "after p->value *= 10:";
    for (const Node *p = head; p != nullptr; p = p->next) {
        std::cout << " " << p->value;
    }
    std::cout << "\n";
}
`,
      },
      out: {
        c: 'list: 1 -> 2 -> 3\nlength: 3\nafter p->value *= 10: 10 20 30\n',
        cpp: 'list: 1 -> 2 -> 3\nlength: 3\nafter p->value *= 10: 10 20 30\n',
      },
      note: 'These nodes are locals on the stack, which is fine here because they live as long as main. A real list makes nodes with malloc or new, so it can grow and outlive the function that built it (next topic). The last loop uses a pointer to const: it only reads.',
    },
    {
      t: 'compare',
      title: 'Structs through pointers',
      rows: [
        { aspect: 'A field through a pointer', cells: { c: '`p->x`, the same as `(*p).x`', cpp: '`p->x`, the same as `(*p).x`' } },
        { aspect: 'A self-referring struct', cells: { c: '`struct Node { int v; struct Node *next; };`', cpp: '`struct Node { int v; Node *next; };`' } },
        { aspect: 'Pass to change it', cells: { c: '`void f(struct Point *pt)`', cpp: '`void f(Point &pt)` (a reference), or a pointer' } },
        { aspect: 'Pass a big one to read', cells: { c: '`void f(const struct Big *b)`', cpp: '`void f(const Big &b)`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Java, Python and JavaScript do this for you',
      md: 'In those languages every object variable is already a reference, much like a pointer you cannot do arithmetic on. `node.next` there is `p->next` here; `null` and `None` play the part of NULL; and the garbage collector stops references from dangling. C and C++ show you the machinery directly.',
    },
    { t: 'check', ids: ['ptr-str-arrow', 'ptr-str-out', 'ptr-str-fill', 'ptr-str-why'] },
  ],
}

export const constref: Page = {
  id: 'const',
  title: 'const, pointers to pointers, references',
  summary: 'const can protect the value a pointer points to, or the pointer itself. A pointer to a pointer lets a function move the caller\'s pointer. C++ references are pointers that cannot be null or re-pointed.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `**const with pointers.** Read the declaration from right to left:

- \`const int *p\` (also written \`int const *p\`): p is a pointer to a **const int**. You may move p, but not change \`*p\`. Use it for parameters a function only reads: \`int sum(const int *a, int n)\`.
- \`int *const p\`: p is a **const pointer** to an int. p always points to the same place, but \`*p\` may change.
- \`const int *const p\`: neither may change.

**Pointers to pointers.** A function gets copies of its arguments, and a pointer argument is no exception: \`void f(int *p) { p++; }\` moves only f's copy. To move the **caller's** pointer, pass its address, an \`int **\`, and write \`(*pp)++\`. The same trick appears as \`char **argv\` in \`main\`, and in functions that hand back a newly made block through a parameter.

**References (C++ only).** \`int &r = x;\` makes r another name for x. Under the hood it is usually a pointer, but:

- it must be bound when it is made, and can never be re-pointed;
- it cannot be null;
- you use it without \`*\` or \`&\`: \`r = 9;\` sets x.

Modern C++ uses references for parameters (\`const std::string &s\`, \`Point &pt\`) and keeps raw pointers for "may be null" and "can be re-pointed".`,
    },
    {
      t: 'lab',
      title: 'Moving the caller\'s pointer',
      code: {
        c: prog`
#include <stdio.h>

void advance(int **pp) {        // a pointer to the caller's pointer
    (*pp)++;                    // moves the caller's p on by one int
}

int sum(const int *a, int n) {  // const: sum promises not to change the items
    int total = 0;
    for (int i = 0; i < n; i++) {
        total += a[i];
    }
    // a[0] = 0;  would not compile: a points to const int
    return total;
}

int main(void) {
    int a[3] = {10, 20, 30};
    int *p = a;
    printf("*p before: %d\n", *p);
    advance(&p);
    printf("after advance(&p): *p = %d\n", *p);
    printf("sum through const int *: %d\n", sum(a, 3));

    int x = 1;
    int *const fixed = &x;      // fixed cannot move; the int it points to can change
    *fixed = 7;
    printf("through int *const: x = %d\n", x);
    return 0;
}
`,
        cpp: prog`
#include <iostream>

void advance(int **pp) {        // a pointer to the caller's pointer
    (*pp)++;                    // moves the caller's p on by one int
}

int sum(const int *a, int n) {  // const: sum promises not to change the items
    int total = 0;
    for (int i = 0; i < n; i++) {
        total += a[i];
    }
    // a[0] = 0;  would not compile: a points to const int
    return total;
}

int main() {
    int a[3] = {10, 20, 30};
    int *p = a;
    std::cout << "*p before: " << *p << "\n";
    advance(&p);
    std::cout << "after advance(&p): *p = " << *p << "\n";
    std::cout << "sum through const int *: " << sum(a, 3) << "\n";

    int x = 1;
    int *const fixed = &x;      // fixed cannot move; the int it points to can change
    *fixed = 7;
    std::cout << "through int *const: x = " << x << "\n";

    int &r = x;                 // a reference: another name for x
    r = 9;                      // no * needed
    std::cout << "int &r = x, then r = 9: x = " << x << "\n";
}
`,
      },
      out: {
        c: '*p before: 10\nafter advance(&p): *p = 20\nsum through const int *: 60\nthrough int *const: x = 7\n',
        cpp: '*p before: 10\nafter advance(&p): *p = 20\nsum through const int *: 60\nthrough int *const: x = 7\nint &r = x, then r = 9: x = 9\n',
      },
      note: 'advance got the address of p, so (*pp)++ moved main\'s own p from a[0] to a[1]. With a plain int *p parameter, only advance\'s copy would have moved. In C++ the same job is usually done with a reference to a pointer: void advance(int *&p) { p++; }.',
    },
    {
      t: 'compare',
      title: 'Reading the declarations',
      rows: [
        { aspect: '`const int *p`', cells: { c: 'may move p; may not change *p', cpp: 'may move p; may not change *p' } },
        { aspect: '`int *const p`', cells: { c: 'may not move p; may change *p', cpp: 'may not move p; may change *p' } },
        { aspect: 'Change the caller\'s pointer', cells: { c: '`void f(int **pp)`, called as `f(&p)`', cpp: '`void f(int *&p)`, called as `f(p)` (or `int **`)' } },
        { aspect: 'Another name for x', cells: { c: 'not available: use a pointer', cpp: '`int &r = x;`' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'A reference can dangle too',
          md: '`int &bad() { int x = 5; return x; }` returns a reference to a local that is wiped on return, exactly like returning `&x`. GCC warns ("reference to local variable returned"). A reference is never null, but it is only as safe as the thing it refers to.',
        },
      ],
    },
    { t: 'check', ids: ['ptr-con-which', 'ptr-con-pp', 'ptr-con-ref', 'ptr-con-match'] },
  ],
}
