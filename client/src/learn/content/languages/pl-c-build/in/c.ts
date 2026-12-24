import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Preprocessor, headers, linking and make. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-bld-macro': prog`
#define SQ(x) {=body}      // @swap
int a = {=a};
int s = SQ(a + 1);         // @start
printf("%d\n", s);         // @read
// a function is safer     @after
`,
    'pl-c-bld-paste': prog`
// main.c                  @start
#include "cup.h"           // @first
#include "shop.h"          // @shop

// cup.h, if guard is {=guard}
#ifndef CUP_H              // @again
#define CUP_H
struct Cup { int ml; };
#endif

// shop.h includes cup.h   @after
`,
    'pl-c-bld-link': prog`
// count.h, for both files   @start
{=line}

// main.c
#include "count.h"         // @main
printf("%d\n", count);

// count.c
#include "count.h"         // @count

// gcc main.o count.o        @link
// one name, one place       @after
`,
    'pl-c-bld-make': prog`
# {=edit} has changed        @start
shop: main.o prices.o      # @shop
	gcc main.o prices.o -o shop
main.o: main.c prices.h    # @main
	gcc -c main.c
prices.o: prices.c prices.h # @prices
	gcc -c prices.c
# target: what it needs      @after
`,
  },
  syntax: {
    macros: [
      ['#include <stdio.h>', 'paste this file here'],
      '\n',
      ['#define MAX 100', 'from here on, MAX becomes 100'],
      '\n#define SQ(x) ',
      ['((x) * (x))', 'brackets round each x and round the whole'],
      '\n\n',
      ['#ifdef DEBUG', 'only if DEBUG was defined'],
      '\nprintf("x is %d\\n", x);\n',
      ['#endif', 'here it goes on for everyone'],
    ],
    headers: [
      ['#ifndef PRICES_H', 'the first time it is read?'],
      '\n',
      ['#define PRICES_H', 'then remember that it was'],
      '\n\nstruct Price { int rupees; };\n',
      ['int total(int price, int n);', 'there is such a function, somewhere'],
      '\n\n',
      ['#endif', 'the end of the guarded part'],
    ],
    linking: [
      '// count.h\n',
      ['extern int count;', 'it exists, and is made elsewhere'],
      '\n\n// count.c\n#include "count.h"\n',
      ['int count = 0;', 'made here, and only here'],
      '\n',
      ['static int step = 1;', 'for this file alone'],
      '\n\n',
      ['static', 'other files cannot call it'],
      ' int twice(int x) { return 2 * x; }',
    ],
    make: [
      ['shop', 'the target: what is made'],
      ': ',
      ['main.o prices.o', 'what it is made from'],
      '\n',
      ['\tgcc main.o prices.o -o shop', 'how: a tab first, never spaces'],
      '\n\nmain.o: main.c ',
      ['prices.h', 'main.c includes it, so it counts'],
      '\n\tgcc -Wall -c main.c\n\n',
      ['clean:', 'a target made from nothing'],
      '\n\trm -f shop *.o',
    ],
  },
  bridge: {},
  projects: {
    cup: {
      files: [
        { name: 'main.c', code: prog`
#include "cup.h"
#include "shop.h"

int main(void) {
    struct Shop s = {{200}};
    return s.cup.ml == 0;
}
` },
        { name: 'cup.h', code: 'struct Cup { int ml; };\n' },
        { name: 'shop.h', code: '#include "cup.h"\n\nstruct Shop { struct Cup cup; };\n' },
      ],
      run: [{ cmd: 'gcc main.c -o app', fails: true, out: "…\ncup.h:1:8: error: redefinition of ‘struct Cup’\n…\ncup.h:1:8: note: originally defined here\n…\n" }],
    },
    two: {
      files: [
        { name: 'main.c', code: prog`
#include <stdio.h>
#include "count.h"

void add(void);

int main(void) {
    add();
    printf("%d\n", count);
    return 0;
}
` },
        { name: 'count.h', code: prog`
