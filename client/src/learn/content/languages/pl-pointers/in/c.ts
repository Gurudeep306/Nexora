import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Pointers in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-ptr-deref': prog`
int x = {=x}, y = {=y};    // @start
int *p = &x;               // @take
printf("%d\n", *p);        // @read
*p = 20;                   // @write
p = &y;                    // @move
*p = *p + 1;               // @add
// x is 20 now             @after
`,
    'pl-ptr-arith': prog`
int *p = a;
int *end = a + n;          // @start
int sum = 0;
while (p != end) {
    sum += *p;             // @add
    p++;                   // @step
}
printf("%d\n", sum);       // @after
`,
    'pl-ptr-null': prog`
int *find(int *a, int n,
          int want) {
    for (int *p = a;
         p != a + n; p++)
        if (*p == want)    // @look
            return p;      // @found
    return NULL;           // @none
}
int *hit = find(a, n, {=want}); // @start
if (hit != NULL)           // @check
    printf("%d\n", *hit);
else
    printf("not there\n");
// nothing was followed blindly @after
`,
    'pl-ptr-arrow': prog`
struct Person {
    const char *name;
    struct Person *boss;
};
struct Person *p = &{=who}; // @start
while (p->boss != NULL)    // @look,stop
    p = p->boss;           // @up
printf("%s\n", p->name);   // @after
`,
    'pl-ptr-twice': prog`
void one(int *q) {         // @call1
    q = NULL;              // @set1
}
void two(int **q) {        // @call2
    *q = NULL;             // @set2
}
int x = {=x}, *p = &x;     // @start
one(p);                    // @back1
two(&p);                   // @after
`,
  },
  syntax: {
    address: [
      'int x = 5;\n',
      ['int *p', 'p can hold the address of an int'],
      ' = ',
      ['&x', 'the address of x'],
      ';\nprintf("%d\\n", ',
      ['*p', 'follow it, and read'],
      ');\n',
      ['*p = 20;', 'follow it, and write: x is 20'],
      '\n',
      ['p = &y;', 'no star: now p itself changes'],
    ],
    arithmetic: [
      'int a[5] = {10, 20, 30, 40, 50};\nint *p = ',
      ['a', 'the address of a[0]'],
      ';\nint *end = ',
      ['a + 5', 'one past the last: never read it'],
      ';\n',
      ['p++;', 'on to the next int'],
      '\nprintf("%d\\n", ',
      ['*(a + 2)', 'the same as a[2]'],
      ');\nprintf("%td\\n", ',
      ['end - p', 'how many items lie between'],
      ');',
    ],
    null: [
      'int *hit = find(a, n, 30);\nif (',
      ['hit != NULL', 'does it lead anywhere?'],
      ') {\n    ',
      ['*hit = 33;', 'safe here'],
      '\n}\n\nint *p = ',
      ['NULL', 'leads nowhere, on purpose'],
      ';\nif (',
      ['p', 'short for p != NULL'],
      ') printf("%d\\n", *p);',
    ],
    structs: [
      'struct Point { int x, y; };\nstruct Point a = {1, 2};\nstruct Point *p = &a;\n\n',
      ['p->x', 'the x of the struct p leads to'],
      ' = 10;\n',
      ['(*p).x', 'the same, the long way'],
      ' = 10;\n',
      ['a.x', 'a dot, when you have the struct itself'],
      ' = 10;',
    ],
    const: [
      ['const int *look', 'the int is protected, look may move'],
      ' = &x;\n',
      ['int *const fixed', 'fixed may not move, the int may change'],
      ' = &x;\n\nvoid clear(',
      ['int **pp', 'the address of a pointer'],
      ') { ',
      ['*pp = NULL;', 'changes the pointer of the caller'],
      ' }\nclear(',
      ['&p', 'hand over where p lives'],
      ');',
    ],
  },
  bridge: {},
  labs: {
    two: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    int *p = &a, *q = &b;
    *p = *q;
    *q = 5;
    printf("%d %d\n", a, b);
    return 0;
}
`,
      out: '2 5\n',
    },
    between: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[] = {10, 20, 30, 40, 50};
    int *p = a + 1, *q = &a[4];
    printf("%td\n", q - p);
    printf("%d\n", *(p + 2));
    return 0;
}
`,
      out: '3\n40\n',
    },
    dot: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *name = "photo.jpg";
    const char *dot = strchr(name, '.');
    const char *x = strchr(name, 'x');
    if (dot != NULL) printf("%s at %td\n", dot, dot - name);
    if (x == NULL) printf("no x: NULL\n");
    return 0;
}
`,
      out: '.jpg at 5\nno x: NULL\n',
    },
    both: {
      code: prog`
#include <stdio.h>

struct Point { int x, y; };

int main(void) {
    struct Point a = {1, 2};
    struct Point *p = &a;
    struct Point b = *p;
    p->x = 10;
    b.y = 20;
    printf("a: %d %d\n", a.x, a.y);
    printf("b: %d %d\n", b.x, b.y);
    return 0;
}
`,
      out: 'a: 10 2\nb: 1 20\n',
    },
    look: {
      code: prog`
#include <stdio.h>

int main(void) {
    int x = 1, y = 2;
    const int *look = &x;
    int *const fixed = &x;
    look = &y;       // *look = 5; is refused
    *fixed = 7;      // fixed = &y; is refused
    printf("%d %d\n", *look, x);
    return 0;
}
`,
      out: '2 7\n',
    },
  },
  breaks: {
    copy: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    int *p = &a, *q = &b;
    p = q;
    printf("a is %d\n", a);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'a is 1\n',
      why: 'p = q copies the address: now both point to b. To copy the number, follow both.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a = 1, b = 2;
    int *p = &a, *q = &b;
    *p = *q;
    printf("a is %d\n", a);
    return 0;
}
`,
      out: 'a is 2\n',
    },
    'first-three': {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[] = {10, 20, 30, 99};
    int n = 3, sum = 0;
    for (int *p = a; p <= a + n; p++) {
        sum += *p;
    }
    printf("%d\n", sum);
    return 0;
}
`,
      line: 6,
      kind: 'wrong',
      shows: '159\n',
      why: 'a + n is one past the last one you want. Stop when p gets there.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a[] = {10, 20, 30, 99};
    int n = 3, sum = 0;
    for (int *p = a; p != a + n; p++) {
        sum += *p;
    }
    printf("%d\n", sum);
    return 0;
}
`,
      out: '60\n',
    },
    seven: {
      code: prog`
