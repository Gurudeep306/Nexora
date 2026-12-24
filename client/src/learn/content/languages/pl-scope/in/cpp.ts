import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-scope-blocks': prog`
int total = 0;                   // @start
for (int i = 1; i <= {=n}; i++) { // @loop
    int square = i * i;          // @square
    total += square;             // @add
}                                // @close
std::cout << total << "\n";      // @done`,
    'pl-scope-global': prog`
int till = 0;                    // @start
void sell(int price) {           // @call
    till += price;               // @add
}
sell({=a});                      // @sale1
sell({=b});                      // @sale2
std::cout << till << "\n";       // @done`,
    'pl-scope-shadow': prog`
int x = {=outer};                // @outer
{
    int x = {=inner};            // @inner
    std::cout << x << "\n";      // @use
}                                // @leave
std::cout << x << "\n";          // @after`,
    'pl-scope-life': prog`
void tick() {
    int fresh = 0;               // @call
    static int kept = 0;         // @start
    fresh++; kept++;             // @inc
    std::cout << fresh << " "
              << kept << "\n";
}                                // @ret
for (int c = 0; c < {=calls}; c++)
    tick();                      // @done`,
    'pl-scope-lookup': prog`
int x = 1, total = 7;            // @room2
int main() {
    int x = 2, w = 5;            // @room1
    {
        int y = 3;               // @room0
        std::cout << {=name};    // @start,found,error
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
      ['0', 'set once, before anyone uses it'],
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
        fixed: { code: 'constexpr int MAX = 9;', look: 'constexpr int' },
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
void tick() {
    int fresh = 0;
    static int kept = 0;
    fresh++;
    kept++;
}`,
      rows: {
        kept: { code: 'static int kept = 0;', look: 'static int', means: 'in the function' },
        who: { code: 'tick only', look: 'tick only' },
        freed: { code: '}', look: 'closing brace', means: 'owner', note: 'A vector or string frees its data when its room closes.' },
      },
    },
    lookup: {
      code: prog`
int n = 1;

int main() {
    std::cout << n << "\n";
    int n = 2;
}`,
      rows: {
        last: { code: 'the file', look: 'the file' },
        early: { code: 'n', look: 'n', means: 'outer', note: 'Still the outer n.' },
        nobody: { code: "'z' was not declared", look: 'was not declared', note: 'Refused by the compiler.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        int square = i * i;
        total += square;
    }
    for (int i = 10; i <= 11; i++) {   // another i
        total += i;
    }
    std::cout << total << "\n";
}
`,
      out: '35\n',
    },
    globals: {
      code: prog`
#include <iostream>

int till = 0;

void sell(int price) {
    till += price;
}

void refund(int price) {
    till -= price;
}

int main() {
    sell(30);
    sell(50);
    refund(30);
    std::cout << till << "\n";
}
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
#include <iostream>

int main() {
    int x = 1;
    {
        x = 5;                    // no type: the outer x
        std::cout << x << "\n";
    }
    {
        int x = 9;                // a type: a new x
        std::cout << x << "\n";
    }
    std::cout << x << "\n";
}
`,
      out: '5\n9\n5\n',
    },
    lifetime: {
      code: prog`
#include <iostream>

void tick() {
    int fresh = 0;
    static int kept = 0;
    fresh++;
    kept++;
    std::cout << fresh << " " << kept << "\n";
}

int main() {
    tick();
    tick();
    tick();
}
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
#include <iostream>

int x = 1;

int f() {
    return x;
}

void g() {
    int x = 2;
    std::cout << f() << " " << x << "\n";
}

int main() {
    g();
}
`,
      out: '1 2\n',
    },
  },
  breaks: {
    blocks: {
      code: prog`
#include <iostream>

int main() {
    for (int i = 1; i <= 3; i++) {
        int square = i * i;
        std::cout << square << "\n";
    }
    std::cout << "last: " << square << "\n";
}
`,
      kind: 'compile',
      line: [5, 8],
      shows: "error: 'square' was not declared in this scope",
      match: 'was not declared in this scope',
      why: 'square ended at the closing brace. The last line asks for a name that no longer exists.',
      fix: prog`
#include <iostream>

int main() {
    int square = 0;
    for (int i = 1; i <= 3; i++) {
        square = i * i;
        std::cout << square << "\n";
    }
    std::cout << "last: " << square << "\n";
}
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    globals: {
      code: prog`
#include <iostream>

int i;

void row() {
    for (i = 0; i < 3; i++) std::cout << "*";
    std::cout << "\n";
}

int main() {
    for (i = 0; i < 3; i++) row();
}
`,
      kind: 'wrong',
      line: [3, 6, 11],
      shows: '***\n',
      why: 'Both loops count with the same shared i, so row leaves it at 3 and main stops.',
      fix: prog`
#include <iostream>

void row() {
    for (int i = 0; i < 3; i++) std::cout << "*";
    std::cout << "\n";
}

int main() {
    for (int i = 0; i < 3; i++) row();
}
`,
      out: '***\n***\n***\n',
    },
    shadowing: {
      code: prog`
#include <iostream>

int main() {
    int best = 0, score = 9;
    if (score > best) {
        int best = score;
        std::cout << "new best " << best << "\n";
    }
    std::cout << "best " << best << "\n";
}
`,
      kind: 'wrong',
      line: 6,
      shows: 'new best 9\nbest 0\n',
      why: 'The word int makes a second best. It gets the 9 and is gone at the brace.',
      fix: prog`
#include <iostream>

int main() {
    int best = 0, score = 9;
    if (score > best) {
        best = score;
        std::cout << "new best " << best << "\n";
    }
    std::cout << "best " << best << "\n";
}
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
#include <iostream>

int next_ticket() {
    int last = 0;
    last++;
    return last;
}

int main() {
    std::cout << next_ticket() << "\n";
    std::cout << next_ticket() << "\n";
}
`,
      kind: 'wrong',
      line: 4,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
#include <iostream>

int next_ticket() {
    static int last = 0;
    last++;
    return last;
}

int main() {
    std::cout << next_ticket() << "\n";
    std::cout << next_ticket() << "\n";
}
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
#include <iostream>

int main() {
    std::cout << price << "\n";
    int price = 40;
}
`,
      kind: 'compile',
      line: 5,
      shows: "error: 'price' was not declared in this scope",
      match: 'was not declared in this scope',
      why: 'A name begins at the line that makes it. One line higher it is unknown.',
      fix: prog`
#include <iostream>

int main() {
    int price = 40;
    std::cout << price << "\n";
}
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      before: prog`
#include <iostream>

int main() {`,
      lines: [
        '    int total = 0;',
        '    for (int i = 1; i <= 2; i++) {',
        '        int row = 0;',
        '        for (int j = 1; j <= 3; j++) {',
        '            row += {{i * j|total|i}};',
        '        }',
        '        total += {{row|j|i}};',
        '    }',
        '    std::cout << total << "\\n";',
      ],
      after: prog`
}
`,
      out: '18\n',
    },
    tickets: {
      before: prog`
#include <iostream>
`,
      lines: [
        'int next_ticket() {',
        '    static int last = {{0|1}};',
        '    {{last++|last = 1}};',
        '    return last;',
        '}',
      ],
      free: [[0, 1]],
      after: prog`
int main() {
    for (int i = 0; i < 3; i++) std::cout << next_ticket() << "\n";
}
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
#include <iostream>

int total = 0;

void add(int n) {
    // make the shared total grow by n
    total = n;
}

int main() {
    int n;
    while (std::cin >> n) add(n);
    std::cout << total << "\n";
}
`,
      idiom: 'A class with a private total is the usual C++ answer.',
    },
    best: {
      starter: prog`
#include <iostream>

int main() {
    int best = 0;
    int n;
    while (std::cin >> n) {
        int best = 0;
        if (n > best) best = n;
    }
    std::cout << best << "\n";
}
`,
      idiom: '`std::max(best, n)` saves the `if`: `best = std::max(best, n);`.',
    },
    highest: {
      starter: prog`
#include <iostream>

int highest(int n) {
    // hand back the largest n of all calls so far
    return n;
}

int main() {
    int n;
    while (std::cin >> n) std::cout << highest(n) << "\n";
}
`,
      idiom: 'An object with its own `top` is safer, and you can have two of them.',
    },
    marks: {
      starter: prog`
#include <iostream>

int main() {
    int pupils;
    std::cin >> pupils;
    int sum = 0;
    for (int p = 0; p < pupils; p++) {
        for (int k = 0; k < 3; k++) {
            int mark;
            std::cin >> mark;
            sum += mark;
        }
        std::cout << sum << "\n";
    }
}
`,
      idiom: '`std::array` and `std::accumulate` would do it, but the block-local `int sum` is just as common.',
    },
    limit: {
      starter: prog`
#include <iostream>

int limit = 50;

int above(int speed, int allowed) {
    return speed > allowed ? speed - allowed : 0;
}

int main() {
    int speed, school;
    std::cin >> speed >> school;
    if (school == 1) {
        // in this room the limit is 30
        std::cout << above(speed, limit) << "\n";
    } else {
        std::cout << above(speed, limit) << "\n";
    }
    std::cout << limit << "\n";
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
std::cout << x << "\n";` },
    'sc-sh-rust': { options: ['`best = 9;`', '`int best = 9;`', '`static int best = 9;`'], answer: 0, miss: ['', 'int makes a new best, which hides the outer one.', 'That makes a new best too. This one only lives longer.'], explain: 'No type in front, so it is the variable that already exists.' },
    'sc-life-dangle': {
      code: prog`
int *make() {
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

int f() { return x; }
int g() {
    int x = 2;
    x++;
    return f();
}

int main() {
    std::cout << g() << "\n";
}` },
    'sc-life-gc': { answer: 2, explain: 'A vector frees its memory when its room ends. The compiler puts that in for you.' },
  },
}
export default pack