#ifndef COUNT_H
#define COUNT_H
int count = 0;
#endif
` },
        { name: 'count.c', code: '#include "count.h"\n\nvoid add(void) { count++; }\n' },
      ],
      run: [
        { cmd: 'gcc -c main.c', out: '' },
        { cmd: 'gcc -c count.c', out: '' },
        { cmd: 'gcc main.o count.o -o app', fails: true, out: "…multiple definition of `count'…\n…\n" },
      ],
    },
    steps: {
      files: [
        { name: 'main.c', code: prog`
#include <stdio.h>
#include "prices.h"

int main(void) {
    printf("to pay: %d\n", total(40, 3));
    return 0;
}
` },
        { name: 'prices.h', code: prog`
#ifndef PRICES_H
#define PRICES_H

int total(int price, int n);

#endif
` },
        { name: 'prices.c', code: '#include "prices.h"\n\nint total(int price, int n) {\n    return price * n;\n}\n' },
        { name: 'Makefile', code: 'shop: main.o prices.o\n\tgcc main.o prices.o -o shop\nmain.o: main.c prices.h\n\tgcc -c main.c\nprices.o: prices.c prices.h\n\tgcc -c prices.c\n' },
      ],
      run: [
        { cmd: 'gcc -c main.c', out: '' },
        { cmd: 'gcc -c prices.c', out: '' },
        { cmd: 'gcc main.o prices.o -o shop', out: '' },
        { cmd: './shop', out: 'to pay: 120\n' },
      ],
    },
  },
  labs: {
    twice: {
      code: prog`
#include <stdio.h>

#define TWICE(x) x + x
#define BETTER(x) ((x) + (x))

int main(void) {
    printf("%d\n", 10 * TWICE(3));
    printf("%d\n", 10 * BETTER(3));
    return 0;
}
`,
      out: '33\n60\n',
    },
    once: {
      code: prog`
#include <stdio.h>

int main(void) {
#ifndef HELLO_H
#define HELLO_H
    printf("hello\n");
#endif

#ifndef HELLO_H
#define HELLO_H
    printf("hello\n");
#endif
    printf("end\n");
    return 0;
}
`,
      out: 'hello\nend\n',
    },
    below: {
      code: prog`
#include <stdio.h>

extern int count;

int main(void) {
    printf("%d\n", count);
    return 0;
}

int count = 7;
`,
      out: '7\n',
    },
    rule: {
      code: prog`
#include <stdio.h>

int main(void) {
    int main_o = 10, main_c = 9, prices_h = 11;
    if (main_c > main_o || prices_h > main_o) {
        printf("gcc -c main.c\n");
    } else {
        printf("main.o is up to date\n");
    }
    return 0;
}
`,
      out: 'gcc -c main.c\n',
    },
  },
  breaks: {
    max: {
      code: prog`
#include <stdio.h>

#define MAX 3;

int main(void) {
    int a[MAX];
    printf("%zu places\n", sizeof a / sizeof a[0]);
    return 0;
}
`,
      line: 3,
      kind: 'compile',
      shows: "error: expected ‘]’ before ‘;’ token",
      match: "expected ‘]’ before ‘;’",
      why: 'The ; is part of the text. The compiler reads int a[3;]; and stops there.',
      fix: prog`
#include <stdio.h>

#define MAX 3

int main(void) {
    int a[MAX];
    printf("%zu places\n", sizeof a / sizeof a[0]);
    return 0;
}
`,
      out: '3 places\n',
    },
    half: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%.1f\n", half(5));
    return 0;
}

double half(int x) {
    return x / 2.0;
}
`,
      line: 3,
      missing: true,
      kind: 'compile',
      shows: "warning: implicit declaration of function ‘half’\nerror: conflicting types for ‘half’; have ‘double(int)’",
      match: 'conflicting types for ‘half’',
      why: 'At the call, the compiler knows no half and takes it for an int. Declare it above main.',
      fix: prog`
#include <stdio.h>

double half(int x);
int main(void) {
    printf("%.1f\n", half(5));
    return 0;
}

double half(int x) {
    return x / 2.0;
}
`,
      out: '2.5\n',
    },
    count: {
      code: prog`
#include <stdio.h>

extern int count;

int main(void) {
    for (int i = 0; i < 3; i++) count++;
    printf("%d\n", count);
    return 0;
}
`,
      line: 3,
      kind: 'compile',
      shows: "undefined reference to `count'\ncollect2: error: ld returned 1 exit status",
      match: "undefined reference to `count'",
      why: 'extern only says that there is a count somewhere. No file makes it.',
      fix: prog`
#include <stdio.h>

int count = 0;

int main(void) {
    for (int i = 0; i < 3; i++) count++;
    printf("%d\n", count);
    return 0;
}
`,
      out: '3\n',
    },
    first: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

