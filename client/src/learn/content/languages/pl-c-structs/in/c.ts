import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Structs in memory. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-str-layout': prog`
struct Box {               // @start
    {=a} a;                // @f0
    {=b} b;                // @f1
    {=c} c;                // @f2
};
sizeof(struct Box);        // @end
// large fields first      @after
`,
    'pl-c-str-walk': prog`
struct Mark {
    char grade;
    int marks;
};
struct Mark xs[n], *p;     // @start
int sum = 0;
for (p = xs; p < xs + n; p++)
    sum += p->marks;       // @visit
printf("%d\n", sum);       // @after
`,
    'pl-c-str-copy': prog`
struct Person {
    int age;
    char *name;
};
// a: {=age}, {=name}      @start
struct Person b = a;       // @copy
b.age++;                   // @age
b.name[0] = 'X';           // @name
// strdup: new block, same text
b.name = strdup(a.name);   // @dup
// two names now           @after
`,
    'pl-c-str-pass': prog`
void moved(Point q)        // @value
    { q.x += 10; }         // @value2
void move(Point *q)        // @addr
    { q->x += 10; }        // @addr2

Point p = { {=x}, {=y} };  // @start
moved(p);                  // @back
move(&p);
printf("%d %d\n", p.x,
       p.y);               // @after
`,
    'pl-c-str-bits': prog`
struct Date {              // @start
    unsigned day   : 5;
    unsigned month : 4;
    unsigned year  : 7;
} d;
d.day = {=d};              // @day
d.month = {=m};            // @month
d.year = {=y};             // @year
// 16 bits in all          @after
`,
  },
  syntax: {
    layout: [
      'struct Tag {\n    int price;\n    char size, color;\n};\n\n',
      ['sizeof(struct Tag)', 'all bytes, gaps as well: 8'],
      '\n',
      ['_Alignof(int)', 'the multiple an int must start at: 4'],
      '\n\n',
      ['typedef struct Tag Tag;', 'from now on just Tag'],
    ],
    array: [
      'Student s[] = {\n    ',
      ['{"asha", 91}', 'one struct, fields in order'],
      ',\n    ',
      ['{.name = "ravi", .marks = 78}', 'or with their names'],
      '\n};\nint n = ',
      ['sizeof s / sizeof s[0]', 'how many structs'],
      ';\nfor (const Student *p = s; ',
      ['p < s + n', 'up to the end'],
      '; ',
      ['p++', 'to the next struct'],
      ')\n    printf("%d\\n", ',
      ['p->marks', 'a field, through the address'],
      ');',
    ],
    copy: [
      'Point a = ',
      ['{.y = 5}', 'x is not named, so it is 0'],
      ';\nPoint b = ',
      ['a', 'every field is copied'],
      ';\na = ',
      ['(Point){3, 4}', 'a new struct, made on the spot'],
      ';\n\nBox c = d;\nc.items = ',
      ['malloc(d.n * sizeof *c.items)', 'a list of its own'],
      ';\n',
      ['memcpy', 'copies that many bytes'],
      '(c.items, d.items, d.n * sizeof *c.items);',
    ],
    pass: [
      'double area(',
      ['Box b', 'a copy: fine for small ones'],
      ');\nvoid show(',
      ['const Box *b', 'an address, only to look'],
      ');\nvoid grow(',
      ['Box *b', 'an address, to change it'],
      ') {\n    ',
      ['b->w', 'short for (*b).w'],
      ' *= 2;\n}\ngrow(',
      ['&box', 'hand over the address'],
      ');',
    ],
    bits: [
      'struct Date {\n    unsigned day ',
      [': 5', 'five bits, 0 to 31'],
      ';\n    unsigned month : 4;\n    unsigned year : 7;\n};\nstruct Date d = {15, 8, 27};\n',
      ['d.month', 'used like any other field'],
      ' = 9;\n\nunsigned all = d.day ',
      ['| 9u << 5', 'the same by hand: move up, then join'],
      ';\nunsigned m = ',
      ['all >> 5 & 15', 'move down, keep four bits'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    orders: {
      code: prog`
#include <stdio.h>

struct A { char x; int n; char y; };
struct B { int n; char x; char y; };

int main(void) {
    printf("%zu\n", sizeof(struct A));
    printf("%zu\n", sizeof(struct B));
    return 0;
}
`,
      out: '12\n8\n',
    },
    offsets: {
      code: prog`
#include <stddef.h>
#include <stdio.h>

struct Mark { char grade; int marks; };

int main(void) {
    printf("%zu %zu\n", offsetof(struct Mark, grade), offsetof(struct Mark, marks));
    return 0;
}
`,
      out: '0 4\n',
    },
    'array-inside': {
      code: prog`
