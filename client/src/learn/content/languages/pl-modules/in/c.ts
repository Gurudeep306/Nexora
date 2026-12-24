import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in C: a .c file with its .h file. Outputs and messages are recorded from real runs. */
const HEADER = prog`
#ifndef PRICES_H
#define PRICES_H

int total(int price, int quantity);

#endif
`
const PRICES = prog`
#include "prices.h"

static int tax(int amount) {
    return amount * 5 / 100;
}

int total(int price, int quantity) {
    int amount = price * quantity;
    return amount + tax(amount);
}
`
const REPORT_H = prog`
#ifndef REPORT_H
#define REPORT_H

void show(int price, int quantity);

#endif
`

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-mod-split': {
      code: prog`
// main.c, all in one file     @start
int tax(int amount) {
  return amount * 5 / 100;
}
int total(int price, int n) {
  int amount = price * n;
  return amount + tax(amount);
}
void show(int amount) {
  printf("to pay: %d\n", amount);
}
int main(void) {
  int amount = total({=price}, 3);
  show(amount);
}
@@ total
// main.c
#include "prices.h"                 // @join
#include "report.h"
int main(void) {
  int amount = total({=price}, 3);  // @call
  show(amount);                     // @print
}

// prices.c
int total(int price, int n) {       // @total
  int amount = price * n;
  return amount + tax(amount);      // @add
}
static int tax(int amount) {        // @tax
  return amount * 5 / 100;          // @later
}

// report.c
void show(int amount) {             // @show
  printf("to pay: %d\n", amount);
}
`,
      words: { main: 'main.c', prices: 'prices.c', report: 'report.c', start: 'main' },
    },
    'pl-mod-door': {
      code: prog`
// prices.c                       @start
static int tax(int amount) {   // @inner
  return amount * 5 / 100;
}
int total(int amount) {
  return amount + tax(amount);
}

// main.c
int total(int amount);         // @open
printf("%d\n", total({=price})); // @back
int tax(int amount);           // @closed
@@ free
// prices.c
static int vat(int amount) {  // @free
  return amount * 5 / 100;
}
int total(int amount) {
  return amount + vat(amount);
}

// main.c
int total(int amount);
printf("%d\n", total({=price}));
`,
      words: { main: 'main.c', prices: 'prices.c', start: 'main', tax: 'tax', newTax: 'vat' },
    },
    'pl-mod-build': {
      code: prog`
// two files: main.c and prices.c     @start
gcc -c main.c                      // @one
gcc -c prices.c                    // @two
gcc main.o prices.o -o shop        // @join

// prices.c was changed               @change
gcc -c prices.c                    // @again
gcc main.o prices.o -o shop        // @done
`,
      words: { main: 'main.c', prices: 'prices.c', mainOut: 'main.o', pricesOut: 'prices.o', exe: 'shop', total: 'total', hole: 'It has a gap: where is total?', join: 'The linker joins them and fills the gap.' },
    },
    'pl-mod-circle': {
      code: prog`
// main.c
#include "cart.h"    // @start

// cart.c
#include "offers.h"  // @there
int price(void) { return 200; }
int pay(void) {
  return price() - offer();
}
@@ back
// offers.c
#include "cart.h"                // @back,stuck
int offer(void) {
  return price() / 10;
}

// cart.c
int price(void) { return 200; }  // @look
@@ move
// prices.c
int price(void) { return 200; }  // @move,done

// cart.c
#include "offers.h"
#include "prices.h"
int pay(void) {
  return price() - offer();
}

// offers.c
#include "prices.h"
int offer(void) {
  return price() / 10;
}
`,
      words: { main: 'main.c', cart: 'cart.c', offers: 'offers.c', prices: 'prices.c', takes: 'includes', cartHead: 'cart.h', offersHead: 'offers.h', stuck: 'It builds, but neither file can be used or tested without the other.' },
    },
  },
  syntax: {
    import: [
      ['#include', 'paste another file in here before compiling'],
      ' ',
      ['"prices.h"', 'the header: what prices.c offers; quotes mean your own'],
      '\n\n',
      ['total(40, 3)', 'known by its shape; the code is in prices.c'],
    ],
    public: [
      ['int total(int amount) {', 'no extra word: every file may use it'],
      '\n    return amount + tax(amount);\n}\n\n',
      ['static', 'only this file can see it'],
      ' int tax(int amount) {\n    return amount * 5 / 100;\n}',
    ],
    tie: [
      ['#ifndef PRICES_H', 'only if this name is not known yet …'],
      '\n',
      ['#define PRICES_H', '… make it known, so next time we skip'],
      '\n\n',
      ['int total(int price, int quantity);', 'a promise: name, inputs, result, no code'],
      '\n\n',
      ['#endif', 'the end of the part that is skipped'],
    ],
    folder: [
      '#include ',
      ['"shop/', 'go into the folder shop, from this file'],
      ['prices.h"', 'the header in that folder'],
      '\n\n',
      ['// gcc main.c shop/prices.c', 'the .c file still goes to the compiler'],
    ],
  },
  bridge: {
    import: {
      code: '#include "prices.h"\n#include <math.h>\n\nprintf("%d\\n", total(40, 3));',
      rows: {
        one: { code: '#include "prices.h"', look: '#include' },
        ready: { code: '#include <math.h>', look: '#include', note: 'With `gcc`, add `-lm` at the end for the maths functions.' },
        call: { code: 'total(40, 3)', look: 'total()' },
        unused: { code: 'nothing is said', look: 'quiet' },
      },
    },
    public: {
      code: 'int total(int amount) {\n    return amount + tax(amount);\n}\n\nstatic int tax(int amount) {\n    return amount * 5 / 100;\n}',
      rows: {
        open: { code: 'int total(…)', look: 'int' },
        closed: { code: 'static int tax(…)', look: 'static' },
        nothing: { code: 'open', look: 'open', note: 'Two files with a function of the same name then clash.' },
        breach: { code: 'refused', look: 'refused', note: 'By the linker, at the very end of the build.' },
      },
    },
    build: {
      code: 'gcc main.c prices.c -o shop\n./shop',
      rows: {
        run: { code: 'gcc main.c prices.c -o shop', look: 'cc', note: 'Then `./shop`. Larger projects use `make` or CMake.' },
        unit: { code: 'one .c file', look: 'file' },
        late: { code: 'when linking', look: 'link' },
      },
    },
    outside: {
      code: '// no list of its own\n#include <curl/curl.h>\n// gcc main.c -lcurl',
      rows: {
        list: { none: true, instead: 'C has no list of its own. CMake, vcpkg or Conan can keep one.' },
        get: { code: 'apt install libcurl4-openssl-dev', look: 'apt', note: 'On Ubuntu. Every system has its own way.' },
        shelf: { code: 'your system', look: 'system' },
        tests: { code: 'tests/', look: 'tests/' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
#include <math.h>      // a ready-made module
#include <stdio.h>

int main(void) {
    double far = hypot(3, 4);
    printf("distance %.1f\n", far);
    return 0;
}
`,
      out: 'distance 5.0\n',
    },
    ids: {
      code: prog`
#include <stdio.h>

// ---- the module: one counter, one function ----
static int last = 0;

int next_id(void) {
    last++;
    return last;
}

// ---- main ----
int main(void) {
    printf("order %d\n", next_id());
    printf("user %d\n", next_id());
    printf("order %d\n", next_id());
    return 0;
}
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
#include <stdio.h>

void set_up(void) {
    printf("ready\n");
}

int main(void) {
    printf("main starts\n");
    set_up();
    return 0;
}
`,
      out: 'main starts\nready\n',
      ask: { answer: 1, miss: ['set_up is only made there. Nobody has called it yet.', ''], why: 'Nothing you write runs before main in C. set_up is higher in the file, but it runs only when it is called.' },
    },
    users: {
      code: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *uses[4][2] = {
        {"main", "cart"},
        {"cart", "offers"},
        {"cart", "prices"},
        {"offers", "prices"},
    };
    const char *changed = "prices";
    for (int i = 0; i < 4; i++) {
        if (strcmp(uses[i][1], changed) == 0) {
            printf("%s\n", uses[i][0]);
        }
    }
    return 0;
}
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
#include <stdio.h>

int main(void) {
    bool open = 9 < 17;
    printf("%d\n", open);
    return 0;
}
`,
      line: [4, 1],
      kind: 'compile',
      shows: "main.c: In function 'main':\nmain.c:4:5: error: unknown type name 'bool'\n    4 |     bool open = 9 < 17;\n      |     ^~~~\n",
      match: 'unknown type name',
      why: 'bool is described in a header of its own, stdbool.h, and this file never includes it. (The newest C, C23, has bool built in.)',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    bool open = 9 < 17;
    printf("%d\n", open);
    return 0;
}
`,
      out: '1\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'main.c',
          code: prog`
#include <stdio.h>
#include "prices.h"

int main(void) {
    printf("to pay: %d\n", total(40, 3));
    return 0;
}
`,
        },
        { name: 'prices.h', code: HEADER },
        { name: 'prices.c', code: PRICES },
      ],
      run: [
        { cmd: 'gcc main.c prices.c -o shop', out: '' },
        { cmd: './shop', out: 'to pay: 126\n' },
      ],
    },
    closed: {
      files: [
        {
          name: 'main.c',
          code: prog`
#include <stdio.h>

int tax(int amount);    // promising it exists somewhere

int main(void) {
    printf("%d\n", tax(200));
    return 0;
}
`,
        },
        { name: 'prices.h', code: HEADER },
        { name: 'prices.c', code: PRICES },
      ],
      run: [{ cmd: 'gcc main.c prices.c -o shop', fails: true, out: "…\n…main.c:… undefined reference to `tax'\ncollect2: error: ld returned 1 exit status\n" }],
    },
    twice: {
      files: [
        {
          name: 'main.c',
          code: prog`
#include <stdio.h>
#include "prices.h"
#include "report.h"

int main(void) {
    printf("one: %d\n", total(40, 1));
    show(40, 3);
    return 0;
}
`,
        },
        { name: 'report.h', code: REPORT_H.replace('#define REPORT_H\n', '#define REPORT_H\n#include "prices.h"    // main.c now gets prices.h twice\n') },
        {
          name: 'report.c',
          code: prog`
#include <stdio.h>
#include "report.h"

void show(int price, int quantity) {
    printf("all: %d\n", total(price, quantity));
}
`,
        },
        { name: 'prices.h', code: HEADER },
        { name: 'prices.c', code: PRICES },
      ],
      run: [
        { cmd: 'gcc main.c report.c prices.c -o shop', out: '' },
        { cmd: './shop', out: 'one: 42\nall: 126\n' },
      ],
    },
    circle: {
      files: [
        { name: 'main.c', code: '#include <stdio.h>\n#include "cart.h"\n\nint main(void) {\n    printf("%d\\n", pay());\n    return 0;\n}\n' },
        { name: 'cart.h', code: 'int price(void);\nint pay(void);\n' },
        {
          name: 'cart.c',
          code: prog`
#include "cart.h"
#include "offers.h"

int price(void) { return 200; }

int pay(void) { return price() - offer(); }
`,
        },
        { name: 'offers.h', code: 'int offer(void);\n' },
        {
          name: 'offers.c',
          code: prog`
#include "cart.h"
#include "offers.h"

int offer(void) { return price() / 10; }
`,
        },
      ],
      run: [
        { cmd: 'gcc main.c cart.c offers.c -o shop', out: '' },
        { cmd: './shop', out: '180\n' },
        { cmd: 'gcc main.c cart.c -o shop', fails: true, out: "…\n…cart.c:… undefined reference to `offer'\ncollect2: error: ld returned 1 exit status\n" },
      ],
    },
    folders: {
      files: [
        { name: 'main.c', code: '#include "shop/report.h"\n\nint main(void) {\n    show(40, 3);\n    return 0;\n}\n' },
        { name: 'shop/prices.h', code: HEADER },
        { name: 'shop/prices.c', code: PRICES },
        { name: 'shop/report.h', code: REPORT_H },
        {
          name: 'shop/report.c',
          code: prog`
#include <stdio.h>
#include "prices.h"
#include "report.h"

void show(int price, int quantity) {
    printf("to pay: %d\n", total(price, quantity));
}
`,
        },
      ],
      run: [
        { cmd: 'gcc main.c shop/prices.c shop/report.c -o app', out: '' },
        { cmd: './app', out: 'to pay: 126\n' },
      ],
    },
  },
  arrange: {
    first: {
      before: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char *files[] = {"cart", "main", "prices"};\n    const char *used[] = {"cart", "prices", "prices"};',
      lines: ['    for (int f = 0; f < 3; f++) {', '        int found = {{0|1}};', '        for (int u = 0; u < 3; u++) {', '            if (strcmp(used[u], files[f]) == 0) found = 1;', '        }', '        if ({{!found|found}}) printf("%s\\n", files[f]);'],
      after: '    }\n    return 0;\n}',
      out: 'main\n',
    },
    rebuild: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int times[] = {5, 9, 8, 7};\n    int built[] = {6, 8, 4, 7};',
      lines: ['    int count = {{0|1}};', '    for (int i = 0; i < 4; i++) {', '        if (times[i] {{>|>=|<}} built[i]) {', '            count++;', '        }'],
      after: '    }\n    printf("%d\\n", count);\n    return 0;\n}',
      out: '2\n',
    },
  },
  makes: {
    bulk: { starter: '#include <stdio.h>\n\n// ---- prices ----\nint total(int price, int quantity) {\n    return 0 * price * quantity;    // your code here\n}\n\n// ---- main ----\nint main(void) {\n    int price, quantity;\n    scanf("%d %d", &price, &quantity);\n    printf("%d\\n", total(price, quantity));\n    return 0;\n}\n', idiom: 'Shared functions are declared in a header, prices.h, and marked `static` when they are private to the file.' },
    wallet: { starter: '#include <stdio.h>\n\n// ---- the module ----\nstatic int balance = 100;\n\nint take(int amount) {\n    return balance + 0 * amount;    // your code here\n}\n\n// ---- main ----\nint main(void) {\n    int amount;\n    while (scanf("%d", &amount) == 1) {\n        printf("%d\\n", take(amount));\n    }\n    return 0;\n}\n', idiom: '`static` in front of `balance` is C\'s lock: no other .c file can reach it.' },
    once: { starter: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char loaded[50][30];    // the names so far\n    int count = 0;          // how many there are\n    char name[30];\n    while (scanf("%29s", name) == 1) {\n        strcpy(loaded[count], name);\n        count++;\n        // your code here\n    }\n    return 0;\n}\n', idiom: 'C has no built-in set. For many names, programmers sort the list or write a small hash table.' },
    pairs: { starter: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char user[50][30], used[50][30];\n    int n = 0;\n    while (n < 50 && scanf("%29s %29s", user[n], used[n]) == 2) n++;\n\n    // your code here\n    return 0;\n}\n', idiom: '`<stdbool.h>` gives you `bool`, so `circle` can say true or false instead of 1 or 0.' },
  },
  questions: {
    'md-names-default': { explain: 'C is open unless you write `static`. Another file only has to declare the function first.' },
    'md-build-late': { explain: 'The compiler or, at the latest, the linker finds no `totl`. No program is made.' },
    'md-build-once': { prompt: 'main and report both use `total` from the prices module. How many copies of its code are in the finished program?', options: ['None', 'One', 'Two', 'Three'], miss: ['Then nobody could call it.', '', 'Two callers are not two copies: both jump to the same code.', 'There are two callers, and one copy for both.'], explain: 'prices.c is compiled once, into prices.o, and the linker puts it in once. Both callers jump to the same code.' },
    'md-build-link': { code: 'undefined reference to `total\'', miss: ['Then the compiler would have stopped earlier, with a line number.', '', 'Nothing ran yet, so nothing crashed.', 'Nothing ran yet, so nothing was given back.'], explain: 'The compiler knew what `total` looks like. The linker then looked for its code in the files it was given. prices.c was not one of them.' },
    'md-lay-list': { prompt: 'Your C project uses CMake. Which file says what it is built from?', options: ['CMakeLists.txt', 'main.c', 'README.md', '.gitignore'], miss: ['', 'That is where the program starts. It does not say how it is built.', 'It is written for people, and may be out of date.', 'It says which files Git should leave alone.'], explain: 'C itself has no such list. CMakeLists.txt names the files and the libraries the project is built from.' },
  },
}
export default pack
