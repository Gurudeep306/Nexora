import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Dynamic memory in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-dyn-block': prog`
int n = {=n};              // @start
int *a = malloc(n * sizeof *a); // @ask
if (a == NULL) return 1;
for (int i = 0; i < n; i++)
    a[i] = i * i;          // @fill
free(a);                   // @free
a = NULL;                  // @null
// the block is back       @after
`,
    'pl-dyn-grow': prog`
int cap = 2, count = 0;
int *a = malloc(cap * sizeof *a); // @start
for (int x = 1; x <= {=n}; x++) {
    if (count == cap) {
        cap *= 2;
        int *b = realloc(a,
            cap * sizeof *a); // @grow
        if (b == NULL) break;
        a = b;
    }
    a[count++] = x;        // @add
}
// free(a) at the end      @after
`,
    'pl-dyn-own': prog`
Point *make(int x, int y) {
    Point *p = malloc(sizeof *p);
    if (p == NULL) return p;
    *p = (Point){x, y};
    return p;              // @make
}
void show(const Point *q) {
    printf("%d %d\n",
           q->x, q->y);    // @show
}
Point *a = make({=x}, {=y}); // @back
show(a);                   // @after1
free(a);                   // @free
// main was the owner      @after
`,
    'pl-dyn-dangle': prog`
int *p = malloc(sizeof *p);
*p = {=v};
int *q = p;                // @two
free(p);                   // @free
int *r = malloc(sizeof *r); // @reuse
*r = 99;                   // @write
printf("%d\n", *q);        // @read
// q must not be used here @after
`,
    'pl-dyn-leak': prog`
bool tidy = {=first};
int *p = malloc(3 * sizeof *p); // @one
if (tidy) free(p);         // @give
p = malloc(3 * sizeof *p); // @two
free(p);                   // @free
// what is still taken?    @after
`,
  },
  syntax: {
    malloc: [
      'int *a = ',
      ['malloc(n * sizeof *a)', 'room for n ints, contents unknown'],
      ';\nif (',
      ['a == NULL', 'there was no room'],
      ') return 1;\n\na[0] = 5;\n',
      ['free(a);', 'give it back, once'],
      '\n',
      ['a = NULL;', 'so nobody follows it by mistake'],
      '\n\nint *z = ',
      ['calloc(n, sizeof *z)', 'the same, filled with zeros'],
      ';',
    ],
    grow: [
      'if (',
      ['count == cap', 'no place left'],
      ') {\n    int *b = ',
      ['realloc(a, 2 * cap * sizeof *a)', 'a larger block, with all items copied'],
      ';\n    if (',
      ['b == NULL', 'a is still good then'],
      ') return false;\n    ',
      ['a = b;', 'the old address is worth nothing now'],
      '\n    cap *= 2;\n}\na[count++] = x;',
    ],
    objects: [
      'typedef struct { int x, y; } Point;\n\nPoint *p = ',
      ['malloc(sizeof *p)', 'room for one Point'],
      ';\nif (p == NULL) return 1;\n',
      ['*p = (Point){3, 4};', 'fill all the fields'],
      '\nprintf("%d\\n", ',
      ['p->x', 'follow the pointer'],
      ');\n',
      ['free(p);', 'only the owner says this'],
    ],
    bugs: [
      ['free(p); p = NULL;', 'against use after free, and against twice'],
      '\n\nchar *t = malloc(',
      ['strlen(s) + 1', 'one more, for the end sign'],
      ');\n\n',
      ['free(p);', 'first the old block'],
      '\np = malloc(8);\n\nif (failed) {\n    ',
      ['free(buf);', 'on every way out'],
      '\n    return -1;\n}',
    ],
    tools: [
      '// gcc ',
      ['-Wall -Wextra', 'warnings, always on'],
      ' main.c\n// gcc ',
      ['-g', 'keeps the line numbers'],
      ' ',
      ['-fsanitize=address', 'checks every access while it runs'],
      ' main.c\n// ',
      ['valgrind ./a.out', 'watches a program as it is'],
    ],
  },
  bridge: {},
  projects: {
    asan: {
      files: [
        {
          name: 'main.c',
          code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(sizeof *p);
    if (p == NULL) return 1;
    *p = 5;
    free(p);
    if (*p == 7) printf("seven\n");
    return 0;
}
`,
        },
      ],
      run: [
        { cmd: 'gcc main.c -o app', out: '' },
        { cmd: './app', out: '' },
        { cmd: 'gcc -g -fsanitize=address main.c -o app', out: '' },
        { cmd: './app', fails: true, out: '…\n…ERROR: AddressSanitizer: heap-use-after-free on address …\nREAD of size 4 at …\n    #0 … in main …main.c:9\n…\nfreed by thread T0 here:\n…\n    #1 … in main …main.c:8\n…\npreviously allocated by thread T0 here:\n…\n    #1 … in main …main.c:5\n…\n' },
      ],
    },
  },
  labs: {
    size: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *a = malloc(10 * sizeof *a);
    if (a == NULL) return 1;
    printf("the block: %zu\n", 10 * sizeof *a);
    printf("a itself: %zu\n", sizeof a);
    free(a);
    return 0;
}
`,
      out: 'the block: 40\na itself: 8\n',
    },
    copies: {
      code: prog`
