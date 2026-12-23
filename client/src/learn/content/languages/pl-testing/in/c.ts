import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Testing in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-test-guard': prog`
// version 1                        @start
int cost(int weight) {
  if (weight <= 500) return 40;  // @v1,fix
  if (weight <= 2000) return 70;
  return 100;
}

// version 2: one line differs
  if (weight < 500) return 40;   // @change,run,miss

// the tests
check(cost(100), 40);
check(cost(middle), want);
check(cost(3000), 100);
`,
    'pl-test-edges': prog`
// limit is {=limit}                   @start
int up_to(int w) {                  // @start
  return w <= limit ? 40 : 70;
}
int below(int w) {
  return w < limit ? 40 : 70;       // @differ
}

for (int d = -2; d <= 2; d++) {
  int w = limit + d;
  check(below(w), up_to(w));        // @same
}
// keep: limit, and its neighbours     @done
`,
    'pl-test-ring': prog`
// tests (the text goes into out)     @start
check(plural(out, 3, "pen"),       // @red1
      "3 pens");                   // @red1
check(plural(out, 5, "pen"),       // @red2
      "5 pens");                   // @red2
check(plural(out, 1, "pen"),       // @red3
      "1 pen");                    // @red3

// round 1
strcpy(out, "3 pens");             // @green1,tidy1
// round 2
sprintf(out, "%d %ss", n, word);   // @green2
// round 3
if (n == 1)                        // @green3
  sprintf(out, "%d %s", n, word);  // @green3
else                               // @green3
  sprintf(out, "%d %ss", n, word);
// tidied
char *end = n == 1 ? "" : "s";     // @tidy3
sprintf(out, "%d %s%s",            // @done
        n, word, end);             // @done
`,
    'pl-test-fresh': prog`
struct cart cart;          // @shared,why

void test_1(void) {
  add(&cart, 40);          // @one
  add(&cart, 20);          // @one
  check(total(&cart), 60); // @one-check
}
void test_2(void) {
  add(&cart, 5);           // @two
  check(total(&cart), 5);  // @two-check
}
@@ own
void test_1(void) {
  struct cart cart = {0};  // @own,fresh
  add(&cart, 40);          // @one
  add(&cart, 20);          // @one
  check(total(&cart), 60); // @one-check
}
void test_2(void) {
  struct cart cart = {0};  // @own,fresh
  add(&cart, 5);           // @two
  check(total(&cart), 5);  // @two-check
}
`,
    'pl-test-tool': {
      code: prog`
int main(void) {            // @start,find

  // small
  assert(cost(100) == 40);   // @small

  // edge
  assert(cost(500) == 40);  // @edge,stop,report

  // large
  assert(cost(3000) == 100); // @large
}
`,
      words: {
        tool: './test_prices',
        tests: 'test_prices.c',
        code: 'prices.c',
        small: 'small',
        edge: 'edge',
        large: 'large',
        finds: 'C has no test tool of its own. The tests are a small program with its own main.',
        stops: 'yes',
        why: 'assert ends the whole program. What large would have said, nobody knows.',
        report: 'The report: the file, the line and the check. Tools such as Unity go on instead.',
      },
    },
  },
  syntax: {
    check: [
      '#include ',
      ['<assert.h>', 'brings in assert'],
      '\n\n',
      ['assert', 'ends the program if this is false'],
      '(',
      ['cost(500)', 'what the program gives'],
      ' == ',
      ['40', 'what it should give'],
      ');',
    ],
    sweep: [
      'for (int n = 0; ',
      ['n <= 1000', 'every number from 0 to 1000'],
      '; n++) {\n    assert(',
      ['quick(n)', 'the new, clever way'],
      ' == ',
      ['slow(n)', 'the old way you trust'],
      ');\n}',
    ],
    texts: [
      'char ',
      ['out[30]', 'room for the text'],
      ';\nplural(out, 1, "pen");\nassert(',
      ['strcmp', 'compares two texts letter by letter'],
      '(out, ',
      ['"1 pen"', 'the text you want, written out'],
      ') ',
      ['== 0', '0 means: no difference'],
      ');',
    ],
    setup: [
      'void test_total(void) {\n    ',
      ['struct cart cart', 'made inside the test, so it is this test’s own'],
      ' = ',
      ['{0}', 'empty: every field is 0'],
      ';\n    ',
      ['add(&cart, 40);', 'changes only this cart'],
      '\n}',
    ],
    tool: [
      ['void test_edge(void)', 'one function for each test'],
      ' {\n    ',
      ['assert', 'ends everything at the first failure'],
      '(cost(500) == 40);\n}\n\nint main(void) {\n    ',
      ['test_edge();', 'you call each test yourself'],
      '\n}',
    ],
  },
  bridge: {
    check: {
      code: prog`
assert(cost(500) == 40);
`,
      rows: {
        check: { code: 'assert(x == y);', look: 'assert()' },
        after: { code: 'the program aborts', look: 'abort' },
        off: { code: 'yes: gcc -DNDEBUG', look: 'NDEBUG', note: 'Then every assert is left out.' },
      },
    },
    sweep: {
      code: prog`