#include <stdio.h>

typedef struct { char name[20]; int age; } Person;

int main(void) {
    Person a = {"asha", 20};
    Person b = a;
    b.name[0] = 'R';
    printf("%s %s\n", a.name, b.name);
    return 0;
}
`,
      out: 'asha Rsha\n',
    },
    cost: {
      code: prog`
#include <stdio.h>

typedef struct { char pixels[1000]; } Photo;

int main(void) {
    Photo p = {{0}};
    Photo *a = &p;
    printf("%zu %zu\n", sizeof p, sizeof a);
    return 0;
}
`,
      out: '1000 8\n',
    },
    packed: {
      code: prog`
#include <stdio.h>

struct Date {
    unsigned day : 5;
    unsigned month : 4;
    unsigned year : 7;
};

int main(void) {
    struct Date d = {15, 8, 27};
    printf("%zu\n", sizeof d);
    printf("%u/%u/%u\n", d.day, d.month, d.year);
    return 0;
}
`,
      out: '4\n15/8/27\n',
    },
  },
  breaks: {
    same: {
      code: prog`
#include <stdio.h>
#include <string.h>

typedef struct { char row; int seat; } Ticket;

int main(void) {
    Ticket a, b;
    memset(&a, 0, sizeof a);
    memset(&b, 255, sizeof b);    // old data
    a.row = b.row = 'B';
    a.seat = b.seat = 7;

    if (memcmp(&a, &b, sizeof a) == 0) printf("same\n");
    else printf("not the same\n");
    return 0;
}
`,
      line: 13,
      kind: 'wrong',
      shows: 'not the same\n',
      why: 'memcmp compares the three empty bytes too, and they hold old data. Compare the fields.',
      fix: prog`
#include <stdio.h>
#include <string.h>

typedef struct { char row; int seat; } Ticket;

int main(void) {
    Ticket a, b;
    memset(&a, 0, sizeof a);
    memset(&b, 255, sizeof b);    // old data
    a.row = b.row = 'B';
    a.seat = b.seat = 7;

    if (a.row == b.row && a.seat == b.seat) printf("same\n");
    else printf("not the same\n");
    return 0;
}
`,
      out: 'same\n',
    },
    jump: {
      code: prog`
#include <stdio.h>

typedef struct { const char *name; int marks; } Student;

int main(void) {
    Student s[3] = {{"asha", 91}, {"ravi", 78}, {"meena", 95}};
    for (Student *p = s; p < s + 3; p += sizeof *p) {
        printf("%s\n", p->name);
    }
    return 0;
}
`,
      line: 7,
      kind: 'wrong',
      shows: 'asha\n',
      why: 'A pointer already moves by whole structs. This one jumped 16 structs ahead. Use p++.',
      fix: prog`
#include <stdio.h>

typedef struct { const char *name; int marks; } Student;

int main(void) {
    Student s[3] = {{"asha", 91}, {"ravi", 78}, {"meena", 95}};
    for (Student *p = s; p < s + 3; p++) {
        printf("%s\n", p->name);
    }
    return 0;
}
`,
      out: 'asha\nravi\nmeena\n',
    },
    twin: {
      code: prog`
#include <stdio.h>
#include <string.h>

typedef struct { char *item; } Bag;

int main(void) {
    char mine[20] = "book";
    Bag a = {mine};
    Bag b = a;
    strcpy(b.item, "pen");
    printf("%s\n%s\n", a.item, b.item);
    return 0;
}
`,
      line: [9, 10],
      kind: 'wrong',
      shows: 'pen\npen\n',
      why: 'b = a copied the address. Both bags lead to the same 20 letters. Give b letters of its own.',
      fix: prog`
#include <stdio.h>
#include <string.h>

typedef struct { char *item; } Bag;

int main(void) {
    char mine[20] = "book";
    Bag a = {mine};
    char yours[20];
    Bag b = {yours};
    strcpy(b.item, "pen");
    printf("%s\n%s\n", a.item, b.item);
    return 0;
}
`,
      out: 'book\npen\n',
    },
    birthday: {
      code: prog`
#include <stdio.h>

typedef struct { const char *name; int age; } Person;

void birthday(Person p) {
    p.age++;
}

int main(void) {
    Person asha = {"asha", 20};
    birthday(asha);
    printf("%d\n", asha.age);
    return 0;
}
`,
      line: [5, 6, 11],
      kind: 'wrong',
      shows: '20\n',
      why: 'The function got a copy, and the copy had the birthday. Hand over the address and use the arrow.',
      fix: prog`
