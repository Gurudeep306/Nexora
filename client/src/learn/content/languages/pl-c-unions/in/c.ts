import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Enums, typedef and unions. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-uni-enum': prog`
enum Level {               // @start
    {=s}                   // @name
};

enum Level now = 0;
// now is an int           @after
`,
    'pl-c-uni-read': prog`
{=s};                      // @name,star,right,type

typedef int *Three[3];
Three a, b;                // @after
`,
    'pl-c-uni-bytes': prog`
union {
    int n;
    unsigned char c[4];
} u;                       // @start
u.n = {=n};                // @n
// u.c shows its bytes     @c
u.c[0] = {=b};             // @write
printf("%d\n", u.n);       // @after
`,
    'pl-c-uni-tag': prog`
struct Value {
    enum { NUMBER, TEXT } kind;
    union { int n; char *s; };
};                         // @start
switch (v.kind) {          // @look
case NUMBER:
    printf("%d\n", v.n);   // @num
    break;
case TEXT:
    printf("%s\n", v.s);   // @text
    break;
}
// tag and value go together  @after
`,
  },
  syntax: {
    enum: [
      'enum Day { ',
      ['MON', '0'],
      ', ',
      ['TUE', '1'],
      ', ',
      ['SUN = 6', 'or the number you say'],
      ' };\n\n',
      ['enum Day d', 'the type is called enum Day'],
      ' = TUE;\nswitch (d) {\ncase ',
      ['SUN', 'a name where a number would say nothing'],
      ':\n    puts("closed");\n    ',
      ['break;', 'or it runs on into the next case'],
      '\ncase MON: case TUE:\n    puts("open");\n}',
    ],
    typedef: [
      'int *list[3];           ',
      ['// a variable', 'list is an array of 3 pointers'],
      '\n',
      ['typedef', 'now the name is a type'],
      ' int *List[3];\nList a, b;\n\ntypedef int ',
      ['(*Test)', 'Test: pointer to a function'],
      '(int);\nint count(int xs[], int n, ',
      ['Test t', 'much easier to read'],
      ');\n\ntypedef struct { int x, y; } ',
      ['Point', 'the name of the type'],
      ';',
    ],
    union: [
      ['union', 'all fields start at byte 0'],
      ' Number {\n    int n;\n    float f;\n    ',
      ['unsigned char c[4]', 'the same four bytes, one by one'],
      ';\n};\n\nunion Number u = ',
      ['{.f = 1.5f}', 'only one field can be set'],
      ';\n',
      ['u.n = 7;', 'this writes over f'],
      '\nsizeof u    ',
      ['// 4', 'as large as the largest field'],
    ],
    tagged: [
      'typedef struct {\n    ',
      ['enum { NUMBER, TEXT } kind', 'the tag: what is in it'],
      ';\n    ',
      ['union', 'no name, so you write v.n and v.s'],
      ' {\n        int n;\n        const char *s;\n    };\n} Value;\n\nValue v = {',
      ['NUMBER, .n = 7', 'set both together'],
      '};\nif (',
      ['v.kind == TEXT', 'look first'],
      ')\n    puts(v.s);',
    ],
  },
  bridge: {},
  labs: {
    count: {
      code: prog`
#include <stdio.h>

enum Day { MON, TUE, WED, COUNT };

int main(void) {
    int hours[COUNT] = {[MON] = 8, [WED] = 4};
    printf("%d\n", COUNT);
    for (int d = MON; d < COUNT; d++) printf("%d ", hours[d]);
    printf("\n");
    return 0;
}
`,
      out: '3\n8 0 4 \n',
    },
    row: {
      code: prog`
#include <stdio.h>

typedef int Row[3];

int main(void) {
    Row g[2] = {{1, 2, 3}, {4, 5, 6}};
    printf("%zu\n", sizeof g);
    printf("%d\n", g[1][0]);
    return 0;
}
`,
      out: '24\n4\n',
    },
    size: {
      code: prog`