for (int n = 0; n <= 1000; n++) {
    assert(quick(n) == slow(n));
}
`,
      rows: {
        loop: { code: 'for (int n = 0; …)', look: 'for (;;)' },
        tool: {
          code: 'libFuzzer',
          look: 'libFuzzer',
          note: 'Part of Clang. It feeds your function bytes until something breaks.',
        },
      },
    },
    texts: {
      code: prog`
assert(strcmp(out, "1 pen") == 0);
`,
      rows: {
        equal: { code: 'strcmp(a, b) == 0', look: 'strcmp', means: 'text' },
        sign: {
          code: 'a == b: the same place?',
          look: '==?',
          means: 'place',
          note: 'It compares two addresses, never the letters.',
        },
      },
    },
    setup: {
      code: prog`
struct cart cart = {0};
`,
      rows: {
        before: { code: 'a local variable', look: 'local' },
        order: { code: 'as you call them', look: 'called' },
      },
    },
    tool: {
      code: prog`
#include <assert.h>
#include "prices.h"

int main(void) {
    assert(cost(500) == 40);
}
`,
      rows: {
        comes: { code: 'assert.h', look: 'assert.h', note: 'Only the check. There is no test tool.' },
        often: { code: 'Unity', look: 'Unity', note: 'cmocka and Check are others.' },
        run: { code: 'ctest', look: 'ctest', note: 'If the project is built with CMake.' },
        find: { code: 'you list them', look: 'list' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
#include <stdio.h>

int cost(int weight) {
    if (weight < 500) return 40;
    if (weight <= 2000) return 70;
    return 100;
}

void check(int weight, int want) {
    int got = cost(weight);
    printf("%s %d\n", got == want ? "ok" : "FAIL", weight);
}

int main(void) {
    check(100, 40);
    check(500, 40);
    check(3000, 100);
    return 0;
}
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
#include <stdio.h>

int cost(int weight) {
    return weight < 500 ? 40 : 70;
}

int main(void) {
    int tests[5][2] = {{1, 40}, {250, 40}, {499, 40}, {501, 70}, {900, 70}};
    int failed = 0;
    for (int i = 0; i < 5; i++) {
        if (cost(tests[i][0]) != tests[i][1]) failed++;
    }
    printf("failed: %d\n", failed);
    return 0;
}
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
#include <stdio.h>

void print_plural(int n, const char *word) {
    const char *ending = n > 1 ? "s" : "";
    printf("%d %s%s\n", n, word, ending);
}

int main(void) {
    print_plural(3, "pen");
    print_plural(1, "pen");
    print_plural(0, "pen");
    return 0;
}
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
#include <stdio.h>

int cart[10];
int count = 0;

void test_total(void) {
    cart[count++] = 40;
    cart[count++] = 20;
    int total = 0;
    for (int i = 0; i < count; i++) total += cart[i];
    printf("total %d\n", total);
}

int main(void) {
    test_total();
    test_total();
    return 0;
}
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
#include <stdio.h>

int cost(int weight) {
    if (weight <= 500) return 40;
    if (weight < 2000) return 70;
    return 100;
}

int main(void) {
    int tests[3][2] = {{100, 40}, {2000, 70}, {3000, 100}};
    int passed = 0;
    for (int i = 0; i < 3; i++) {
        if (cost(tests[i][0]) == tests[i][1]) passed++;
        else printf("FAIL %d\n", tests[i][0]);
    }
    printf("%d of %d passed\n", passed, 3);
    return 0;
}
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
#include <assert.h>
#include <stdio.h>

int cost(int weight) {
    if (weight <= 500) return 40;
    if (weight < 2000) return 70;
    return 100;
}

int main(void) {
    assert(cost(2000) == 70);
    printf("all fine\n");
    return 0;
}
`,
      line: 6,
      kind: 'runtime',
      shows: 'prog: main.c:11: main: Assertion `cost(2000) == 70\' failed.\nAborted (core dumped)\n',
      match: 'cost(2000) == 70',
      why: 'The test is right: 2000 belongs to the medium parcels. `<` leaves it out, `<=` takes it in.',
      fix: prog`
#include <assert.h>
#include <stdio.h>

int cost(int weight) {
    if (weight <= 500) return 40;
    if (weight <= 2000) return 70;
    return 100;
}

int main(void) {
    assert(cost(2000) == 70);
    printf("all fine\n");
    return 0;
}
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
#include <stdio.h>

void show(const int marks[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += marks[i];
    printf("average %d\n", sum / count);
}

int main(void) {
    int marks[] = {80, 90};
    show(marks, 2);
    show(marks, 0);
    return 0;
}
`,
      line: 6,
      kind: 'runtime',
      shows: 'average 85\nFloating point exception (core dumped)\n',
      match: 'Floating point exception',
      why: 'With no marks it divides by 0, and the program is stopped. (The message says “floating point”, but these are whole numbers.) The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