#include <stdio.h>

typedef struct { const char *name; int age; } Person;

void birthday(Person *p) {
    p->age++;
}

int main(void) {
    Person asha = {"asha", 20};
    birthday(&asha);
    printf("%d\n", asha.age);
    return 0;
}
`,
      out: '21\n',
    },
    lift: {
      code: prog`
#include <stdio.h>

struct Lift {
    unsigned floor : 3;
    unsigned open : 1;
};

int main(void) {
    unsigned want = 9;
    struct Lift l = {.floor = want, .open = 1};
    printf("%u\n", l.floor);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '1\n',
      why: '3 bits hold 0 to 7. 9 is 1001 in binary, and only 001 was kept. It takes 4 bits.',
      fix: prog`
#include <stdio.h>

struct Lift {
    unsigned floor : 4;
    unsigned open : 1;
};

int main(void) {
    unsigned want = 9;
    struct Lift l = {.floor = want, .open = 1};
    printf("%u\n", l.floor);
    return 0;
}
`,
      out: '9\n',
    },
  },
  arrange: {
    points: {
      before: '#include <stdio.h>\n\ntypedef struct { int x, y; } Point;\n\nint main(void) {',
      lines: ['    Point a = { {{.y|.x}} = 5 };', '    Point b = {{a|&a}};', '    b.x = 7;', '    printf("%d %d\\n", a.x, a.y);', '    printf("%d %d\\n", b.x, b.y);'],
      after: '    return 0;\n}',
      out: '0 5\n7 5\n',
      free: [[2, 3]],
    },
    grow: {
      before: '#include <stdio.h>\n\ntypedef struct { int w, h; } Box;\n',
      lines: ['void grow(Box {{*b|b}}) {', '    b->w *= 2;', '    b->h *= 2;', '}', 'int main(void) {\n    Box box = {3, 4};', '    grow({{&box|box}});', '    printf("%d x %d\\n", box.w, box.h);'],
      after: '    return 0;\n}',
      out: '6 x 8\n',
      free: [[1, 2]],
    },
  },
  makes: {
    size: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int size, at = 0;
    while (scanf("%d", &size) == 1) {
        // your code here
    }
    printf("%d\n", at);
    return 0;
}
`,
      idiom: 'In a real program: `sizeof`, always. It knows the gaps of the machine you are on.',
    },
    best: {
      starter: prog`
#include <stdio.h>

typedef struct { char name[20]; int marks; } Student;

const Student *best(const Student *s, int n) {
    // your code here
    return n > 0 ? s : NULL;
}

int main(void) {
    Student s[50];
    int n = 0;
    while (n < 50 && scanf("%19s %d", s[n].name, &s[n].marks) == 2) n++;
    const Student *p = best(s, n);
    printf("%s %d\n", p->name, p->marks);
    return 0;
}
`,
      idiom: 'Handing back an address copies nothing. It stays good as long as the array does.',
    },
    clone: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int n; int *items; } Box;

Box clone(const Box *a) {
    Box b = *a;
    // give b a list of its own
    return b;
}

void show(const Box *b) {
    for (int i = 0; i < b->n; i++) printf("%s%d", i ? " " : "", b->items[i]);
    printf("\n");
}

int main(void) {
    int xs[100];
    Box a = {0, xs};
    while (a.n < 100 && scanf("%d", &xs[a.n]) == 1) a.n++;

    Box b = clone(&a);
    if (b.items == NULL) return 1;
    b.items[0] = 100;
    show(&a);
    show(&b);
    return 0;
}
`,
      idiom: 'Write `box_free` next to `box_clone`. Then everyone knows what to call at the end.',
    },
    robot: {
      starter: prog`
#include <stdio.h>

typedef struct { int x, y; } Robot;

void step(Robot *r, char c) {
    // your code here
    if (c == 'R') printf("%d\n", r->x);
}

int main(void) {
    Robot r = {0, 0};
    char c;
    while (scanf(" %c", &c) == 1) step(&r, c);
    printf("%d %d\n", r.x, r.y);
    return 0;
}
`,
      idiom: 'With many letters, `switch (c)` reads better than a row of ifs.',
    },
    pack: {
      starter: prog`
#include <stdio.h>

int main(void) {
    unsigned d, m, y;
    if (scanf("%u %u %u", &d, &m, &y) != 3) return 1;
    unsigned all = 0;
    // your code here
    printf("%u\n", all);
    return 0;
}
`,
      idiom: 'Back again: `all & 31`, `all >> 5 & 15`, `all >> 9`.',
    },
  },
}
export default pack
