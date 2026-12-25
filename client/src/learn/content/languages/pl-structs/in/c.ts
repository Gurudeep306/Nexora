import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-rec-snap': prog`
const char *name = "Asha";       // @loose

struct student {
    const char *name;
    int mark;
};
struct student s =
    {name, mark};                // @make
s.mark += 5;                     // @change
printf("%s %d\n", s.name, s.mark); // @done`,
    'pl-rec-copy': prog`
struct student s = {"Asha", 82}; // @start
struct student t = s;            // @copy
t.mark = mark;                   // @change
printf("%d %d\n", s.mark, t.mark); // @read`,
    'pl-rec-scan': prog`
struct student best = students[0]; // @start
for (int i = 1; i < n; i++) {
  struct student s = students[i];
  if (s.mark > best.mark)        // @look
    best = s;                    // @better
}
printf("%s\n", best.name);       // @done`,
    'pl-enum-light': prog`
enum light light = RED;          // @start
for (int i = 0; i < n; i++) {
    if (light == RED)
        light = GREEN;           // @green
    else if (light == GREEN)
        light = YELLOW;          // @yellow
    else
        light = RED;             // @red
}
printf("%s\n", names[light]);    // @done`,
  },
  syntax: {
    record: [
      ['struct student', 'the type’s name, both words'],
      ' {\n    const char *name;\n    ',
      ['int mark;', 'a field and its type'],
      '\n}',
      [';', 'needed here, and easy to forget'],
      '\nstruct student s = ',
      ['{"Asha", 82}', 'the values, fields in this order'],
      ';\n',
      ['s.mark', 'the mark inside s'],
      ' += 5;',
    ],
    copies: [
      'struct student ',
      ['t = s', 'copies every field into t'],
      ';\nt.mark = 95;\nstruct student ',
      ['*p', 'an arrow to a student'],
      ' = ',
      ['&s', 'where s lives: nothing is copied'],
      ';\n',
      ['p->mark', 'follow the arrow, then take the field'],
      ' = 60;',
    ],
    lists: [
      'struct student ',
      ['students[]', 'an array of records'],
      ' = {\n    ',
      ['{"Asha", 82}', 'one record, number 0'],
      ',\n    {"Ravi", 74},\n};\nfor (int i = 0; i < 2; i++)\n    puts(',
      ['students[i]', 'picks the record'],
      ['.name', 'then its field'],
      ');',
    ],
    enums: [
      ['enum light', 'the type’s name, both words'],
      ' { ',
      ['RED', 'a name for 0; the next is 1'],
      ', GREEN, YELLOW };\n\nenum light light = ',
      ['RED', 'used on its own, without the type'],
      ';',
    ],
  },
  bridge: {
    record: {
      code: prog`
struct student {
    const char *name;
    int mark;
};
struct student s = {"Asha", 82};
s.mark = 87;`,
      rows: {
        define: { code: 'struct student { … };', look: 'struct' },
        make: { code: '{"Asha", 82}', look: '{ values }', note: 'Or by name: `{.name = "Asha", .mark = 82}`.' },
        read: { code: 's.mark', look: 'dot', note: 'Through a pointer: `p->mark`.' },
        change: { code: 's.mark = 87', look: 'dot =' },
      },
    },
    copies: {
      code: prog`
struct student t = s;
struct student *p = &s;
printf("%d\n", t.mark == s.mark);`,
      rows: {
        assign: { code: 't = s', look: 't = s', means: 'copies' },
        copy: { code: 't = s', look: 'plain =' },
        equal: { code: 't.mark == s.mark', look: 'field by field', note: '`t == s` is refused for structs.' },
      },
    },
    lists: {
      code: prog`
struct student students[10] = {{"Asha", 82}};
int n = 1;
students[n++] = (struct student){"Ravi", 74};
for (int i = 0; i < n; i++)
    puts(students[i].name);`,
      rows: {
        type: { code: 'struct student students[10]', look: 'array' },
        add: { code: 'students[n++] = s', look: 'list[n++]', note: 'You keep the count and the room yourself.' },
        each: { code: 'for (int i = 0; i < n; i++)', look: 'count i', means: 'by position' },
      },
    },
    enums: {
      code: prog`
enum light { RED, GREEN, YELLOW };

enum light light = RED;`,
      rows: {
        define: { code: 'enum light { RED, … };', look: 'enum' },
        use: { code: 'RED', look: 'RED', note: 'No set name in front, so two enums can’t share a name.' },
        under: { code: 'a whole number: 0, 1, 2', look: 'number' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student asha = {"Asha", 82};
    struct student ravi = {"Ravi", 74};
    asha.mark += 5;
    printf("%s %d\n", asha.name, asha.mark);
    printf("%s %d\n", ravi.name, ravi.mark);
    return 0;
}
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student s = {"Asha", 82};
    struct student t = s;
    t.mark = 95;
    struct student *p = &t;     // an arrow to t
    p->mark += 1;
    printf("%d\n", s.mark);
    printf("%d\n", t.mark);
    return 0;
}
`,
      out: '82\n96\n',
      ask: { miss: ['', 'That is written into t, a student of its own.', 'Nobody wrote a 0.', 'Nothing is added to s.'], answer: 0, why: 't = s copied every field, so s keeps 82. The pointer p leads to t, which ends at 96.' },
    },
    lists: {
      code: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student students[] = {
        {"Asha", 82},
        {"Ravi", 74},
        {"Meena", 91},
    };
    for (int i = 0; i < 3; i++) {
        if (students[i].mark >= 80) printf("%s\n", students[i].name);
    }
    return 0;
}
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
#include <stdio.h>

enum light { RED, GREEN, YELLOW };
const char *names[] = {"red", "green", "yellow"};

enum light after(enum light light) {
    switch (light) {
    case RED:   return GREEN;
    case GREEN: return YELLOW;
    default:    return RED;
    }
}

int main(void) {
    enum light light = RED;
    for (int i = 0; i < 4; i++) light = after(light);
    printf("%s\n", names[light]);
    return 0;
}
`,
      out: 'green\n',
    },
  },
  breaks: {
    record: {
      code: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student s = {"Asha", 82};
    printf("%d\n", s.marks);
    return 0;
}
`,
      kind: 'compile',
      line: 10,
      shows: "error: 'struct student' has no member named 'marks'; did you mean 'mark'?",
      match: 'has no member named',
      why: 'The compiler knows every field, so it even offers the right one.',
      fix: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student s = {"Asha", 82};
    printf("%d\n", s.mark);
    return 0;
}
`,
      out: '82\n',
    },
    copies: {
      code: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

void raise_mark(struct student s) {
    s.mark += 5;
}

int main(void) {
    struct student asha = {"Asha", 82};
    raise_mark(asha);
    printf("%d\n", asha.mark);
    return 0;
}
`,
      kind: 'wrong',
      line: [8, 9],
      shows: '82\n',
      why: 'The function got a copy and raised that. Pass the address, and it reaches the real one.',
      fix: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

void raise_mark(struct student *s) {
    s->mark += 5;
}

int main(void) {
    struct student asha = {"Asha", 82};
    raise_mark(&asha);
    printf("%d\n", asha.mark);
    return 0;
}
`,
      out: '87\n',
    },
    lists: {
      code: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student students[] = {{"Asha", 82}, {"Ravi", 74}};
    for (int i = 0; i < 2; i++) {
        struct student s = students[i];
        s.mark += 5;
    }
    for (int i = 0; i < 2; i++) printf("%s %d\n", students[i].name, students[i].mark);
    return 0;
}
`,
      kind: 'wrong',
      line: [12, 11],
      shows: 'Asha 82\nRavi 74\n',
      why: 's is a copy of the record. The copy grows and is thrown away.',
      fix: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

int main(void) {
    struct student students[] = {{"Asha", 82}, {"Ravi", 74}};
    for (int i = 0; i < 2; i++) {
        students[i].mark += 5;
    }
    for (int i = 0; i < 2; i++) printf("%s %d\n", students[i].name, students[i].mark);
    return 0;
}
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
#include <stdio.h>

enum light { RED, GREEN, YELLOW };

int main(void) {
    enum light light = YELLOW;
    light = light + 1;
    if (light == RED) puts("stop");
    else if (light == GREEN) puts("go");
    else puts("slow down");
    return 0;
}
`,
      kind: 'wrong',
      line: 7,
      shows: 'slow down\n',
      why: 'YELLOW is 2, so light became 3: no colour at all. C stores it without a word.',
      fix: prog`
#include <stdio.h>

enum light { RED, GREEN, YELLOW };

int main(void) {
    enum light light = YELLOW;
    light = (light + 1) % 3;    // after 2 comes 0
    if (light == RED) puts("stop");
    else if (light == GREEN) puts("go");
    else puts("slow down");
    return 0;
}
`,
      out: 'stop\n',
    },
  },
  arrange: {
    good: {
      before: prog`
#include <stdio.h>

struct student {
    const char *name;
    int mark;
};

struct student s[] = {{"Asha", 82}, {"Ravi", 74}, {"Meena", 80}};

int main(void) {`,
      lines: [
        '    int n = sizeof s / sizeof s[0];',
        '    for (int i = 0; i < n; i++) {',
        '        if ({{s[i].mark >= 80|s[i].mark > 80|s.mark >= 80}}) {',
        '            printf("%s\\n", {{s[i].name|s.name|name}});',
      ],
      after: prog`
        }
    }
    return 0;
}
`,
      out: 'Asha\nMeena\n',
    },
    box: {
      before: prog`
#include <stdio.h>

int main(void) {`,
      lines: [
        '    struct box {',
        '        int width;',
        '        int height;',
        '    };',
        '    struct box b = { {{4, 3|3, 4}} };',
        '    b.{{width|height}} += 1;',
        '    printf("%d x %d\\n", {{b.width|width|box.width}}, b.height);',
      ],
      after: prog`
    return 0;
}
`,
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: 'A small struct goes in and out by value, like a number.',
      starter: prog`
#include <stdio.h>

struct rect {
    int width;
    int height;
};

struct rect bigger(struct rect a, struct rect b) {
    // hand back the one with the larger area
    (void)b;            // delete this line when you use b
    return a;
}

int main(void) {
    struct rect a, b;
    if (scanf("%d %d %d %d", &a.width, &a.height, &b.width, &b.height) != 4) return 1;
    struct rect r = bigger(a, b);
    printf("%d %d\n", r.width, r.height);
    return 0;
}
`,
    },
    raised: {
      idiom: 'The parameter is already a copy: change it and hand it back.',
      starter: prog`
#include <stdio.h>

struct student {
    char name[20];
    int mark;
};

struct student raised(struct student s) {
    // s is already a copy; give it its new mark
    return s;
}

int main(void) {
    struct student s;
    if (scanf("%19s %d", s.name, &s.mark) != 2) return 1;
    struct student t = raised(s);
    printf("%s %d\n", s.name, s.mark);
    printf("%s %d\n", t.name, t.mark);
    return 0;
}
`,
    },
    top: {
      idiom: 'In large programs keep a pointer or the position of the best, not a copy.',
      starter: prog`
#include <stdio.h>

struct student {
    char name[20];
    int mark;
};

struct student top(const struct student students[], int n) {
    // find the one with the highest mark
    return students[n - 1];
}

int main(void) {
    int n;
    struct student students[100];
    if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%19s %d", students[i].name, &students[i].mark) != 2) return 1;
    struct student best = top(students, n);
    printf("%s %d\n", best.name, best.mark);
    return 0;
}
`,
    },
    seconds: {
      idiom: 'A `switch` without default: `-Wall` warns about a forgotten case.',
      starter: prog`
#include <stdio.h>

enum light { RED, GREEN, YELLOW };

int seconds(enum light light) {
    // 30 for RED, 25 for GREEN, 5 for YELLOW
    (void)light;        // delete this line when you use light
    return 0;
}

int main(void) {
    int n, total = 0;
    if (scanf("%d", &n) != 1) return 1;
    enum light lights[] = {RED, GREEN, YELLOW};
    for (int i = 0; i < n; i++) total += seconds(lights[i % 3]);
    printf("%d\n", total);
    return 0;
}
`,
    },
  },
  questions: {
    'enm-cover': { options: ['It is always an error', 'With `-Wall`, gcc warns about a switch over the enum that forgot it and has no default', 'The new choice is turned into red', 'The program can’t have a fourth choice'], miss: ['It is allowed. The switch just does nothing for it.', '', 'No choice is ever changed for you.', 'You may add as many as you like.'], explain: 'A default would silence the warning, so leave it out when you mean to handle every choice.' },
    'rec-cp-who': { answer: 0, miss: ['', 'For that t would have to be a pointer.', 's keeps its record.', 't gets every field.'], explain: 'A struct is a value. All its fields are copied, and from then on the two go their own ways.' },
    'rec-out': { code: prog`
struct point { int x; int y; };

struct point p = {1, 3};
p.x += 7;
printf("%d\n", p.x + p.y);` },
    'rec-cp-out': { code: prog`
struct point p = {1, 3};
struct point q = p;
q.x = 9;
printf("%d\n", p.x);`, answer: 1, explain: 'q = p copied both fields. The 9 goes into q, and p.x is still 1.' },
    'rec-cp-fn': { miss: ['The function changed only what it was given.', '', 'Nothing forbids it.'], answer: 1, explain: 'The function received a copy of the whole struct. To change the original, pass `&s`.' },
    'enm-typo': { explain: 'To the program it is just another text. With an enum, `GREN` is an error before the program starts.' },
  },
}
export default pack
