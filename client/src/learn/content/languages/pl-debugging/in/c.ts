import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'NULL', msg: 'Segmentation fault' },
      code: prog`
void report(const char *name) {
    struct student *s;
    s = find(name);              // @find,back
    printf("%d\n", s->mark);     // @stop
}
// in main
report(name);                    // @call,cause`,
    },
    'pl-dbg-shrink': prog`
int largest(int xs[], int n) {
    int best = xs[0];
    int last = n - 1;            // @done
    for (int i = 1; i < last; i++)
        if (xs[i] > best)
            best = xs[i];
    return best;
}
// in main
printf("%d\n", largest(xs, n));  // @start
printf("%d\n", largest(part, m)); // @cut`,
    'pl-dbg-freeze': prog`
int total = 0;                   // @start
for (int i = 0; i < n; i++) {    // @hand
    total = marks[i];            // @pause,done
}
printf("%d\n", total);`,
    'pl-dbg-halves': prog`
int lo = 0, hi = 8;              // @start
while (hi - lo > 1) {
    int mid = (lo + hi) / 2;
    if (right_after(mid))        // @look
        lo = mid;                // @right
    else
        hi = mid;                // @wrong
}
printf("step %d\n", lo + 1);     // @done`,
    'pl-dbg-table': prog`
// first version                 // @start
return y % 4 == 0;               // @first

// second version
return y % 4 == 0 && y % 100 != 0; // @second

// third version
return (y % 4 == 0
    && y % 100 != 0)
    || y % 400 == 0;             // @third,done`,
  },
  syntax: {
    message: [
      ['main.c', 'the file'],
      ':',
      ['11', 'the line'],
      ':',
      ['22', 'how far into the line'],
      ': ',
      ['error', 'refused; a warning would let it pass'],
      ": 'struct student' ",
      ["has no member named 'marks'", 'what is wrong'],
      '; ',
      ["did you mean 'mark'?", 'a guess, often a good one'],
      '\n   11 |     printf("%d\\n", s.marks);\n      |                      ',
      ['^~~~~', 'the exact spot'],
    ],
    repeat: [
      ['#include <assert.h>', 'brings in assert'],
      '\n\nint xs[] = ',
      ['{4, 9}', 'the smallest list that fails'],
      ';\n',
      ['assert', 'stops with file and line if not true'],
      '(largest(xs, 2) ',
      ['== 9', 'the answer you worked out yourself'],
      ');',
    ],
    look: [
      'fprintf(',
      ['stderr', 'the error output, beside the answer'],
      ', ',
      ['"i=%d total=%d\\n"', 'the names, with room for the values'],
      ', ',
      ['i, total', 'the values, in that order'],
      ');',
    ],
    halve: [
      'int ',
      ['mid', 'the step to look at next'],
      ' = (',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') ',
      ['/ 2', 'whole numbers: the half is dropped'],
      ';',
    ],
    tests: [
      'struct test { ',
      ['int year; int want;', 'the input and the expected answer'],
      ' };\nstruct test tests[] = {',
      ['{2024, 1}', 'one record for each test'],
      ', {1900, 0}};\nfor (int i = 0; i < 2; i++) {\n    int got = leap(tests[i].year);\n    if (',
      ['got != tests[i].want', 'only failures speak'],
      ')\n        printf("%d got %d\\n", ',
      ['tests[i].year, got', 'all you need to repeat it'],
      ');\n}',
    ],
  },
  bridge: {
    message: {
      code: prog`
struct student *s = find("Zoya");
printf("%d\n", s->mark);`,
      rows: {
        says: { code: 'Segmentation fault', look: 'Segmentation fault' },
        line: { code: 'not in the message', look: 'nowhere', note: 'Build with `-g -fsanitize=address` to get it.' },
        before: { code: 'no', look: 'no' },
      },
    },
    repeat: {
      code: prog`
int xs[] = {4, 9};
assert(largest(xs, 2) == 9);`,
      rows: {
        claim: { code: 'assert(a == b);', look: 'assert' },
        fails: { code: 'Assertion failed, Aborted', look: 'stops with an error' },
        always: { code: 'unless built with -DNDEBUG', look: 'a build option', means: 'can be off' },
      },
    },
    look: {
      code: prog`
for (int i = 0; i < n; i++) {
    total = marks[i];
    fprintf(stderr, "%d %d\n", i, total);
}`,
      rows: {
        print: { code: 'fprintf(stderr, …)', look: 'stderr' },
        pause: { code: 'break 12', look: 'break in the tool', note: 'Typed in gdb, after building with `-g`.' },
        tool: { code: 'gdb', look: 'gdb' },
      },
    },
    halve: {
      code: prog`
while (hi - lo > 1) {
    mid = (lo + hi) / 2;
}`,
      rows: {
        mid: { code: '(lo + hi) / 2', look: '/' },
        loop: { code: 'while (hi - lo > 1)', look: 'while (c)' },
        early: { code: 'exit(0);', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
struct test { int year; int want; };
struct test tests[] = {{2024, 1}, {1900, 0}};
for (int i = 0; i < 2; i++)
    if (leap(tests[i].year) != tests[i].want)
        printf("%d\n", tests[i].year);`,
      rows: {
        table: { code: 'struct test tests[]', look: 'list of records' },
        tool: { code: 'Unity, or your own main', look: 'Unity', note: 'C brings no test tool of its own.' },
        run: { code: 'ctest', look: 'ctest', note: 'Or `make test`, if you wrote that rule.' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
#include <stdio.h>
#include <string.h>

struct student {
    const char *name;
    int mark;
};

struct student students[] = {{"Asha", 82}, {"Ravi", 74}};

struct student *find(const char *name) {
    for (int i = 0; i < 2; i++)
        if (strcmp(students[i].name, name) == 0) return &students[i];
    return NULL;
}

int main(void) {
    const char *names[] = {"Ravi", "Zoya"};
    for (int i = 0; i < 2; i++) {
        struct student *s = find(names[i]);
        if (s == NULL) printf("no %s\n", names[i]);
        else printf("%d\n", s->mark);
    }
    return 0;
}
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
#include <stdio.h>

int largest(const int xs[], int n) {
    int best = xs[0];
    for (int i = 1; i < n - 1; i++) {
        if (xs[i] > best) best = xs[i];
    }
    return best;
}

int main(void) {
    int a[] = {9, 4};
    int b[] = {4, 9};
    printf("%d\n", largest(a, 2));
    printf("%d\n", largest(b, 2));
    return 0;
}
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {70, 80, 60};
    int total = 0;
    for (int i = 0; i < 3; i++) {
        total = marks[i];
        printf("mark %d total %d\n", marks[i], total);
    }
    return 0;
}
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
#include <stdio.h>

int discount(int price) { return price + price / 10; }
int delivery(int price) { return price + 40; }
int tax(int price) { return price + price / 10; }

int main(void) {
    int price = discount(200);
    printf("%d\n", price);
    price = delivery(price);
    printf("%d\n", price);
    price = tax(price);
    printf("%d\n", price);
    return 0;
}
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
#include <stdio.h>

struct test { int year; int want; };

int leap(int y) {
    return y % 4 == 0 && y % 100 != 0;
}

int main(void) {
    struct test tests[] = {{2023, 0}, {1900, 0}, {2000, 1}};
    for (int i = 0; i < 3; i++) {
        int ok = leap(tests[i].year) == tests[i].want;
        printf("%d %s\n", tests[i].year, ok ? "ok" : "wrong");
    }
    return 0;
}
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
#include <stdio.h>
#include <string.h>

struct student {
    const char *name;
    int mark;
};

struct student students[] = {{"Asha", 82}, {"Ravi", 74}};

struct student *find(const char *name) {
    for (int i = 0; i < 2; i++)
        if (strcmp(students[i].name, name) == 0) return &students[i];
    return NULL;
}

int main(void) {
    const char *names[] = {"Asha", "Zoya", "Ravi"};
    for (int i = 0; i < 3; i++) {
        struct student *s = find(names[i]);
        printf("%d\n", s->mark);
    }
    return 0;
}
`,
      kind: 'runtime',
      line: 21,
      shows: '82\nSegmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'The first report worked. For Zoya, find handed back NULL, and s->mark followed an arrow to nothing. The message names no line, so the last thing printed is your clue.',
      fix: prog`
#include <stdio.h>
#include <string.h>

struct student {
    const char *name;
    int mark;
};

struct student students[] = {{"Asha", 82}, {"Ravi", 74}};

struct student *find(const char *name) {
    for (int i = 0; i < 2; i++)
        if (strcmp(students[i].name, name) == 0) return &students[i];
    return NULL;
}

int main(void) {
    const char *names[] = {"Asha", "Zoya", "Ravi"};
    for (int i = 0; i < 3; i++) {
        struct student *s = find(names[i]);
        if (s == NULL) printf("no %s\n", names[i]);
        else printf("%d\n", s->mark);
    }
    return 0;
}
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
#include <stdio.h>

int evens(const int xs[], int n) {
    int count = 0;
    for (int i = 1; i < n; i++) {
        if (xs[i] % 2 == 0) count++;
    }
    return count;
}

int main(void) {
    int xs[] = {4, 7, 8, 10};
    printf("%d\n", evens(xs, 4));
    return 0;
}
`,
      kind: 'wrong',
      line: 5,
      shows: '2\n',
      why: 'There are three. Make the list smaller: {4} gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
#include <stdio.h>

int evens(const int xs[], int n) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (xs[i] % 2 == 0) count++;
    }
    return count;
}

int main(void) {
    int xs[] = {4, 7, 8, 10};
    printf("%d\n", evens(xs, 4));
    return 0;
}
`,
      out: '3\n',
    },
    look: {
      code: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {70, 30, 90};
    int passed = 0;
    int i = 0;
    while (i < 3) {
        printf("looking at %d\n", marks[i]);
        if (marks[i] >= 40) {
            passed++;
            i++;
        }
    }
    printf("%d passed\n", passed);
    return 0;
}
`,
      kind: 'forever',
      line: [11, 9],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {70, 30, 90};
    int passed = 0;
    int i = 0;
    while (i < 3) {
        printf("looking at %d\n", marks[i]);
        if (marks[i] >= 40) {
            passed++;
        }
        i++;
    }
    printf("%d passed\n", passed);
    return 0;
}
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
#include <stdio.h>

int main(void) {
    int total = 3725;
    int hours = total / 3600;
    int minutes = total / 60;
    int seconds = total % 60;
    printf("%d h %d min %d s\n", hours, minutes, seconds);
    return 0;
}
`,
      kind: 'wrong',
      line: 6,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int total = 3725;
    int hours = total / 3600;
    int minutes = total % 3600 / 60;
    int seconds = total % 60;
    printf("%d h %d min %d s\n", hours, minutes, seconds);
    return 0;
}
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
#include <stdio.h>

struct test { int w, h, want; };

int area(int w, int h) {
    return w * h;
}

int main(void) {
    struct test tests[] = {{2, 3, 6}, {3, 4, 12}, {5, 1, 6}};
    for (int i = 0; i < 3; i++) {
        struct test t = tests[i];
        int got = area(t.w, t.h);
        if (got == t.want) printf("%d %d ok\n", t.w, t.h);
        else printf("%d %d got %d want %d\n", t.w, t.h, got, t.want);
    }
    return 0;
}
`,
      kind: 'wrong',
      line: 10,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
#include <stdio.h>

struct test { int w, h, want; };

int area(int w, int h) {
    return w * h;
}

int main(void) {
    struct test tests[] = {{2, 3, 6}, {3, 4, 12}, {5, 1, 5}};
    for (int i = 0; i < 3; i++) {
        struct test t = tests[i];
        int got = area(t.w, t.h);
        if (got == t.want) printf("%d %d ok\n", t.w, t.h);
        else printf("%d %d got %d want %d\n", t.w, t.h, got, t.want);
    }
    return 0;
}
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
#include <stdio.h>

int largest(const int xs[], int n) {
    int best = xs[0];
    for (int i = 1; i < n - 1; i++) {
        if (xs[i] > best) best = xs[i];
    }
    return best;
}

int main(void) {
    int xs[] = {4, 9};`,
      lines: [
        '    int got = largest(xs, 2);',
        '    int want = {{9|4}};',
        '    if (got {{==|!=}} want) {',
        '        printf("right\\n");',
        '    } else {',
        '        printf("got %d want %d\\n", {{got|want}}, want);',
      ],
      after: prog`
    }
    return 0;
}
`,
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
#include <stdio.h>

struct test { int year; int want; };

int leap(int y) {
    return y % 4 == 0;
}

int main(void) {
    struct test tests[] = {{2024, 1}, {2023, 0}, {1900, 0}};`,
      lines: [
        '    int failed = 0;',
        '    for (int i = 0; i < {{3|2}}; i++) {',
        '        if (leap(tests[i].year) {{!=|==}} tests[i].want) {',
        '            failed += {{1|failed}};',
        '        }',
      ],
      after: prog`
    }
    printf("%d failed\n", failed);
    return 0;
}
`,
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: '`if (s == NULL)` on the line after every call that may find nothing.',
      starter: prog`
#include <stdio.h>
#include <string.h>

struct student {
    const char *name;
    int mark;
};

struct student students[] = {{"Asha", 82}, {"Ravi", 74}, {"Meena", 91}};

struct student *find(const char *name) {
    for (int i = 0; i < 3; i++)
        if (strcmp(students[i].name, name) == 0) return &students[i];
    return NULL;
}

int main(void) {
    int n;
    char name[20];
    if (scanf("%d", &n) != 1) return 1;
    while (n-- > 0 && scanf("%19s", name) == 1) {
        struct student *s = find(name);
        printf("%d\n", s->mark);
    }
    return 0;
}
`,
    },
    repeat: {
      idiom: 'Start from `xs[0]`, and check first that n is not 0.',
      starter: prog`
#include <stdio.h>

int smallest(const int xs[], int n) {
    int best = 0;
    for (int i = 0; i < n; i++) {
        if (xs[i] < best) best = xs[i];
    }
    return best;
}

int main(void) {
    int n, xs[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%d", &xs[i]) != 1) return 1;
    printf("%d\n", smallest(xs, n));
    return 0;
}
`,
    },
    look: {
      idiom: '`run = marks[i] >= 40 ? run + 1 : 0;` keeps both cases on one line.',
      starter: prog`
#include <stdio.h>

int streak(const int marks[], int n) {
    int run = 0;
    int best = 0;
    for (int i = 0; i < n; i++) {
        if (marks[i] >= 40) {
            run++;
            if (run > best) best = run;
        }
    }
    return best;
}

int main(void) {
    int n, marks[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%d", &marks[i]) != 1) return 1;
    printf("%d\n", streak(marks, n));
    return 0;
}
`,
    },
    halve: {
      idiom: 'Money as whole paise in an int. No floats.',
      starter: prog`
#include <stdio.h>

int subtotal(int count, int price) {
    return count * price;
}

int discount(int amount) {
    if (amount >= 100) return amount / 10;
    return amount;
}

int delivery(int amount) {
    if (amount >= 200) return amount;
    return amount + 20;
}

int main(void) {
    int count, price;
    if (scanf("%d %d", &count, &price) != 2) return 1;
    printf("%d\n", delivery(discount(subtotal(count, price))));
    return 0;
}
`,
    },
    tests: {
      idiom: 'A table of structs and one loop: every edge is a row.',
      starter: prog`
#include <stdio.h>

int price(int age) {
    if (age < 5) return 0;
    if (age < 17) return 50;
    if (age >= 17) return 100;
    return 70;
}

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;
    printf("%d\n", price(age));
    return 0;
}
`,
    },
  },
  questions: {
    'dbg-silent': { explain: 'The computer did what was written. In C even reading past the end of an array can pass silently, so compare with the expected answer.' },
  },
}
export default pack
