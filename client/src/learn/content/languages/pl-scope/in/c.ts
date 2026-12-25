import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-scope-blocks': prog`
int total = 0;                   // @start
for (int i = 1; i <= {=n}; i++) { // @loop
    int square = i * i;          // @square
    total += square;             // @add
}                                // @close
printf("%d\n", total);           // @done`,
    'pl-scope-global': prog`
int till = 0;                    // @start
void sell(int price) {           // @call
    till += price;               // @add
}
sell({=a});                      // @sale1
sell({=b});                      // @sale2
printf("%d\n", till);            // @done`,
    'pl-scope-shadow': prog`
int x = {=outer};                // @outer
{
    int x = {=inner};            // @inner
    printf("%d\n", x);           // @use
}                                // @leave
printf("%d\n", x);               // @after`,
    'pl-scope-life': prog`
void tick(void) {
    int fresh = 0;               // @call
    static int kept = 0;         // @start
    fresh++; kept++;             // @inc
    printf("%d %d\n",
           fresh, kept);
}                                // @ret
for (int c = 0; c < {=calls}; c++)
    tick();                      // @done`,
    'pl-scope-lookup': prog`
int x = 1, total = 7;            // @room2
int main(void) {
    int x = 2, w = 5;            // @room1
    {
        int y = 3;               // @room0
        printf("%d", {=name});   // @start,found,error
    }
}`,
  },
  syntax: {
    blocks: [
      'for (',
      ['int i', 'made for the loop, gone after it'],
      ' = 1; i <= 3; i++) ',
      ['{', 'a new room opens'],
      '\n    ',
      ['int square', 'made again in every round'],
      ' = i * i;\n',
      ['}', 'the room closes: square is gone'],
    ],
    globals: [
      ['int till = 0;', 'outside every function: shared by all'],
      '\n\nvoid sell(',
      ['int price', 'local: one for each call'],
      ') {\n    ',
      ['till += price;', 'changes the shared one'],
      '\n}',
    ],
    shadowing: [
      'int best = 0;\n{\n    ',
      ['int best', 'with a type: a new variable'],
      ' = 9;\n}\n{\n    ',
      ['best', 'without a type: the one that exists'],
      ' = 9;\n}',
    ],
    lifetime: [
      ['static', 'keep it between calls'],
      ' int kept = ',
      ['0', 'set once, before main starts'],
      ';\nint fresh = ',
      ['0', 'set again at every call'],
      ';',
    ],
    lookup: [
      ['total', 'found in the file'],
      ' + ',
      ['w', 'found in the function'],
      ' + ',
      ['y', 'found in this block'],
    ],
  },
  bridge: {
    blocks: {
      code: prog`
int total = 0;
for (int i = 1; i <= 3; i++) {
    int square = i * i;
    total += square;
}`,
      rows: {
        end: { code: 'square', look: 'square', means: 'gone', note: 'Gone after the closing brace.' },
        counter: { code: 'i', look: 'i', means: 'gone', note: 'Gone, when it is made inside the for.' },
        bare: { code: '{ … }', look: '{}' },
      },
    },
    globals: {
      code: prog`
int till = 0;

void sell(int price) {
    till += price;
}`,
      rows: {
        make: { code: 'int till = 0;', look: 'int name' },
        change: { code: 'till += price;', look: 'name += value' },
        fixed: { code: 'const int MAX = 9;', look: 'const int' },
      },
    },
    shadowing: {
      code: prog`
int x = 10;
{
    int x = 20;
}`,
      rows: {
        inner: { code: 'int x = 20;', look: 'int x', means: 'hides', note: 'Allowed. It hides the outer x.' },
        same: { code: 'int x … int x', look: 'int x twice', means: 'refused', note: 'Refused: redeclaration.' },
        fresh: { code: 'int', look: 'the type' },
      },
    },
    lifetime: {
      code: prog`
void tick(void) {
    int fresh = 0;
    static int kept = 0;
    fresh++;
    kept++;
}`,
      rows: {
        kept: { code: 'static int kept = 0;', look: 'static int', means: 'in the function' },
        who: { code: 'tick only', look: 'tick only' },
        freed: { code: 'free(p);', look: 'free', note: 'You do, by hand.' },
      },
    },
    lookup: {
      code: prog`
int n = 1;

int main(void) {
    printf("%d\n", n);
    int n = 2;
}`,
      rows: {
        last: { code: 'the file', look: 'the file' },
        early: { code: 'n', look: 'n', means: 'outer', note: 'Still the outer n.' },
        nobody: { code: "'z' undeclared", look: 'undeclared', note: 'Refused by the compiler.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        int square = i * i;
        total += square;
    }
    for (int i = 10; i <= 11; i++) {   // another i
        total += i;
    }
    printf("%d\n", total);
    return 0;
}
`,
      out: '35\n',
    },
    globals: {
      code: prog`
#include <stdio.h>

int till = 0;

void sell(int price) {
    till += price;
}

void refund(int price) {
    till -= price;
}

int main(void) {
    sell(30);
    sell(50);
    refund(30);
    printf("%d\n", till);
    return 0;
}
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
#include <stdio.h>

int main(void) {
    int x = 1;
    {
        x = 5;                    // no type: the outer x
        printf("%d\n", x);
    }
    {
        int x = 9;                // a type: a new x
        printf("%d\n", x);
    }
    printf("%d\n", x);
    return 0;
}
`,
      out: '5\n9\n5\n',
    },
    lifetime: {
      code: prog`
#include <stdio.h>

void tick(void) {
    int fresh = 0;
    static int kept = 0;
    fresh++;
    kept++;
    printf("%d %d\n", fresh, kept);
}

int main(void) {
    tick();
    tick();
    tick();
    return 0;
}
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
#include <stdio.h>

int x = 1;

int f(void) {
    return x;
}

void g(void) {
    int x = 2;
    printf("%d %d\n", f(), x);
}

int main(void) {
    g();
    return 0;
}
`,
      out: '1 2\n',
    },
  },
  breaks: {
    blocks: {
      code: prog`
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 3; i++) {
        int square = i * i;
        printf("%d\n", square);
    }
    printf("last: %d\n", square);
    return 0;
}
`,
      kind: 'compile',
      line: [5, 8],
      shows: "error: 'square' undeclared (first use in this function)",
      match: 'undeclared (first use in this function)',
      why: 'square ended at the closing brace. The last line asks for a name that no longer exists.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int square = 0;
    for (int i = 1; i <= 3; i++) {
        square = i * i;
        printf("%d\n", square);
    }
    printf("last: %d\n", square);
    return 0;
}
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    globals: {
      code: prog`