#include <stdio.h>

int *seven(void) {
    int x = 7;
    return &x;
}

int main(void) {
    int *p = seven();
    printf("%d\n", *p);
    return 0;
}
`,
      line: [3, 5, 9, 10],
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'x is gone when seven ends. gcc saw it, warned, and hands back a null pointer here. In a longer program the address would look fine. Hand back the number itself.',
      fix: prog`
#include <stdio.h>

int seven(void) {
    int x = 7;
    return x;
}

int main(void) {
    int n = seven();
    printf("%d\n", n);
    return 0;
}
`,
      out: '7\n',
    },
    dot: {
      code: prog`
#include <stdio.h>

struct Point { int x, y; };

void move(struct Point *p) {
    p.x += 10;
}

int main(void) {
    struct Point a = {1, 2};
    move(&a);
    printf("%d\n", a.x);
    return 0;
}
`,
      line: 6,
      kind: 'compile',
      shows: "error: ‘p’ is a pointer; did you mean to use ‘->’?",
      match: "‘p’ is a pointer; did you mean to use ‘->’?",
      why: 'p is only an address. Follow it to the struct first: p->x.',
      fix: prog`
#include <stdio.h>

struct Point { int x, y; };

void move(struct Point *p) {
    p->x += 10;
}

int main(void) {
    struct Point a = {1, 2};
    move(&a);
    printf("%d\n", a.x);
    return 0;
}
`,
      out: '11\n',
    },
    skip: {
      code: prog`
#include <stdio.h>

void skip(const char *s) {
    while (*s == ' ') s++;
}

int main(void) {
    const char *s = "  chai";
    skip(s);
    printf("[%s]\n", s);
    return 0;
}
`,
      line: [3, 4, 9],
      kind: 'wrong',
      shows: '[  chai]\n',
      why: 'skip moved its own copy. To move the s of main, it needs the address of s.',
      fix: prog`
#include <stdio.h>

void skip(const char **s) {
    while (**s == ' ') (*s)++;
}