#include <stdio.h>

int copies(int n, int cap, int doubling) {
    int all = 0;
    for (int count = 0; count < n; count++) {
        if (count == cap) {
            all += count;    // every number moves
            cap = doubling ? cap * 2 : cap + 10;
        }
    }
    return all;
}

int main(void) {
    printf("ten more: %d\n", copies(1000, 10, 0));
    printf("doubling: %d\n", copies(1000, 1, 1));
    return 0;
}
`,
      out: 'ten more: 49500\ndoubling: 1023\n',
    },
    copy: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { int x, y; } Point;

int main(void) {
    Point *a = malloc(sizeof *a), *b = malloc(sizeof *b);
    if (a == NULL || b == NULL) return 1;
    *a = (Point){1, 2};
    *b = *a;
    free(a);
    printf("%d %d\n", b->x, b->y);
    free(b);
    return 0;
}
`,
      out: '1 2\n',
    },
    again: {
      code: prog`
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *p = malloc(16);
    uintptr_t before = (uintptr_t)p;    // the address, as a number
    free(p);
    int *q = malloc(16);
    printf("%s\n", (uintptr_t)q == before ? "the same place" : "another place");
    free(q);
    return 0;
}
`,
      out: 'the same place\n',
    },
    quiet: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int total = 0;
    for (int i = 0; i < 1000; i++) {
        char *p = malloc(100);
        if (p == NULL) return 1;
        p[0] = 'x';
        total += 100;
    }
    printf("%d bytes taken, none given back\n", total);
    return 0;
}
`,
      out: '100000 bytes taken, none given back\n',
    },
  },
  breaks: {
    copy: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char name[] = "asha";
    char *copy = malloc(strlen(name) + 1);
    if (copy == NULL) return 1;
    copy = name;
    copy[0] = 'x';
    printf("%s %s\n", name, copy);
    return 0;
}
`,
      line: 9,
      kind: 'wrong',
      shows: 'xsha xsha\n',
      why: 'copy = name copies the address, and the new block is lost. Copy the letters into the block.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char name[] = "asha";
    char *copy = malloc(strlen(name) + 1);
    if (copy == NULL) return 1;
    strcpy(copy, name);
    copy[0] = 'x';
    printf("%s %s\n", name, copy);
    free(copy);
    return 0;
}
`,
      out: 'asha xsha\n',
    },
    push: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int cap = 2, count = 0;
    int *a = malloc(cap * sizeof *a);
    if (a == NULL) return 1;
    for (int x = 1; x <= 3; x++) {
        if (count == cap) {
            int *b = realloc(a, 2 * cap * sizeof *a);
            if (b == NULL) return 1;
            a = b;
        }
        a[count++] = x;
    }
    printf("%d of %d\n", count, cap);
    free(a);
    return 0;
}
`,
      line: [9, 10, 11, 12],
      kind: 'wrong',
      shows: '3 of 2\n',
      why: 'The block has 4 places, but cap still says 2. count == cap never comes true again, so number 5 is written behind the block.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int cap = 2, count = 0;
    int *a = malloc(cap * sizeof *a);
    if (a == NULL) return 1;
    for (int x = 1; x <= 3; x++) {
        if (count == cap) {
            int *b = realloc(a, 2 * cap * sizeof *a);
            if (b == NULL) return 1;
            a = b;
            cap *= 2;
        }
        a[count++] = x;
    }
    printf("%d of %d\n", count, cap);
    free(a);
    return 0;
}
`,
      out: '3 of 4\n',
    },
    make: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { int x; } Point;

Point *make(int x) {
    static Point p;
    p.x = x;
    return &p;
}

int main(void) {
    Point *a = make(1), *b = make(2);
    printf("%d %d\n", a->x, b->x);
    return 0;
}
`,
      line: [7, 8, 9],
      kind: 'wrong',
      shows: '2 2\n',
      why: 'There is only one static p, and both pointers lead to it. Ask for a new Point in each call.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { int x; } Point;