#include <stdio.h>

int i;

void row(void) {
    for (i = 0; i < 3; i++) printf("*");
    printf("\n");
}

int main(void) {
    for (i = 0; i < 3; i++) row();
    return 0;
}
`,
      kind: 'wrong',
      line: [3, 6, 11],
      shows: '***\n',
      why: 'Both loops count with the same shared i, so row leaves it at 3 and main stops.',
      fix: prog`
#include <stdio.h>

void row(void) {
    for (int i = 0; i < 3; i++) printf("*");
    printf("\n");
}

int main(void) {
    for (int i = 0; i < 3; i++) row();
    return 0;
}
`,
      out: '***\n***\n***\n',
    },
    shadowing: {
      code: prog`
#include <stdio.h>

int main(void) {
    int best = 0, score = 9;
    if (score > best) {
        int best = score;
        printf("new best %d\n", best);
    }
    printf("best %d\n", best);
    return 0;
}
`,
      kind: 'wrong',
      line: 6,
      shows: 'new best 9\nbest 0\n',
      why: 'The word int makes a second best. It gets the 9 and is gone at the brace.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int best = 0, score = 9;
    if (score > best) {
        best = score;
        printf("new best %d\n", best);
    }
    printf("best %d\n", best);
    return 0;
}
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
#include <stdio.h>

int next_ticket(void) {
    int last = 0;
    last++;
    return last;
}

int main(void) {
    printf("%d\n", next_ticket());
    printf("%d\n", next_ticket());
    return 0;
}
`,
      kind: 'wrong',
      line: 4,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
#include <stdio.h>

int next_ticket(void) {
    static int last = 0;
    last++;
    return last;
}

int main(void) {
    printf("%d\n", next_ticket());
    printf("%d\n", next_ticket());
    return 0;
}
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", price);
    int price = 40;
    return 0;
}
`,
      kind: 'compile',
      line: [4, 5],
      shows: "error: 'price' undeclared (first use in this function)",
      match: 'undeclared (first use in this function)',
      why: 'A name begins at the line that makes it. One line higher it is unknown.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int price = 40;
    printf("%d\n", price);
    return 0;
}
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      before: prog`
#include <stdio.h>