int main(void) {
    const char *s = "  chai";
    skip(&s);
    printf("[%s]\n", s);
    return 0;
}
`,
      out: '[chai]\n',
    },
  },
  arrange: {
    larger: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a = 3, b = 8;',
      lines: ['    int *p = &a;', '    if (b > a) p = {{&b|b}};', '    {{*p|p}} = 0;', '    printf("%d %d\\n", a, b);'],
      after: '    return 0;\n}',
      out: '3 0\n',
    },
    turn: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a[] = {1, 2, 3, 4};\n    int *l = a, *r = a + 3;',
      lines: ['    while ({{l < r|l != a}}) {', '        int t = *l;', '        *l = {{*r|r}};', '        *r = t;', '        l++;\n        r--;', '    }'],
      after: '    printf("%d %d %d %d\\n", a[0], a[1], a[2], a[3]);\n    return 0;\n}',
      out: '4 3 2 1\n',
    },
    every: {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {',
      lines: ['    const char *p = strchr("banana", \'a\');', '    while (p != {{NULL|\'a\'}}) {', '        printf("%s\\n", p);', '        p = strchr({{p + 1|p}}, \'a\');', '    }'],
      after: '    return 0;\n}',
      out: 'anana\nana\na\n',
    },
    chain: {
      before: '#include <stdio.h>\n\nstruct Person { int age; struct Person *knows; };\n\nint main(void) {\n    struct Person meena = {30, NULL}, ravi = {25, &meena}, asha = {20, &ravi};',
      lines: ['    struct Person *p = {{&asha|asha}};', '    p = p->knows->knows;', '    {{p->age|p.age}}++;', '    printf("%d\\n", p->age);'],
      after: '    return 0;\n}',
      out: '31\n',
    },
    swap: {
      before: '#include <stdio.h>\n\nvoid swap(const char **p, const char **q) {',
      lines: ['    const char *old = {{*p|p}};', '    *p = *q;', '    *q = old;', '}'],
      after: '\nint main(void) {\n    const char *a = "chai", *b = "tea";\n    swap(&a, &b);\n    printf("%s %s\\n", a, b);\n    return 0;\n}',
      out: 'tea chai\n',
    },
  },
  makes: {
    split: {
      starter: prog`
#include <stdio.h>

void split(int total, int *hours, int *minutes) {
    // your code here
    if (total < 0) *hours = *minutes = 0;
}

int main(void) {
    int total, h = 0, m = 0;
    if (scanf("%d", &total) != 1) return 1;
    split(total, &h, &m);
    printf("%d %d\n", h, m);
    return 0;
}
`,
      idiom: 'Two results can also go back together, as a small struct.',
    },
    largest: {
      starter: prog`
#include <stdio.h>

int *largest(int *a, int n) {
    // your code here
    return n > 0 ? a : NULL;
}

int main(void) {
    int a[100], n = 0;
    while (n < 100 && scanf("%d", &a[n]) == 1) n++;
    if (n == 0) return 1;
    int *p = largest(a, n);
    printf("%d at %td\n", *p, p - a);
    return 0;
}
`,
      idiom: 'With a pointer, the caller has both: the number as `*p`, and its place as `p - a`.',
    },
    negative: {
      starter: prog`
#include <stdio.h>

int *first_negative(int *a, int n) {
    // your code here
    return n < 0 ? a : NULL;
}

int main(void) {
    int a[100], n = 0;
    while (n < 100 && scanf("%d", &a[n]) == 1) n++;
    int *p = first_negative(a, n);
    if (p == NULL) printf("none\n");
    else printf("%d at %td\n", *p, p - a);
    return 0;
}
`,
      idiom: 'bsearch, strchr and fopen speak the same way: an address, or `NULL`.',
    },
    later: {
      starter: prog`
#include <stdio.h>

struct Time { int h, m; };

void add_minutes(struct Time *t, int add) {
    // your code here
    if (add < 0) t->h = t->m = 0;
}

int main(void) {
    struct Time t;
    int add;
    if (scanf("%d %d %d", &t.h, &t.m, &add) != 3) return 1;
    add_minutes(&t, add);
    printf("%02d:%02d\n", t.h, t.m);
    return 0;
}
`,
      idiom: 'For such a small struct, handing back a new one is just as good: `t = plus(t, 15);`',
    },
    take: {
      starter: prog`
#include <ctype.h>
#include <stdio.h>

int take(const char **s) {
    int n = 0;
    // your code here: isdigit((unsigned char)**s) helps
    return isdigit((unsigned char)**s) ? n : -1;
}

int main(void) {
    char text[100];
    if (scanf("%99s", text) != 1) return 1;
    const char *s = text;
    int sum = 0;
    for (int i = 0; i < 100 && *s != '\0'; i++) {
        sum += take(&s);
        if (*s == '+') s++;
    }
    printf("%d\n", sum);
    return 0;
}
`,
      idiom: '`strtol(*s, &end, 10)` does it in the library, and copes with signs and with overflow.',
    },
  },
}
export default pack