Point *make(int x) {
    Point *p = malloc(sizeof *p);
    if (p != NULL) p->x = x;
    return p;
}

int main(void) {
    Point *a = make(1), *b = make(2);
    if (a != NULL && b != NULL) printf("%d %d\n", a->x, b->x);
    free(a);
    free(b);
    return 0;
}
`,
      out: '1 2\n',
    },
    twice: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *p = malloc(5);
    if (p == NULL) return 1;
    strcpy(p, "chai");
    char *q = p;
    printf("%s\n", q);
    free(p);
    free(q);
    printf("done\n");
    return 0;
}
`,
      line: [11, 12],
      kind: 'runtime',
      shows: 'chai\nfree(): double free detected in tcache 2\nAborted (core dumped)',
      match: 'double free',
      why: 'p and q are two names for one block, and it can go back only once.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *p = malloc(5);
    if (p == NULL) return 1;
    strcpy(p, "chai");
    char *q = p;
    printf("%s\n", q);
    free(p);
    printf("done\n");
    return 0;
}
`,
      out: 'chai\ndone\n',
    },
    back: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    const char *words[] = {"tea", "of", "chai"};
    int left = 0;
    for (int i = 0; i < 3; i++) {
        char *copy = malloc(strlen(words[i]) + 1);
        if (copy == NULL) return 1;
        left++;
        strcpy(copy, words[i]);
        if (strlen(copy) < 3) continue;
        printf("%s\n", copy);
        free(copy);
        left--;
    }
    printf("%d left\n", left);
    return 0;
}
`,
      line: 13,
      kind: 'wrong',
      shows: 'tea\nchai\n1 left\n',
      why: 'For "of", continue jumps over the free. Only the printing should be left out.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    const char *words[] = {"tea", "of", "chai"};
    int left = 0;
    for (int i = 0; i < 3; i++) {
        char *copy = malloc(strlen(words[i]) + 1);
        if (copy == NULL) return 1;
        left++;
        strcpy(copy, words[i]);
        if (strlen(copy) >= 3) printf("%s\n", copy);
        free(copy);
        left--;
    }
    printf("%d left\n", left);
    return 0;
}
`,
      out: 'tea\nchai\n0 left\n',
    },
  },
  arrange: {
    squares: {
      before: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int n = 4;',
      lines: ['    int *a = malloc(n * sizeof *a);\n    if (a == NULL) return 1;', '    for (int i = 0; i < n; i++) a[i] = {{i * i|i + i}};', '    for (int i = 0; i < n; i++) printf("%d ", {{a[i]|a}});', '    free(a);'],
      after: '    return 0;\n}',
      out: '0 1 4 9 ',
    },
    life: {
      before: '#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { int x, y; } Point;\n\nPoint *make(int x, int y) {\n    Point *p = malloc(sizeof *p);\n    if (p != NULL) *p = (Point){x, y};\n    return p;\n}\n\nint main(void) {',
      lines: ['    Point *a = make({{1, 2|2, 1}});\n    if (a == NULL) return 1;', '    a->x = 5;', '    printf("%d %d\\n", a->x, a->y);', '    free({{a|a->x}});'],
      after: '    return 0;\n}',
      out: '5 2\n',
    },
    change: {
      before: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *p = malloc(sizeof *p);\n    if (p == NULL) return 1;\n    *p = 1;',
      lines: ['    printf("%d\\n", *p);', '    free(p);', '    p = malloc(sizeof *p);\n    if (p == NULL) return 1;\n    *p = 2;', '    printf("%d\\n", {{*p|p}});'],
      after: '    free(p);\n    return 0;\n}',
      out: '1\n2\n',
    },
  },
  makes: {
    evens: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int *evens(const int *a, int n, int *count) {
    int *out = malloc((n + 1) * sizeof *out);
    if (out == NULL) return NULL;
    // your code here
    if (n > 0 && a[0] == 0) *count = 0;
    return out;
}

int main(void) {
    int a[100], n = 0, count = 0;
    while (n < 100 && scanf("%d", &a[n]) == 1) n++;
    int *e = evens(a, n, &count);
    if (e == NULL) return 1;
    printf("%d:", count);
    for (int i = 0; i < count; i++) printf(" %d", e[i]);
    printf("\n");
    free(e);
    return 0;
}
`,
      idiom: 'A struct with the pointer and the count together is easier to hand around.',
    },
    push: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct { int *items; int count, cap; } List;

