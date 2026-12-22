import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Loops in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-loop-ring': {
      code: prog`
int n = {=n};              // @start
while (n > 0) {         // @test,stop
    printf("%d\n", n);  // @body
    n--;                // @step
}
printf("go!\n");    // @after
`,
      words: { before: 'int n = {n};', test: 'n > 0', body: 'printf(…, n);', step: 'n--;', after: 'printf("go!")' },
    },
    'pl-loop-do': {
      code: prog`
int count = 0;          // @start
do {
    count++;            // @body
    n /= 10;         // @step
} while (n > 0);        // @test
printf("%d\n", count);  // @after
`,
      words: { before: 'int count = 0;', body: 'count++;', step: 'n /= 10;', test: 'n > 0', after: 'printf(…, count)' },
    },
    'pl-loop-for': {
      code: prog`
for (int i = 0;         // @start
     i < n;             // @test,exit
     i++) {             // @step
    printf("%d\n", i);  // @body
}
// the next line           @after
`,
      words: { before: 'int i = 0', test: 'i < {n}', body: 'printf(…, i);', step: 'i++', after: 'the next line' },
    },
    'pl-loop-each': prog`
int total = 0;                  // @start
for (int i = 0; i < n; i++) {
    int m = marks[i];           // @next
    total += m;                 // @add
}
printf("%d\n", total);          // @after
`,
    'pl-loop-jump': {
      code: prog`
int total = 0;                  // @start
for (int i = 0; i < n; i++) {   // @next
    int v = values[i];
    if (v == 0) continue;       // @look,skip
    if (v < 0) break;           // @stop
    total += v;                 // @add
}
printf("%d\n", total);          // @after
`,
      words: { before: 'int total = 0;', next: 'v = values[i]', look: 'if (v …)', add: 'total += v;', after: 'printf(…, total)' },
    },
    'pl-loop-grid': prog`
for (int r = 0; r < 3; r++) {     // @start,row
  for (int c = 0; c < 3; c++) {   // @look
    if (grid[r][c] == x) {
      printf("%d\n", r);          // @hit
      break;
    }
  }
}                                 // @after
`,
    'pl-loop-max': prog`
int best = a[0];                // @start
for (int i = 1; i < n; i++) {
    if (a[i] > best) {          // @cmp,hold
        best = a[i];            // @new
    }
}
printf("%d\n", best);           // @done
`,
  },
  syntax: {
    while: [
      ['while', 'go round again as long as the test is true'],
      ' (',
      ['n > 0', 'the test: asked before every pass'],
      ') ',
      ['{', 'the body starts'],
      '\n    ',
      ['printf("%d\\n", n);', 'the body: what repeats'],
      '\n    ',
      ['n--;', 'the update: one less'],
      '\n',
      ['}', 'the body ends: back to the test'],
    ],
    for: [
      ['for', 'three parts, with a semicolon between them'],
      ' (',
      ['int i = 0', 'the start: runs once, before everything'],
      '; ',
      ['i < 5', 'the test: asked before every pass'],
      '; ',
      ['i++', 'the step: runs after every pass'],
      ') {\n    ',
      ['printf("%d\\n", i);', 'the body: runs five times, for 0 to 4'],
      '\n}',
    ],
    list: [
      ['int marks[] = {72, 35, 90};', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['int n = 3;', 'how many: the array does not know, so you write it'],
    ],
    each: [
      'for (int i = 0; ',
      ['i < n', 'C can’t ask the array: you bring its length'],
      '; i++) {\n    ',
      ['int m', 'a name for the item of this pass'],
      ' = ',
      ['marks[i]', 'the item at position i'],
      ';\n    ',
      ['total += m;', 'the body uses the item'],
      '\n}',
    ],
    jumps: [
      'for (int i = 0; i < n; i++) {\n    int v = values[i];\n    if (v == 0) ',
      ['continue;', 'skip the rest of this pass; the step still runs'],
      '\n    if (v < 0) ',
      ['break;', 'leave the loop now'],
      '\n    ',
      ['total += v;', 'reached only when neither happened'],
      '\n}',
    ],
    largest: [
      ['int best = a[0];', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for (int i = 1; i < n; i++) {', 'look at one more item each pass'],
      '\n    ',
      ['if (a[i] > best) {', 'would the sentence be false now?'],
      '\n        ',
      ['best = a[i];', 'make it true again'],
      '\n    }\n',
      ['}', 'every item was looked at, so best is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'while (n > 0) {\n    printf("%d\\n", n);\n    n--;\n}',
      rows: {
        test: { code: 'while (n > 0)', look: 'while()' },
        block: { code: '{ … }', look: 'braces' },
        step: { code: 'n--', look: '--' },
        tenth: { code: 'n / 10', look: '/', means: 'whole' },
        forever: { code: 'while (1)', look: 'while(1)' },
      },
    },
    for: {
      code: 'for (int i = 0; i < 5; i++) {\n    printf("%d\\n", i);\n}',
      rows: {
        up: { code: 'int i = 0; i < 5; i++', look: ';int' },
        both: { code: 'int i = 1; i <= 5; i++', look: ';int' },
        down: { code: 'int i = 5; i > 0; i--', look: ';int' },
        twos: { code: 'int i = 0; i < 10; i += 2', look: ';int' },
        inside: { code: 'i += 2', look: '+=', means: 'jumps', note: 'It works, and it jumps ahead. It also hides how the loop counts.' },
      },
    },
    each: {
      code: 'for (int i = 0; i < n; i++) {\n    total += marks[i];\n}',
      rows: {
        item: { none: true, instead: 'Count the positions and use `marks[i]`.' },
        index: { code: 'marks[i]', look: '[i]', note: 'You always have the position. The item is `marks[i]`.' },
        letters: { code: 'for (int i = 0; word[i]; i++)', look: 'zero', note: 'A word ends with a hidden 0, and 0 means false.' },
        change: { code: 'marks[i] = 0', look: '[i]', means: 'list' },
      },
    },
    jumps: {
      code: 'for (int i = 0; i < n; i++) {\n    if (values[i] == 0) continue;\n    if (values[i] < 0) break;\n    total += values[i];\n}',
      rows: {
        break: { code: 'break;', look: 'break' },
        continue: { code: 'continue;', look: 'continue' },
        label: { none: true, instead: 'Put the loops in a function and `return`.' },
        else: { none: true, instead: 'Set a flag before `break` and test it after the loop.' },
        value: { none: true, instead: 'Keep the value in a variable, then `break`.' },
      },
    },
    largest: {
      code: 'int best = a[0];\nfor (int i = 1; i < n; i++) {\n    if (a[i] > best) best = a[i];\n}',
      rows: {
        built: { none: true, instead: 'Write the loop yourself.' },
        lowest: { code: 'INT_MIN', look: 'INT_MIN', note: 'From `<limits.h>`.' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int digits = 0;
    while (n > 0) {
        digits++;
        n /= 10;
    }
    printf("digits: %d\n", digits);
}
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int digits = 0;
    do {
        digits++;
        n /= 10;
    } while (n > 0);
    printf("digits: %d\n", digits);
}
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
#include <stdio.h>

int main(void) {
    for (int i = 0; i < 10; i += 2) {
        printf("%d\n", i);
    }
}
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {72, 35, 90, 58};
    int n = 4;
    int passed = 0;
    for (int i = 0; i < n; i++) {
        if (marks[i] >= 40) passed++;
    }
    printf("passed %d of %d\n", passed, n);
}
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
#include <stdio.h>

int main(void) {
    int values[] = {4, 0, 7, -2, 5};
    int sum = 0;
    for (int i = 0; i < 5; i++) {
        if (values[i] == 0) continue;
        if (values[i] < 0) break;
        sum += values[i];
    }
    printf("sum %d\n", sum);
}
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int grid[3][3] = {{1, 2, 3}, {4, 8, 6}, {7, 8, 9}};
    bool found = false;
    for (int r = 0; r < 3 && !found; r++) {   // the outer loop asks too
        for (int c = 0; c < 3; c++) {
            if (grid[r][c] == 8) {
                printf("row %d, column %d\n", r, c);
                found = true;
                break;                        // leaves the inner loop
            }
        }
    }
}
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[] = {5, 9, 2, 9};
    int first = 0, last = 0;
    for (int i = 1; i < 4; i++) {
        if (a[i] > a[first]) first = i;
        if (a[i] >= a[last]) last = i;
    }
    printf("first %d\n", first);
    printf("last %d\n", last);
}
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
#include <stdio.h>

int main(void) {
    long n;
    if (scanf("%ld", &n) != 1) return 1;
    int passes = 0;
    while (n != 1) {
        if (n % 2 == 0) n = n / 2;
        else n = 3 * n + 1;
        passes++;
    }
    printf("passes: %d\n", passes);
}
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
#include <stdio.h>

int main(void) {
    int n = 3;
    while (n > 0) {
        printf("%d\n", n);
    }
    printf("go!\n");
}
`,
      line: 6,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int n = 3;
    while (n > 0) {
        printf("%d\n", n);
        n--;
    }
    printf("go!\n");
}
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i < 5; i++) {
        total += i;
    }
    printf("%d\n", total);
}
`,
      line: 5,
      kind: 'wrong',
      shows: '10\n',
      why: 'i < 5 is false when i is 5, so the 5 was never added.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i <= 5; i++) {
        total += i;
    }
    printf("%d\n", total);
}
`,
      out: '15\n',
    },
    position: {
      code: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {72, 35, 90};
    int n = 3;
    for (int i = 0; i < n; i++) {
        printf("%d\n", i);
    }
}
`,
      line: 7,
      kind: 'wrong',
      shows: '0\n1\n2\n',
      why: 'Those are the positions, 0 to 2. The loop counts places; the item is what stands there.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int marks[] = {72, 35, 90};
    int n = 3;
    for (int i = 0; i < n; i++) {
        printf("%d\n", marks[i]);
    }
}
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
#include <stdio.h>

