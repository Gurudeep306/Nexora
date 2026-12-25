import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Undefined behaviour in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-und-assume': prog`
int next(int x) {          // @start
    int y = x + 1;         // @y
    return y > x;          // @compare
}
printf("%d\n",
       next({=x}));        // @run
// gcc and gcc -O2 may differ @after
`,
    'pl-c-und-room': prog`
int a = {=a};              // @start
int b = {=b};
if (a > INT_MAX - b)       // @left,ask
    printf("too large\n");
else
    printf("%d\n", a + b);
// not: if (a + b < 0)     @after
`,
    'pl-c-und-order': prog`
int a[] = {7, 7, 7, 7};
int i = {=i};              // @start
a[i] = i++;                // @one,two

// better:
a[i] = i;                  // @split
i++;                       // @after
`,
    'pl-c-und-vanish': prog`
// check first? {=first}      @start
int first(const int *p) {
    int x = *p;            // @read
    if (p == NULL)         // @check
        return -1;
    return x;              // @end
}
// better: the if on top   @after
`,
  },
  syntax: {
    open: [
      ['u + 1', 'unsigned: defined, it goes round to 0'],
      '\n',
      ['sizeof(int)', 'each compiler decides, and says so'],
      '\n',
      ['f() + g()', 'open: either one may run first'],
      '\n',
      ['INT_MAX + 1', 'undefined: anything may happen'],
    ],
    numbers: [
      '#include <limits.h>\n\nif (',
      ['a > INT_MAX - b', 'a + b would go past the top (b >= 0)'],
      ') ...\nif (',
      ['b == 0', 'never divide by zero'],
      ') ...\nif (',
      ['k < 0 || k >= 32', 'a shift must stay below the 32 bits'],
      ') ...\n',
      ['(long)a * b', 'work it out as longs from the start'],
    ],
    order: [
      ['a[i] = i;', 'one statement'],
      '\n',
      ['i++;', 'then the next: the order is clear'],
      '\n\nif (',
      ['i < n && a[i] > 0', 'left side first, always'],
      ') ...\n\nint x = next();\nint y = next();\n',
      ['add(x, y);', 'safer than add(next(), next())'],
    ],
    catching: [
      '// gcc ',
      ['-fsanitize=undefined', 'reports it while the program runs'],
      ' main.c\n// gcc ',
      ['-O2 -Wall', 'more warnings: the compiler thinks harder'],
      ' main.c\n\n#include <assert.h>\n',
      ['assert(p != NULL);', 'stop right here if this is false'],
      '\n// gcc ',
      ['-DNDEBUG', 'takes all asserts out'],
      ' main.c',
    ],
  },
  bridge: {},
  projects: {
    builds: {
      files: [
        { name: 'main.c', code: prog`
#include <limits.h>
#include <stdio.h>

int next_is_larger(int x) {
    int y = x + 1;
    return y > x;
}

int main(void) {
    printf("%d\n", next_is_larger(INT_MAX));
    return 0;
}
` },
      ],
      run: [
        { cmd: 'gcc -O0 main.c -o app', out: '' },
        { cmd: './app', out: '0\n' },
        { cmd: 'gcc -O2 main.c -o app', out: '' },
        { cmd: './app', out: '1\n' },
      ],
    },
    ubsan: {
      files: [
        { name: 'main.c', code: prog`
#include <limits.h>
#include <stdio.h>

int main(void) {
    int n = INT_MAX, places = 32;
    n = n + 1;
    int x = 1 << places;
    if (n == x) printf("equal\n");
    return 0;
}
` },
      ],
      run: [
        { cmd: 'gcc main.c -o app', out: '' },
        { cmd: './app', out: '' },
        { cmd: 'gcc -g -fsanitize=undefined main.c -o app', out: '' },
        { cmd: './app', out: "main.c:6:7: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'\nmain.c:7:15: runtime error: shift exponent 32 is too large for 32-bit type 'int'\n" },
      ],
    },
  },
  labs: {
    below: {
      code: prog`
#include <stdio.h>