bool stale(int target, const int *source, int n) {
    for (int i = 0; i < n; i++) {
        if (source[i] > target) return true;
        return false;
    }
    return false;
}

int main(void) {
    int source[] = {5, 12};
    printf("%s\n", stale(10, source, 2) ? "build" : "up to date");
    return 0;
}
`,
      line: 7,
      kind: 'wrong',
      shows: 'up to date\n',
      why: 'It gives its answer after the first source. Only after the loop is it sure.',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

bool stale(int target, const int *source, int n) {
    for (int i = 0; i < n; i++) {
        if (source[i] > target) return true;
    }
    return false;
}

int main(void) {
    int source[] = {5, 12};
    printf("%s\n", stale(10, source, 2) ? "build" : "up to date");
    return 0;
}
`,
      out: 'build\n',
    },
  },
  arrange: {
    level: {
      before: '#include <stdio.h>\n',
      lines: ['#define LEVEL {{2|1}}', '#if LEVEL {{>|<}} 1\n#define WORD "loud"', '#else\n#define WORD "quiet"', '#endif'],
      after: '\nint main(void) {\n    printf("%s\\n", WORD);\n    return 0;\n}',
      out: 'loud\n',
    },
    guard: {
      before: '#include <stdio.h>\n',
      lines: ['{{#ifndef|#ifdef}} CUP_H', '#define CUP_H', 'struct Cup { int ml; };\n#endif', 'struct Cup {{mine|CUP_H}} = {200};'],
      after: '\n#ifndef CUP_H\n#define CUP_H\nstruct Cup { int ml; };\n#endif\n\nint main(void) {\n    printf("%d\\n", mine.ml);\n    return 0;\n}',
      out: '200\n',
      free: [[1, 2]],
    },
    chain: {
      before: '#include <stdio.h>\n\n// shop (0) needs main.o (1) and prices.o (2)\nconst char *name[] = {"shop", "main.o", "prices.o"};\nint needs[3][2] = {{1, 2}, {-1, -1}, {-1, -1}};\n\nvoid build(int target) {',
      lines: ['    for (int i = 0; i < 2; i++) {', '        int need = needs[target][i];', '        if (need {{>=|<}} 0) build(need);', '    }', '    printf("%s\\n", name[target]);'],
      after: '}\n\nint main(void) {\n    build(0);\n    return 0;\n}',
      out: 'main.o\nprices.o\nshop\n',
    },
  },
  makes: {
    max2: {
      starter: prog`
#include <stdio.h>

#define MAX2(a, b) ((a) + 0 * (b))    // change this

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    printf("%d\n", 10 * MAX2(a, b + 1));
    return 0;
}
`,
      idiom: '`static inline int max2(int a, int b)` is just as fast, and has none of these traps.',
    },
    average: {
      starter: prog`
#include <stdio.h>

double average(const int *a, int n);

int main(void) {
    int a[50], n = 0;
    while (n < 50 && scanf("%d", &a[n]) == 1) n++;
    if (n == 0) return 1;
    printf("%.1f\n", average(a, n));
    return 0;
}

double average(const int *a, int n) {
    // your code here
    return n < 0 ? a[0] : 0.0;
}
`,
      idiom: 'If the two first lines differ, the compiler says so: conflicting types.',
    },
    ticket: {
      starter: prog`
#include <stdio.h>

int ticket(void) {
    // your code here
    return 0;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n; i++) printf("%d%s", ticket(), i < n - 1 ? " " : "\n");
    return 0;
}
`,
      idiom: 'Inside the function, `static int last = 0;` hides it even from the rest of the file.',
    },
    stale: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

bool stale(int target, const int *source, int n) {
    // your code here
    return n > 0 && source[0] == target;
}

int main(void) {
    int target, source[50], n = 0;
    if (scanf("%d", &target) != 1) return 1;
    while (n < 50 && scanf("%d", &source[n]) == 1) n++;
    printf("%s\n", stale(target, source, n) ? "build" : "up to date");
    return 0;
}
`,
      idiom: 'make asks the file system for these times with `stat`. The question stays the same.',
    },
  },
}
export default pack
