import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-mem-stack': prog`
int square(int n) {              // @squareIn
    int s = n * n;               // @squareRun
    return s;                    // @squareOut
}
int cube(int n) {                // @cubeIn
    int c = n * n * n;           // @cubeRun
    return c;                    // @cubeOut
}
// in main
int x = square(a);               // @start
int y = cube(a);
printf("%d\n", x + y);           // @done`,
    'pl-mem-heap': prog`
int *squares(int n) {            // @call
    int *xs;
    xs = malloc(n * sizeof *xs); // @alloc
    for (int i = 0; i < n; i++)
        xs[i] = i * i;           // @fill
    return xs;                   // @ret
}
// in main
int *s = squares(n);             // @start
printf("%d\n", s[n - 1]);        // @use
free(s);                         // @free`,
    'pl-mem-copy': prog`
int *a = make_list(1, 2, 3);     // @start
int *b = a;                      // @copy
b[0] = x;                        // @change
printf("%d %d\n", a[0], b[0]);   // @read`,
    'pl-mem-free': prog`
void work(int r) {
    int *xs = make_pair(r, r);   // @make
    free(xs);                    // @free
}                                // @end
// in main
for (int r = 1; r <= rounds; r++) // @start
    work(r);
// the program goes on           // @done`,
    'pl-mem-depth': prog`
int sum(int n) {                 // @call,full
    if (n == 0) return 0;        // @base
    return n + sum(n - 1);       // @ret
}
// in main
printf("%d\n", sum(n));          // @start,done`,
  },
  syntax: {
    stack: [
      'int square(',
      ['int n', 'one slot in this call’s frame'],
      ') {\n    ',
      ['int s', 'one more slot in the frame'],
      ' = n * n;\n    ',
      ['return s;', 'hands the value back; the frame ends'],
      '\n}',
    ],
    heap: [
      ['int *xs', 'in the frame: only an arrow'],
      ' = ',
      ['malloc', 'ask for a block on the heap'],
      '(',
      ['n', 'how many numbers'],
      ' * ',
      ['sizeof *xs', 'the bytes one of them takes'],
      ');',
    ],
    objects: [
      'int *b = ',
      ['a', 'the arrow is copied: same block'],
      ';\n',
      ['int *c = malloc(3 * sizeof *c);', 'a second block'],
      '\n',
      ['memcpy(c, a, 3 * sizeof *c);', 'the numbers copied into it'],
    ],
    cleanup: [
      ['free(xs);', 'gives the block back, exactly once'],
      '\nxs = ',
      ['NULL', 'so the old address cannot be used'],
      ';',
    ],
    depth: [
      'if (n == 0) ',
      ['return 0;', 'the stop: no further call'],
      '\nreturn ',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['sum(n - 1)', 'one more frame'],
      ';',
    ],
  },
  bridge: {
    stack: {
      code: prog`
int total;
total = 0;
printf("%d\n", total);`,
      rows: {
        make: { code: 'int total;', look: 'int name' },
        read: { code: 'printf("%d", total)', look: 'read', means: 'garbage', note: 'Whatever the slot held before. No error.' },
      },
    },
    heap: {
      code: prog`
int n = 3;
int *xs = malloc(n * sizeof *xs);
xs[0] = 5;
printf("%d\n", xs[0]);
free(xs);`,
      rows: {
        make: { code: 'malloc(n * sizeof *xs)', look: 'malloc' },
        fresh: { code: 'old bytes', look: 'garbage', note: 'calloc gives zeros.' },
        back: { code: 'free(xs);', look: 'free', note: 'Your job, exactly once.' },
      },
    },
    objects: {
      code: prog`
int *a = make_list(1, 2, 3);
int *b = a;
int *c = malloc(3 * sizeof *c);
memcpy(c, a, 3 * sizeof *c);
b[0] = 9;`,
      rows: {
        assign: { code: 'b = a', look: 'b = a', means: 'shares', note: 'Two pointers, one block.' },
        copy: { code: 'malloc, then memcpy', look: 'memcpy' },
        same: { code: 'a == b', look: '==', means: 'same block' },
      },
    },
    cleanup: {
      code: prog`
void work(void) {
    int *xs = make_list(1, 2, 3);
    printf("%d\n", xs[0]);
    free(xs);
}`,
      rows: {
        who: { code: 'you', look: 'you' },
        when: { code: 'at the line with free', look: 'free line' },
        early: { code: 'free(xs);', look: 'free' },
      },
    },
    depth: {
      code: prog`
int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}`,
      rows: {
        says: { code: 'Segmentation fault', look: 'Segmentation fault' },
        room: { code: '8 MB', look: '8 MB', note: 'On Linux. 1 MB on Windows.' },
        catch: { none: true, instead: 'The program is ended. Prevent it with a loop.' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
#include <stdio.h>

int half(int n) {
    printf("half in\n");
    int r = n / 2;
    printf("half out\n");
    return r;
}

int quarter(int n) {
    printf("quarter in\n");
    int r = half(half(n));
    printf("quarter out\n");
    return r;
}

int main(void) {
    printf("%d\n", quarter(12));
    return 0;
}
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int *squares(int n) {
    int *xs = malloc(n * sizeof *xs);
    if (xs == NULL) exit(1);
    for (int i = 0; i < n; i++) xs[i] = i * i;
    return xs;
}

int main(void) {
    int *s = squares(4);
    int *t = squares(3);
    s[0] = 100;
    printf("%d %d %d %d\n", s[0], s[1], s[2], s[3]);
    printf("%d %d %d\n", t[0], t[1], t[2]);
    free(s);
    free(t);
    return 0;
}
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int *a = malloc(3 * sizeof *a);
    int *c = malloc(3 * sizeof *c);
    if (a == NULL || c == NULL) return 1;
    for (int i = 0; i < 3; i++) a[i] = i + 1;

    int *b = a;                   // the address only
    memcpy(c, a, 3 * sizeof *c);  // the numbers
    b[0] = 9;
    c[1] = 7;
    printf("%d %d %d\n", a[0], a[1], a[2]);
    printf("%d %d %d\n", b[0], b[1], b[2]);
    printf("%d %d %d\n", c[0], c[1], c[2]);
    free(a);                      // b is the same block: free it once
    free(c);
    return 0;
}
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
    },
    cleanup: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *kept[4];
    int count = 0;
    for (int round = 1; round <= 4; round++) {
        int *block = calloc(1000, sizeof *block);
        if (block == NULL) return 1;
        if (round % 2 == 0) kept[count++] = block;  // this one stays
        else free(block);
    }
    printf("%d\n", count);
    for (int i = 0; i < count; i++) free(kept[i]);
    return 0;
}
`,
      out: '2\n',
    },
    depth: {
      code: prog`
#include <stdio.h>

int steps(int n) {
    if (n == 1) return 1;
    return 1 + steps(n / 2);
}

int main(void) {
    printf("%d\n", steps(1000000));
    return 0;
}
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
#include <stdio.h>

int *make(void) {
    int n = 42;
    return &n;
}

int main(void) {
    printf("%d\n", *make());
    return 0;
}
`,
      kind: 'runtime',
      line: [5, 4],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'n is gone when make returns, so its address leads nowhere. The compiler warned: "function returns address of local variable".',
      fix: prog`
#include <stdio.h>

int make(void) {
    int n = 42;
    return n;           // the value itself
}

int main(void) {
    printf("%d\n", make());
    return 0;
}
`,
      out: '42\n',
    },
    heap: {
      code: prog`
#include <stdio.h>

int *xs;

int main(void) {
    xs[0] = 5;
    printf("%d\n", xs[0]);
    return 0;
}
`,
      kind: 'runtime',
      line: [3, 6],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'No block was ever made, so xs is NULL. Writing through it ends the program.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int *xs;

int main(void) {
    xs = malloc(3 * sizeof *xs);
    if (xs == NULL) return 1;
    xs[0] = 5;
    printf("%d\n", xs[0]);
    free(xs);
    return 0;
}
`,
      out: '5\n',
    },
    objects: {
      code: prog`
#include <stdio.h>

int main(void) {
    int empty[2] = {0, 0};
    int *grid[2] = {empty, empty};
    grid[0][0] = 1;
    for (int r = 0; r < 2; r++) printf("%d %d\n", grid[r][0], grid[r][1]);
    return 0;
}
`,
      kind: 'wrong',
      line: [5, 4],
      shows: '1 0\n1 0\n',
      why: 'Both rows of grid hold the address of the one array called empty, so both show the 1.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int grid[2][2] = {{0, 0}, {0, 0}};   // two rows of their own
    grid[0][0] = 1;
    for (int r = 0; r < 2; r++) printf("%d %d\n", grid[r][0], grid[r][1]);
    return 0;
}
`,
      out: '1 0\n0 0\n',
    },
    cleanup: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *a = malloc(8);
    if (a == NULL) return 1;
    char *b = a;
    strcpy(b, "hi");
    puts(a);
    free(a);
    free(b);
    return 0;
}
`,
      kind: 'runtime',
      line: [12, 11],
      shows: 'hi\nfree(): double free detected in tcache 2\nAborted (core dumped)',
      match: 'Aborted',
      why: 'a and b are one block, and it was given back twice. This time the library noticed; often it does not.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char *a = malloc(8);
    if (a == NULL) return 1;
    char *b = a;
    strcpy(b, "hi");
    puts(a);
    free(a);            // one block, one free
    return 0;
}
`,
      out: 'hi\n',
    },
    depth: {
      code: prog`