int main(void) {`,
      lines: [
        '    int total = 0;',
        '    for (int i = 1; i <= 2; i++) {',
        '        int row = 0;',
        '        for (int j = 1; j <= 3; j++) {',
        '            row += {{i * j|total|i}};',
        '        }',
        '        total += {{row|j|i}};',
        '    }',
        '    printf("%d\\n", total);',
      ],
      after: prog`
    return 0;
}
`,
      out: '18\n',
    },
    tickets: {
      before: prog`
#include <stdio.h>
`,
      lines: [
        'int next_ticket(void) {',
        '    static int last = {{0|1}};',
        '    {{last++|last = 1}};',
        '    return last;',
        '}',
      ],
      free: [[0, 1]],
      after: prog`
int main(void) {
    for (int i = 0; i < 3; i++) printf("%d\n", next_ticket());
    return 0;
}
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
#include <stdio.h>

int total = 0;

void add(int n) {
    // make the shared total grow by n
    total = n;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) add(n);
    printf("%d\n", total);
    return 0;
}
`,
      idiom: 'Bigger programs would pass the total in and hand it back.',
    },
    best: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int best = 0;
    int n;
    while (scanf("%d", &n) == 1) {
        int best = 0;
        if (n > best) best = n;
    }
    printf("%d\n", best);
    return 0;
}
`,
      idiom: 'Build with `-Wshadow` and gcc points at the second `best`.',
    },
    highest: {
      starter: prog`
#include <stdio.h>

int highest(int n) {
    // hand back the largest n of all calls so far
    return n;
}

int main(void) {
    int n;
    while (scanf("%d", &n) == 1) printf("%d\n", highest(n));
    return 0;
}
`,
      idiom: '`static` in the function: nobody else can touch `top`.',
    },
    marks: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int pupils;
    if (scanf("%d", &pupils) != 1) return 1;
    int sum = 0;
    for (int p = 0; p < pupils; p++) {
        for (int k = 0; k < 3; k++) {
            int mark;
            if (scanf("%d", &mark) != 1) return 1;
            sum += mark;
        }
        printf("%d\n", sum);
    }
    return 0;
}
`,
      idiom: 'Declaring `sum` in the smallest block that needs it is good C since C99.',
    },
    limit: {
      starter: prog`
#include <stdio.h>

int limit = 50;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main(void) {
    int speed, school;
    if (scanf("%d %d", &speed, &school) != 2) return 1;
    if (school == 1) {
        // in this room the limit is 30
        printf("%d\n", above(speed, limit));
    } else {
        printf("%d\n", above(speed, limit));
    }
    printf("%d\n", limit);
    return 0;
}
`,
      idiom: 'It works, but `school_limit` would be clearer than a second `limit`.',
    },
  },
  questions: {
    'sc-sh-out': { code: prog`
int x = 1;
{
    int x = 2;
    x += 10;
}
printf("%d\n", x);` },
    'sc-sh-rust': { options: ['`best = 9;`', '`int best = 9;`', '`static int best = 9;`'], answer: 0, miss: ['', 'int makes a new best, which hides the outer one.', 'That makes a new best too. This one only lives longer.'], explain: 'No type in front, so it is the variable that already exists.' },
    'sc-life-dangle': {
      code: prog`
int *make(void) {
    int value = 42;
    return &value;
}`,
      prompt: 'What is wrong with this function?',
      options: ['Nothing', 'It hands back the address of a local that is gone after the return', 'value has no type', 'A pointer cannot be returned'],
      answer: 1, miss: ['Ask who owns value, and what happens to it at the end.', '', 'It has one: int.', 'It can. The question is what it points at.'],
      explain: 'The frame of make is gone, and value with it. Return 42 itself instead of its address.',
    },
    'sc-look-lexical': { code: prog`
int x = 1;

int f(void) { return x; }
int g(void) {
    int x = 2;
    x++;
    return f();
}

int main(void) {
    printf("%d\n", g());
}` },
    'sc-life-gc': { answer: 1, miss: ['Nothing in C looks for unused data.', '', 'Only the pointer goes with the room. The list it points to stays.'], explain: 'What was made with malloc stays until you call free.' },
  },
}
export default pack