#include <stdio.h>

struct S { int n; char c[8]; };
union U { int n; char c[8]; };

int main(void) {
    printf("%zu %zu\n", sizeof(struct S), sizeof(union U));
    return 0;
}
`,
      out: '12 8\n',
    },
    list: {
      code: prog`
#include <stdio.h>

typedef struct {
    enum { NUMBER, TEXT } kind;
    union { int n; const char *s; };
} Value;

void show(Value v) {
    if (v.kind == NUMBER) printf("%d ", v.n);
    else printf("%s ", v.s);
}

int main(void) {
    Value v[] = {{NUMBER, .n = 7}, {TEXT, .s = "tea"}};
    for (int i = 0; i < 2; i++) show(v[i]);
    printf("\n");
    return 0;
}
`,
      out: '7 tea \n',
    },
  },
  breaks: {
    menu: {
      code: prog`
#include <stdio.h>

enum Item { TEA, COFFEE, SAMOSA };

int main(void) {
    enum Item order = TEA;
    int price = 0;
    switch (order) {
        case TEA: price = 10;
        case COFFEE: price = 20; break;
        case SAMOSA: price = 15; break;
    }
    printf("%d rupees\n", price);
    return 0;
}
`,
      line: 9,
      kind: 'wrong',
      shows: '20 rupees\n',
      why: 'Without break, TEA runs on into COFFEE, and its price is written over the first.',
      fix: prog`
#include <stdio.h>

enum Item { TEA, COFFEE, SAMOSA };

int main(void) {
    enum Item order = TEA;
    int price = 0;
    switch (order) {
        case TEA: price = 10; break;
        case COFFEE: price = 20; break;
        case SAMOSA: price = 15; break;
    }
    printf("%d rupees\n", price);
    return 0;
}
`,
      out: '10 rupees\n',
    },
    pair: {
      code: prog`
#include <stdio.h>

#define TEXT char *

int main(void) {
    TEXT a, b;
    printf("%zu %zu\n", sizeof a, sizeof b);
    return 0;
}
`,
      line: 3,
      kind: 'wrong',
      shows: '8 1\n',
      why: 'define only replaces words: char *a, b; makes b a single char. typedef makes a real name for the type.',
      fix: prog`
#include <stdio.h>

typedef char *TEXT;

int main(void) {
    TEXT a, b;
    printf("%zu %zu\n", sizeof a, sizeof b);
    return 0;
}
`,
      out: '8 8\n',
    },
    both: {
      code: prog`
#include <stdio.h>

union Goods {
    int rupees;
    int kilos;
};

int main(void) {
    union Goods g;
    g.rupees = 50;
    g.kilos = 3;
    printf("%d rupees, %d kilos\n", g.rupees, g.kilos);
    return 0;
}
`,
      line: 3,
      kind: 'wrong',
      shows: '3 rupees, 3 kilos\n',
      why: 'A union has one place for both, so the 3 was written over the 50. To keep both, use a struct.',
      fix: prog`
#include <stdio.h>

struct Goods {
    int rupees;
    int kilos;
};

int main(void) {
    struct Goods g;
    g.rupees = 50;
    g.kilos = 3;
    printf("%d rupees, %d kilos\n", g.rupees, g.kilos);
    return 0;
}
`,
      out: '50 rupees, 3 kilos\n',
    },
    change: {
      code: prog`
#include <stdio.h>

typedef struct {
    enum { NUMBER, LETTER } kind;
    union { int n; char c; };
} Value;

int main(void) {
    Value v = {LETTER, .c = 'x'};
    v.n = 65;
    if (v.kind == NUMBER) printf("%d\n", v.n);
    else printf("%c\n", v.c);
    return 0;
}
`,
      line: 10,
      kind: 'wrong',
      shows: 'A\n',
      why: 'The value was changed, but the tag still says LETTER. So 65 was printed as a letter, and that is A.',
      fix: prog`