#include <stdio.h>

int count(int n) {
    if (n == 0) return 0;
    int rest = count(n - 2);
    return rest + 1;
}

int main(void) {
    printf("%d\n", count(5));
    return 0;
}
`,
      kind: 'runtime',
      line: [4, 5],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
#include <stdio.h>

int count(int n) {
    if (n <= 0) return 0;
    int rest = count(n - 2);
    return rest + 1;
}

int main(void) {
    printf("%d\n", count(5));
    return 0;
}
`,
      out: '3\n',
    },
  },
  arrange: {
    own: {
      before: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

void show(const int *xs) {
    printf("%d %d %d\n", xs[0], xs[1], xs[2]);
}

int main(void) {`,
      lines: [
        '    int a[] = {1, 2, 3};',
        '    int *b = {{malloc(sizeof a)|a}};',
        '    memcpy(b, a, sizeof a);',
        '    b[0] = 9;',
        '    show(a);',
        '    show(b);',
      ],
      after: prog`
    free(b);
    return 0;
}
`,
      free: [[3, 4]],
      out: '1 2 3\n9 2 3\n',
    },
    doubles: {
      before: prog`
#include <stdio.h>
#include <stdlib.h>
`,
      lines: [
        'int *doubles(int n) {',
        '    int *xs = {{malloc(n * sizeof *xs)|NULL}};',
        '    for (int i = 0; i < n; i++) {',
        '        xs[i] = {{(i + 1) * 2|i * 2|i}};',
        '    }',
        '    return {{xs|NULL}};',
        '}',
      ],
      after: prog`

int main(void) {
    int *d = doubles(3);
    printf("%d %d %d\n", d[0], d[1], d[2]);
    free(d);
    return 0;
}
`,
      out: '2 4 6\n',
    },
  },
  makes: {
    digits: {
      idiom: '`n /= 10` and `n % 10`: the usual pair for walking through digits.',
      starter: prog`
#include <stdio.h>

int digit_sum(int n) {
    // add the digits of n
    return n;
}

int main(void) {
    int count, n;
    if (scanf("%d", &count) != 1) return 1;
    while (count-- > 0 && scanf("%d", &n) == 1) printf("%d\n", digit_sum(n));
    return 0;
}
`,
    },
    remember: {
      idiom: 'Large programs keep a ring: one index that wraps round, and nothing is moved.',
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int *held[100];
int count = 0;

void remember(int number) {
    int *page = malloc(1000 * sizeof *page);
    if (page == NULL) exit(1);
    page[0] = number;
    held[count++] = page;
    // more than three? free the oldest and close the gap
}

int main(void) {
    int n, number;
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    while (n-- > 0 && scanf("%d", &number) == 1) remember(number);
    for (int i = 0; i < count; i++) {
        printf("%d ", held[i][0]);
        free(held[i]);
    }
    printf("\n");
    return 0;
}
`,
    },
    countdown: {
      idiom: 'The caller frees what the function made. Say so in a comment above it.',
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int *countdown(int n) {
    int *xs = calloc(n, sizeof *xs);
    // fill xs with n, n - 1, ..., 1
    return xs;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int *xs = countdown(n);
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
    free(xs);
    return 0;
}
`,
    },
    raised: {
      idiom: '`const int *marks` promises the caller that the old numbers stay.',
      starter: prog`
#include <stdio.h>
#include <stdlib.h>

int *raised(const int *marks, int n) {
    int *fresh = calloc(n, sizeof *fresh);
    // put marks[i] + 10 into fresh[i]
    fresh[0] = marks[0];
    return fresh;
}

void show(const int *xs, int n) {
    for (int i = 0; i < n; i++) printf("%d ", xs[i]);
    printf("\n");
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int *marks = malloc(n * sizeof *marks);
    for (int i = 0; i < n; i++) if (scanf("%d", &marks[i]) != 1) return 1;
    int *fresh = raised(marks, n);
    show(marks, n);
    show(fresh, n);
    free(marks);
    free(fresh);
    return 0;
}
`,
    },
    total: {
      idiom: '`long long` for sums: an int ends near two billion.',
      starter: prog`
#include <stdio.h>

long long total(int n) {
    // add 1 to n with a loop
    return n;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%lld\n", total(n));
    return 0;
}
`,
    },
  },
  questions: {
    'mem-stk-local': { code: prog`
int tick(void) {
    int n = 10;
    n++;
    return n;
}

// in main
printf("%d %d %d\n", tick(), tick(), tick());` },
    'mem-obj-out': { code: prog`
int numbers[3] = {1, 2, 3};
int *a = numbers;
int *b = a;
b[0] = 8;
printf("%d\n", a[0]);` },
    'mem-obj-copy': { miss: ['That copies the address, and the second block is lost.', 'That copies only the first number.', ''], prompt: 'a leads to three numbers, c to a second block of the same size. Which line gives c the same numbers?', options: ['`c = a;`', '`*c = *a;`', '`memcpy(c, a, 3 * sizeof *a);`'], answer: 2, explain: 'c = a copies the address and loses the second block. *c = *a copies only the first number.' },
  },
}
export default pack