int main(void) {
    int i = 0;
    while (i < 5) {
        if (i == 2) continue;
        printf("%d\n", i);
        i++;
    }
}
`,
      line: [6, 8],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over `i++` too. i stays 2, and the loop goes round in silence.',
      fix: prog`
#include <stdio.h>

int main(void) {
    for (int i = 0; i < 5; i++) {
        if (i == 2) continue;
        printf("%d\n", i);
    }
}
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
#include <stdio.h>

int main(void) {
    int a[] = {-8, -3, -5};
    int best = 0;
    for (int i = 0; i < 3; i++) {
        if (a[i] > best) best = a[i];
    }
    printf("%d\n", best);
}
`,
      line: 5,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the array. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a[] = {-8, -3, -5};
    int best = a[0];
    for (int i = 0; i < 3; i++) {
        if (a[i] > best) best = a[i];
    }
    printf("%d\n", best);
}
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: {
      before: '#include <stdio.h>\n\nint main(void) {',
      lines: ['    int n = 100;', '    while ({{n > 0|n < 0}}) {', '        printf("%d\\n", n);', '        n = {{n / 2|n - 2}};', '    }'],
      after: '}',
      out: '100\n50\n25\n12\n6\n3\n1\n',
    },
    countdown: {
      before: '#include <stdio.h>\n\nint main(void) {',
      lines: ['    for (int i = {{5|1}}; {{i > 0|i > 1}}; i--) {', '        printf("%d\\n", i);', '    }', '    printf("go!\\n");'],
      after: '}',
      out: '5\n4\n3\n2\n1\ngo!\n',
    },
    total: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int marks[] = {72, 35, 90, 58};',
      lines: ['    int total = {{0|1}};', '    for (int i = 0; i < 4; i++) {', '        total {{+=|=}} marks[i];', '    }', '    printf("%d\\n", total);'],
      after: '}',
      out: '255\n',
    },
    search: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a[] = {3, 8, 5, 9};',
      lines: ['    for (int i = 0; i < 4; i++) {', '        if (a[i] {{>|<}} 5) {', '            printf("%d\\n", a[i]);', '            {{break|continue}};', '        }'],
      after: '    }\n}',
      out: '8\n',
    },
    smallest: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a[] = {31, 12, 74, 55};',
      lines: ['    int best = {{a[0]|0}};', '    for (int i = 1; i < 4; i++) {', '        if (a[i] {{<|>}} best) best = a[i];', '    }', '    printf("%d\\n", best);'],
      after: '}',
      out: '12\n',
    },
  },
  makes: {
    doubling: { starter: '#include <stdio.h>\n\nint main(void) {\n    int goal;\n    scanf("%d", &goal);\n\n    // your code here\n}\n', idiom: '`money *= 2` and `days++`: the short forms are what everyone writes.' },
    table: { starter: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n\n    // your code here\n}\n', idiom: '`i <= 5` when the end counts, `i < n` when you count from 0.' },
    above: { starter: '#include <stdio.h>\n\nint main(void) {\n    int temps[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &temps[n]) == 1) n++;\n\n    // temps holds n numbers: your code here\n}\n', idiom: 'The count `n` always travels beside the array; `temps[i]` is the item.' },
    'first-negative': { starter: '#include <stdio.h>\n\nint main(void) {\n    int xs[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;\n\n    // xs holds n numbers: your code here\n}\n', idiom: '`int at = -1` is the usual “not found”: no position is negative.' },
    streak: { starter: '#include <stdio.h>\n\nint main(void) {\n    int days[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &days[n]) == 1) n++;\n\n    // days holds n numbers: your code here\n}\n', idiom: '`if (now > best) best = now;` on one line. C has no ready `max`.' },
  },
  questions: {
    'lp-while-count': { code: 'int n = 50;\nwhile (n > 1) {\n    n = n / 2;\n}' },
    'lp-while-forever': { code: 'int i = 1;\nwhile (i != 10) {\n    i += 2;\n}' },
    'lp-for-range': { code: 'for (int i = 2; i < 10; i += 3) {\n    printf("%d ", i);\n}' },
    'lp-each-index': {
      prompt: 'You need each mark and its position. Which do you write?',
      options: ['for (int i = 0; i < n; i++)', 'for (int m : marks)', 'while (marks)'], miss: ['', 'C has no such loop. It is C++.', 'That asks whether the array exists, and it always does.'],
      explain: 'C has no loop that hands you items. Count i, and the item is marks[i].',
    },
    'lp-each-js': { code: 'int xs[] = {10, 20};\nfor (int i = 0; i < 2; i++) {\n    printf("%d\\n", xs[i]);\n}' },
    'lp-brk-trace': { code: 'int a[] = {3, -1, 4, 0, 6, 2};\nint s = 0;\nfor (int i = 0; i < 6; i++) {\n    if (a[i] < 0) continue;\n    if (a[i] == 0) break;\n    s += a[i];\n}\nprintf("%d\\n", s);' },
    'lp-brk-inner': { code: 'for (int r = 0; r < 3; r++) {\n    for (int c = 0; c < 3; c++) {\n        if (c == 1) break;\n        printf("%d %d\\n", r, c);\n    }\n}' },
  },
}
export default pack