#include <stdio.h>

void show(const int marks[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += marks[i];
    if (count == 0) printf("no marks\n");
    else printf("average %d\n", sum / count);
}

int main(void) {
    int marks[] = {80, 90};
    show(marks, 2);
    show(marks, 0);
    return 0;
}
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
#include <stdio.h>
#include <string.h>

void plural(char *out, int n, const char *word) {
    sprintf(out, "%d %ss", n, word);
}

int main(void) {
    char got[30], want[30];
    plural(got, 1, "pen");
    plural(want, 1, "pen");
    if (strcmp(got, want) == 0) printf("ok\n");
    else printf("FAIL: %s, not %s\n", got, want);
    return 0;
}
`,
      line: 11,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
#include <stdio.h>
#include <string.h>

void plural(char *out, int n, const char *word) {
    sprintf(out, "%d %ss", n, word);
}

int main(void) {
    char got[30], want[30];
    plural(got, 1, "pen");
    strcpy(want, "1 pen");
    if (strcmp(got, want) == 0) printf("ok\n");
    else printf("FAIL: %s, not %s\n", got, want);
    return 0;
}
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int limits[] = {500, 2000};',
      lines: [
        '    for (int i = 0; i < 2; i++) {',
        '        for (int step = {{-1|0}}; step <= 1; step++) {',
        '            printf("%d\\n", {{limits[i] + step|limits[i] * step}});',
      ],
      after: '        }\n    }\n    return 0;\n}',
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      before: '#include <stdio.h>\n\nint sum(const int list[], int count) {\n    int sum = 0;\n    for (int i = 0; i < count; i++) sum += list[i];\n    return sum;\n}\n\nint main(void) {',
      lines: [
        '    int cart[10], count = 0;',
        '    cart[count++] = 40;',
        '    cart[count++] = {{20|60}};',
        '    int total = sum(cart, {{count|1}});',
        '    printf("%s\\n", total == 60 ? "ok" : "FAIL");',
      ],
      after: '    return 0;\n}',
      out: 'ok\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: '#include <stdio.h>\n\nint main(void) {\n    int was, now;\n    while (scanf("%d %d", &was, &now) == 2) {\n        // your code here\n    }\n    return 0;\n}\n',
      idiom: 'Reading in the condition, `while (scanf(…) == 2)`, is how C reads until the input ends.',
    },
    differ: {
      starter: prog`
#include <stdio.h>

int slow(int n) {
    int digits = 1;
    while (n >= 10) {
        n /= 10;
        digits++;
    }
    return digits;
}

int quick(int n) {
    if (n < 10) return 1;
    if (n < 100) return 2;
    if (n <= 1000) return 3;
    return 4;
}

int main(void) {
    int top;
    scanf("%d", &top);
    // your code here
    return 0;
}
`,
      idiom: '`return` leaves both the loop and main. In a longer program, the search gets a function of its own.',
    },
    ago: {
      starter: '#include <stdio.h>\n\nvoid print_ago(int minutes) {\n    printf("just now\\n");    // your code here\n    (void)minutes;\n}\n\nint main(void) {\n    int minutes;\n    while (scanf("%d", &minutes) == 1) {\n        print_ago(minutes);\n    }\n    return 0;\n}\n',
      idiom: 'To test it, let the function write into a buffer with `snprintf`, which never writes past the end.',
    },
    carts: {
      starter: '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main(void) {\n    char word[20];\n    while (scanf("%19s", word) == 1) {\n        // your code here: strcmp compares two words, atoi makes a number\n    }\n    return 0;\n}\n',
      idiom: '`strtol` is preferred to `atoi`, because it can tell you when the text is not a number.',
    },
    report: {
      starter: '#include <stdio.h>\n\nint main(void) {\n    char name[30];\n    int got, want;\n    while (scanf("%29s %d %d", name, &got, &want) == 3) {\n        // your code here\n    }\n    return 0;\n}\n',
      idiom: '`return passed == tests ? 0 : 1;` tells the next program whether all went well.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'test_prices.c', code: prog`
#include <assert.h>
#include <stdio.h>
#include "prices.h"

static void test_small(void) { assert(cost(100) == 40); }
static void test_edge(void) { assert(cost(500) == 40); }
static void test_large(void) { assert(cost(3000) == 100); }

int main(void) {
    test_small();
    test_edge();
    test_large();
    printf("all tests passed\n");
    return 0;
}
` },
        { name: 'prices.h', code: prog`
int cost(int weight);
` },
        { name: 'prices.c', code: prog`
#include "prices.h"

int cost(int weight) {
    if (weight < 500) return 40;
    if (weight <= 2000) return 70;
    return 100;
}
` },
      ],
      run: [
        { cmd: 'gcc test_prices.c prices.c -o test_prices', out: '' },
        { cmd: './test_prices', out: 'test_prices: test_prices.c:6: test_edge: Assertion `cost(500) == 40\' failed.\nAborted (core dumped)\n', fails: true },
      ],
    },
  },
}
export default pack