bool push(List *l, int x) {
    // your code here
    return l != NULL && x > -1000000;
}

int main(void) {
    List l = {malloc(2 * sizeof(int)), 0, 2};
    int x;
    if (l.items == NULL) return 1;
    while (scanf("%d", &x) == 1) {
        if (!push(&l, x)) return 1;
    }
    printf("%d of %d:", l.count, l.cap);
    for (int i = 0; i < l.count; i++) printf(" %d", l.items[i]);
    printf("\n");
    free(l.items);
    return 0;
}
`,
      idiom: 'You can start with `{NULL, 0, 0}`: then grow to `cap ? cap * 2 : 4`, for twice 0 is still 0.',
    },
    mirror: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { int x, y; } Point;

Point *mirror(Point *p) {
    // your code here
    return p;
}

int main(void) {
    Point *a = malloc(sizeof *a);
    if (a == NULL || scanf("%d %d", &a->x, &a->y) != 2) return 1;
    Point *b = mirror(a);
    if (b == NULL) return 1;
    printf("%d %d\n%d %d\n", a->x, a->y, b->x, b->y);
    if (b != a) free(b);
    free(a);
    return 0;
}
`,
      idiom: 'For two ints you need no heap at all: hand back the Point itself, `Point mirror(Point p)`.',
    },
    join: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char *join(const char *a, const char *b) {
    // your code here
    return a == b ? NULL : calloc(1, 1);
}

int main(void) {
    char a[50], b[50];
    if (scanf("%49s %49s", a, b) != 2) return 1;
    char *both = join(a, b);
    if (both == NULL) return 1;
    printf("%s\n", both);
    free(both);
    return 0;
}
`,
      idiom: '`snprintf(out, size, "%s%s", a, b)` joins as well, and never writes too much.',
    },
    release: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int taken = 0, back = 0;

void *take(size_t bytes) {
    taken++;
    return malloc(bytes);
}

void give(void *p) {
    back++;
    free(p);
}

void release(int **rows, int n) {
    // your code here
    if (rows == NULL && n > 0) give(rows);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int **rows = take((n + 1) * sizeof *rows);
    if (rows == NULL) return 1;
    for (int i = 0; i < n; i++) rows[i] = take(4 * sizeof(int));
    release(rows, n);
    printf("%d taken, %d back\n", taken, back);
    return 0;
}
`,
      idiom: 'One single block of `rows * columns` ints needs one free, and is faster to walk.',
    },
  },
}
export default pack