#include <stdio.h>

typedef struct {
    enum { NUMBER, LETTER } kind;
    union { int n; char c; };
} Value;

int main(void) {
    Value v = {LETTER, .c = 'x'};
    v = (Value){NUMBER, .n = 65};
    if (v.kind == NUMBER) printf("%d\n", v.n);
    else printf("%c\n", v.c);
    return 0;
}
`,
      out: '65\n',
    },
  },
  arrange: {
    money: {
      before: '#include <stdio.h>\n',
      lines: ['{{typedef struct|struct}} {', '    int rupees, paise;', '} Money;', 'int main(void) {\n    {{Money|struct}} m = {12, 50};', '    printf("%d.%d\\n", m.rupees, m.paise);'],
      after: '    return 0;\n}',
      out: '12.50\n',
    },
    show: {
      before: '#include <stdio.h>\n\ntypedef struct {\n    enum { NUMBER, TEXT } kind;\n    union { int n; const char *s; };\n} Value;\n',
      lines: ['void show(Value v) {', '    if ({{v.kind == NUMBER|v.n != 0}})', '        printf("%d\\n", v.n);', '    else', '        printf("%s\\n", {{v.s|v.kind}});', '}'],
      after: '\nint main(void) {\n    show((Value){NUMBER, .n = 42});\n    show((Value){TEXT, .s = "tea"});\n    return 0;\n}',
      out: '42\ntea\n',
    },
  },
  makes: {
    light: {
      starter: prog`
#include <stdio.h>

enum Light { RED, GREEN, AMBER };

enum Light next(enum Light l) {
    // your code here
    return l;
}

const char *name(enum Light l) {
    switch (l) {
        case RED: return "red";
        case GREEN: return "green";
        case AMBER: return "amber";
    }
    return "?";
}

int main(void) {
    int times;
    enum Light l = RED;
    if (scanf("%d", &times) != 1) return 1;
    for (int i = 0; i < times; i++) l = next(l);
    printf("%s\n", name(l));
    return 0;
}
`,
      idiom: 'With `LIGHTS` as the last name in the enum, `% LIGHTS` stays right when a colour is added.',
    },
    op: {
      starter: prog`
#include <stdio.h>

// give Op its real type
typedef int Op;

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }

Op choose(char c) {
    // your code here
    return c;
}

int main(void) {
    int a, b;
    char c;
    if (scanf("%d %c %d", &a, &c, &b) != 3) return 1;
    // then print choose(c)(a, b)
    printf("%d\n", choose(c) + add(a, b) + sub(a, b) + mul(a, b));
    return 0;
}
`,
      idiom: 'With many signs, use a table: `Op ops[256] = {[\'+\'] = add, [\'-\'] = sub};`',
    },
    split: {
      starter: prog`
#include <stdio.h>

int main(void) {
    unsigned n;
    if (scanf("%u", &n) != 1) return 1;
    // your union here
    return 0;
}
`,
      idiom: 'The same on every machine: `n & 255`, `n >> 8 & 255`, and so on.',
    },
    area: {
      starter: prog`
#include <stdio.h>

typedef struct {
    enum { SQUARE, RECT } kind;
    union {
        int side;
        struct { int w, h; } box;
    };
} Shape;

int area(Shape s) {
    // your code here
    return s.kind;
}

int main(void) {
    char word[10];
    int sum = 0;
    while (scanf("%9s", word) == 1) {
        Shape s = {.kind = word[0] == 's' ? SQUARE : RECT};
        if (s.kind == SQUARE) {
            if (scanf("%d", &s.side) != 1) return 1;
        } else {
            if (scanf("%d %d", &s.box.w, &s.box.h) != 2) return 1;
        }
        sum += area(s);
    }
    printf("%d\n", sum);
    return 0;
}
`,
      idiom: 'A `switch (s.kind)` lets the compiler warn you when a new shape is forgotten.',
    },
  },
}
export default pack