int main(void) {
    unsigned u = 0;
    printf("%u\n", u - 1);
    printf("%u\n", u - 1 + 1);
    return 0;
}
`,
      out: '4294967295\n0\n',
    },
    minus: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d %d\n", -7 / 2, -7 % 2);
    printf("%d %d\n", 7 / -2, 7 % -2);
    return 0;
}
`,
      out: '-3 -1\n-3 1\n',
    },
    and: {
      code: prog`
#include <stdio.h>

int say(int n) {
    printf("%d ", n);
    return n;
}

int main(void) {
    if (say(1) && say(0) && say(3)) printf("all");
    printf("\n");
    return 0;
}
`,
      out: '1 0 \n',
    },
    ndebug: {
      code: prog`
#define NDEBUG    // or: gcc -DNDEBUG
#include <assert.h>
#include <stdio.h>

int main(void) {
    int n = 5;
    assert(++n > 0);
    printf("%d\n", n);
    return 0;
}
`,
      out: '5\n',
    },
  },
  breaks: {
    full: {
      code: prog`
#include <limits.h>
#include <stdio.h>

int main(void) {
    int x = INT_MAX;
    if (x + 1 < x) printf("full\n");
    else printf("room for more\n");
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'room for more\n',
      why: 'The sum is undefined, so the compiler may take x + 1 < x for always false. Ask without adding.',
      fix: prog`
#include <limits.h>
#include <stdio.h>

int main(void) {
    int x = INT_MAX;
    if (x == INT_MAX) printf("full\n");
    else printf("room for more\n");
    return 0;
}
`,
      out: 'full\n',
    },
    lakh: {
      code: prog`
#include <stdio.h>

int main(void) {
    int price = 100000, pieces = 50000;
    long total = price * pieces;
    printf("%ld\n", total);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: '705032704\n',
      why: 'Two ints are multiplied as ints, and only then stored in the long. Turn one into a long first.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int price = 100000, pieces = 50000;
    long total = (long)price * pieces;
    printf("%ld\n", total);
    return 0;
}
`,
      out: '5000000000\n',
    },
    tickets: {
      code: prog`
#include <stdio.h>

int main(void) {
    int i = 5;
    printf("%d %d\n", i++, i++);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: '6 5\n',
      why: 'i is changed twice in one call, with no order between: undefined. gcc began on the right here, and need not do so tomorrow.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int i = 5;
    printf("%d %d\n", i, i + 1);
    return 0;
}
`,
      out: '5 6\n',
    },
    late: {
      code: prog`
#include <stdio.h>

int first(const int *p) {
    int x = *p;
    if (p == NULL) return -1;
    return x;
}

int main(void) {
    printf("%d\n", first(NULL));
    return 0;
}
`,
      line: [4, 5],
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'p is followed before anyone asks whether it leads somewhere. The question must come first.',
      fix: prog`
#include <stdio.h>

int first(const int *p) {
    if (p == NULL) return -1;
    int x = *p;
    return x;
}

int main(void) {
    printf("%d\n", first(NULL));
    return 0;
}
`,
      out: '-1\n',
    },
  },
  arrange: {
    divide: {
      before: '#include <limits.h>\n#include <stdbool.h>\n#include <stdio.h>\n\nbool divide(int a, int b, int *out) {',
      lines: ['    if (b == {{0|1}}) return false;\n    if (a == INT_MIN && b == -1) return false;', '    a = a / b;', '    *out = {{a|b}};', '    return true;'],
      after: '}\n\nint main(void) {\n    int a[] = {8, 8, INT_MIN}, b[] = {2, 0, -1}, q = 0;\n    for (int i = 0; i < 3; i++) {\n        if (divide(a[i], b[i], &q)) printf("%d\\n", q);\n        else printf("no\\n");\n    }\n    return 0;\n}',
      out: '4\nno\nno\n',
    },
    safe: {
      before: '#include <stdio.h>\n\nint twice(const int *p) {',
      lines: ['    if (p {{==|!=}} NULL) return 0;', '    int x = *p;', '    x *= 2;', '    return x;'],
      after: '}\n\nint main(void) {\n    int n = 5;\n    printf("%d\\n", twice(&n));\n    printf("%d\\n", twice(NULL));\n    return 0;\n}',
      out: '10\n0\n',
    },
  },
  makes: {
    next: {
      starter: prog`
#include <limits.h>
#include <stdio.h>

int next(int x) {
    // your code here
    return x / 2 + INT_MAX / 2;
}

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    printf("%d\n", next(x));
    return 0;
}
`,
      idiom: 'Short: `return x < INT_MAX ? x + 1 : x;`',
    },
    add: {
      starter: prog`
#include <limits.h>
#include <stdbool.h>
#include <stdio.h>

bool add(int a, int b, int *sum) {
    // your code here
    *sum = 0;
    return a == b;
}

int main(void) {
    int a, b, sum = 0;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    if (add(a, b, &sum)) printf("%d\n", sum);
    else printf("does not fit\n");
    return 0;
}
`,
      idiom: 'Or add as `long long`, and then look whether the sum fits into an int.',
    },
    shift: {
      starter: prog`
#include <stdio.h>

void move_up(int *a, int n) {
    // your code here
    if (n > 0) a[0] = 0;
}

int main(void) {
    int a[51] = {0}, n = 0;
    while (n < 50 && scanf("%d", &a[n]) == 1) n++;
    move_up(a, n);
    for (int i = 0; i + 1 < n; i++) printf("%d%s", a[i], i + 2 < n ? " " : "\n");
    return 0;
}
`,
      idiom: '`memmove(a, a + 1, (n - 1) * sizeof *a);` does it in one call. memcpy may not overlap.',
    },
    get: {
      starter: prog`
#include <stdio.h>

int get(const int *a, int n, int i) {
    // your code here
    return n > 0 && i == 0 ? a[0] : 0;
}

int main(void) {
    int room[52] = {99}, *a = room + 1, i, n = 0;
    if (scanf("%d", &i) != 1) return 1;
    while (n < 50 && scanf("%d", &a[n]) == 1) n++;
    printf("%d\n", get(a, n, i));
    return 0;
}
`,
      idiom: 'If −1 may be a real number, hand back true or false, and the number through a pointer.',
    },
  },
}
export default pack
