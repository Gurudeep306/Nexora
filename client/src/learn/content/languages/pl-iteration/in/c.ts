import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The same ideas in C: a pointer that walks, one position for two arrays, and loops that keep, change and add. Outputs are recorded from real runs. */

/** A whole program: includes, helpers above main, and the lines of main. */
export const main = (body: string, inc = '', above = '') => `#include <stdio.h>\n${inc}\n${above}int main(void) {\n${body}    return 0;\n}\n`
/** The same program up to where the lines to arrange go. */
const open = (body = '', inc = '', above = '') => main(body, inc, above).slice(0, -'\n    return 0;\n}\n'.length)
export const NUMS = '    int xs[100];\n    int n = 0;\n    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;\n'
const FIB = prog`
struct fib { long a, b; };

// Hands out the next number and moves on.
long fib_next(struct fib *f) {
    long now = f->a;
    f->a = f->b;
    f->b += now;
    return now;
}

`

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-it-next': prog`
int *it = xs;           // @start
int *end = xs + n;
while (it != end) {     // @done
    printf("%d\n", *it);
    it++;               // @next
}
`,
    'pl-it-zip': prog`
int i = 0;              // @start
while (i < n && i < m) {
    printf("%s %d\n",
           a[i], b[i]); // @pair
    i++;
}
printf("%d\n", i);      // @stop
`,
    'pl-it-ride': prog`
int total = 0;          // @start
for (int i = 0; i < n; i++) {
    if (xs[i] % 2 == 0) // @filter
        continue;       // @skip
    int s = xs[i] * xs[i]; // @map
    total += s;         // @reduce
}
printf("%d\n", total);  // @after
`,
    'pl-it-lazy': prog`
for (int n = 1; n <= 7; n++) { // @start,none
    if (n % 2 == 0)     // @filter
        continue;       // @skip
    int s = n * n;      // @map
    if (s > limit) {    // @look
        printf("%d\n", s); // @find
        break;
    }
}
`,
    'pl-it-gen': prog`
long fib_next(struct fib *f) {
    long now = f->a;
    f->a = f->b;
    f->b += now;
    return now;         // @yield
}
struct fib f = {0, 1};  // @start
for (int i = 0; i < k; i++)
    printf("%ld\n", fib_next(&f));
// nobody calls it again   @stop
`,
  },
  syntax: {
    next: [
      'int ',
      ['*it = xs', 'a pointer: where we are'],
      ';\nint *end = ',
      ['xs + 3', 'one place past the last item'],
      ';\nwhile (',
      ['it != end', 'something is left'],
      ') {\n    printf("%d\\n", ',
      ['*it', 'the item it stands on'],
      ');\n    ',
      ['it++', 'move on to the next'],
      ';\n}',
    ],
    pairs: [
      'for (int i = 0; ',
      ['i < n', 'n must be the length of the shorter one'],
      '; i++) {\n    printf("%d. %s %d\\n", ',
      ['i + 1', 'the position, counted from 1'],
      ', ',
      ['names[i]', 'one from the first array'],
      ', ',
      ['marks[i]', 'its partner in the second'],
      ');\n}',
    ],
    chain: [
      'int total = 0;\nfor (int i = 0; i < n; i++) {\n    ',
      ['if (xs[i] % 2 == 1)', 'filter: only these'],
      ' {\n        int s = ',
      ['xs[i] * xs[i]', 'map: change it'],
      ';\n        ',
      ['total += s', 'reduce: many become one'],
      ';\n    }\n}',
    ],
    lazy: [
      'int answer;\nfor (int n = 1; ',
      [';', 'no test: this loop has no end of its own'],
      ' n++) {\n    if (n % 2 == 0) ',
      ['continue', 'not this one: take the next number'],
      ';\n    if (n * n > 50) {\n        answer = n * n;\n        ',
      ['break', 'found: no number after it is touched'],
      ';\n    }\n}',
    ],
    gen: [
      'struct fib { ',
      ['long a, b', 'what it must remember between two calls'],
      '; };\n\nlong fib_next(',
      ['struct fib *f', 'a pointer, so the changes stay'],
      ') {\n    long now = f->a;\n    ',
      ['f->a = f->b', 'get ready for the next call'],
      ';\n    f->b += now;\n    ',
      ['return now', 'hand out one number'],
      ';\n}',
    ],
  },
  bridge: {
    next: {
      code: 'int *it = xs;\nint x = *it++;\nprintf("%d\\n", x);',
      rows: {
        get: { code: 'int *it = xs;', look: '*it = xs' },
        next: { code: '*it++', look: '*it++' },
        none: { code: 'it == xs + n', look: '== end', means: 'compare' },
        each: { code: 'for (int i = 0; i < n; i++)', look: 'for (;;)', note: 'C has no for-each loop.' },
      },
    },
    pairs: {
      code: 'for (int i = 0; i < n; i++) {\n    printf("%s %d\\n", names[i], marks[i]);\n}',
      rows: {
        index: { code: 'for (int i = 0; i < n; i++)', look: 'for (;;)' },
        zip: { code: 'a[i], b[i]', look: 'one position', means: 'yours', note: 'You stop at the shorter one yourself.' },
        sort: { code: 'qsort(xs, n, sizeof xs[0], down);', look: 'qsort', means: 'in place', note: '`down` is your own function that compares two items.' },
        back: { code: 'for (int i = n - 1; i >= 0; i--)', look: 'i--' },
      },
    },
    chain: {
      code: 'int total = 0;\nfor (int i = 0; i < n; i++)\n    if (xs[i] % 2 == 1) total += xs[i] * xs[i];\nprintf("%d\\n", total);',
      rows: {
        keep: { code: 'if (xs[i] % 2 == 1)', look: 'if in a loop' },
        change: { code: 'xs[i] * xs[i]', look: 'in a loop' },
        fold: { code: 'total += …;', look: '+=' },
        collect: { code: 'kept[k++] = xs[i];', look: 'k++', note: 'A second array and its own count.' },
      },
    },
    lazy: {
      code: 'for (int n = 1; n <= 3; n++) {\n    printf("%d\\n", n);\n}',
      rows: {
        endless: { code: 'for (int n = 1; ; n++)', look: 'for (; ;)' },
        usual: { code: 'one loop', look: 'loop', means: 'lazy', note: 'Each item goes all the way, as in a lazy line.' },
        first: { code: 'if (n > 5) break;', look: 'break' },
        take: { code: 'found < 3', look: 'count', note: 'Count them in the test of the loop.' },
      },
    },
    gen: {
      code: 'struct fib f = {0, 1};\nlong x = fib_next(&f);\nprintf("%ld\\n", x);',
      rows: {
        write: { code: 'long fib_next(struct fib *f)', look: 'struct', note: 'A struct, and a function that moves it on.' },
        hand: { code: 'return now;', look: 'return now' },
        keep: { code: 'struct fib { long a, b; };', look: 'struct', means: 'by hand' },
        end: { code: 'return 0;', look: 'your own sign', means: 'your own', note: 'You choose a value that means “over”.' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: main(prog`
    int xs[] = {10, 20, 30};
    int *it = xs;
    int *end = xs + 3;
    int asked = 0;
    while (1) {
        asked++;
        if (it == end) break;        // anything left?
        printf("%d\n", *it);
        it++;
    }
    printf("asked %d\n", asked);
`),
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: main(
        prog`
    struct row rows[] = {{"ravi", 78}, {"asha", 91}, {"meena", 85}};
    qsort(rows, 3, sizeof rows[0], best_first);
    for (int i = 0; i < 3; i++) {
        printf("%d. %s %d\n", i + 1, rows[i].name, rows[i].mark);
    }
`,
        '#include <stdlib.h>\n',
        prog`
struct row { const char *name; int mark; };

// Below 0: a goes first. So the larger mark must give the smaller number.
int best_first(const void *a, const void *b) {
    const struct row *x = a, *y = b;
    return y->mark - x->mark;
}

`,
      ),
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: main(prog`
    int xs[] = {1, 2, 3, 4, 5};
    int total = 0;
    for (int i = 0; i < 5; i++) {
        if (xs[i] % 2 == 0) continue;    // filter
        int s = xs[i] * xs[i];           // map
        printf("%d\n", s);
        total += s;                      // reduce
    }
    printf("total %d\n", total);
`),
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: main(prog`
    int looked = 0;
    int answer;
    for (int n = 1; ; n++) {
        looked++;
        if (n % 2 == 0) continue;
        if (n * n > 50) {
            answer = n * n;
            break;
        }
    }
    printf("%d\n", answer);
    printf("looked at %d\n", looked);
`),
      out: '81\nlooked at 9\n',
      ask: { why: '9 × 9 = 81 is the first odd square above 50. Then `break` ends the loop, so the 10 is never made.' },
    },
    fib: {
      code: main(
        prog`
    struct fib f = {0, 1};
    for (int i = 0; i < 10; i++) {
        printf(i ? " %ld" : "%ld", fib_next(&f));
    }
    struct fib g = {0, 1};
    long x;
    do {
        x = fib_next(&g);
    } while (x <= 1000);
    printf("\nabove 1000: %ld\n", x);
`,
        '',
        FIB,
      ),
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
      ask: { q: 'There is always one more number. What does the program do?' },
    },
  },
  breaks: {
    'while-walking': {
      code: main(prog`
    int xs[] = {1, 2, 4, 5};
    int n = 4;
    for (int i = 0; i < n; i++) {
        if (xs[i] % 2 == 0) {
            for (int j = i; j < n - 1; j++) xs[j] = xs[j + 1];
            n--;
        }
    }
    for (int i = 0; i < n; i++) printf("%d\n", xs[i]);
`),
      line: [8, 6, 9],
      kind: 'wrong',
      shows: '1\n4\n5\n',
      why: 'When 2 leaves, 4 moves into its place. Then `i++` goes on to the next place, so nobody looks at the 4.',
      fix: main(prog`
    int xs[] = {1, 2, 4, 5};
    int kept = 0;
    for (int i = 0; i < 4; i++) {
        if (xs[i] % 2 == 1) xs[kept++] = xs[i];
    }
    for (int i = 0; i < kept; i++) printf("%d\n", xs[i]);
`),
      out: '1\n5\n',
    },
    'lost-pair': {
      code: main(prog`
    const char *names[] = {"ravi", "asha"};
    int marks[] = {78, 91};
    if (marks[0] < marks[1]) {
        int t = marks[0];
        marks[0] = marks[1];
        marks[1] = t;
    }
    printf("%s %d\n", names[0], marks[0]);
`),
      line: [6, 8, 9],
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks changed places. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: main(
        prog`
    struct row rows[] = {{"ravi", 78}, {"asha", 91}};
    if (rows[0].mark < rows[1].mark) {
        struct row t = rows[0];
        rows[0] = rows[1];
        rows[1] = t;
    }
    printf("%s %d\n", rows[0].name, rows[0].mark);
`,
        '',
        'struct row { const char *name; int mark; };\n\n',
      ),
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: main(prog`
    int total = 0;
    for (int x = 1; x <= 5; x++) {
        int y = x * 2;
        if (y % 2 == 1) total += y;
    }
    printf("%d\n", total);
`),
      line: [7, 6],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The `if` asks its question too late.',
      fix: main(prog`
    int total = 0;
    for (int x = 1; x <= 5; x++) {
        if (x % 2 == 1) total += x * 2;
    }
    printf("%d\n", total);
`),
      out: '18\n',
    },
    'never-runs': { none: true, instead: 'A loop runs right where it stands. In the other languages, a lazy line can stay silent. Switch the language to see it.' },
    'ask-twice': {
      code: main(
        prog`
    struct fib f = {0, 1};
    printf("%ld\n", fib_next(f));
    printf("%ld\n", fib_next(f));
`,
        '',
        prog`
struct fib { long a, b; };

long fib_next(struct fib f) {
    long now = f.a;
    f.a = f.b;
    f.b += now;
    return now;
}

`,
      ),
      line: [5, 14, 15],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'The function gets a copy of f and moves the copy on. Your own f stays at the start. Pass its address.',
      fix: main(
        prog`
    struct fib f = {0, 1};
    printf("%ld\n", fib_next(&f));
    printf("%ld\n", fib_next(&f));
`,
        '',
        FIB,
      ),
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: open('    int xs[] = {99, 5, 8};\n    int *it = xs;\n'),
      lines: ['    it++;', '    while (it != xs + {{3|2}}) {', '        printf("%d\\n", *it);', '        it++;'],
      after: '    }\n    return 0;\n}',
      out: '5\n8\n',
    },
    bill: {
      before: open('    int prices[] = {2, 5};\n    int amounts[] = {3, 4};\n'),
      lines: ['    int total = 0;', '    for (int i = 0; i < 2; i++) {', '        total += prices[i] * amounts[{{i|0}}];'],
      after: '    }\n    printf("%d\\n", total);\n    return 0;\n}',
      out: '26\n',
    },
    letters: {
      before: open('    const char *words[] = {"go", "rust", "c", "java"};\n', '#include <string.h>\n'),
      lines: ['    int total = 0;', '    for (int i = 0; i < 4; i++) {', '        int len = strlen(words[i]);', '        if (len {{> 2|< 2}}) {', '            total += {{len|1}};'],
      after: '        }\n    }\n    printf("%d\\n", total);\n    return 0;\n}',
      out: '8\n',
    },
    sevens: {
      before: open('    int found = 0;\n'),
      lines: ['    for (int n = 1; found < 3; n++) {', '        if (n % 7 {{== 0|!= 0}}) {', '            printf("%d\\n", n);', '            found++;'],
      after: '        }\n    }\n    return 0;\n}',
      free: [[2, 3]],
      out: '7\n14\n21\n',
    },
    down: {
      before: '#include <stdio.h>\n\n// Hands out *n, and remembers the next one.\nint down(int *n) {',
      lines: ['    int now = *n;', '    *n = now {{- 1|- 2}};', '    return now;'],
      after: '}\n\nint main(void) {\n    int n = 3;\n    for (int i = 0; i < 3; i++) printf("%d\\n", down(&n));\n    return 0;\n}',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: '`xs[i++]` means: take this one and move on. That is an iterator in one line.', starter: main(`${NUMS}\n    // your code here: one position for both loops\n    printf("%d\\n", n);\n`) },
    winners: { idiom: '`qsort` may swap equal rows. If their order matters, compare the old position too.', starter: main('    int n;\n    if (scanf("%d", &n) != 1) return 1;\n    struct row rows[50];             // n is at most 50\n    for (int i = 0; i < n; i++) scanf("%19s", rows[i].name);\n    for (int i = 0; i < n; i++) scanf("%d", &rows[i].mark);\n\n    // your code here: rows[i] = rows[j] copies a whole row\n    printf("%s\\n", rows[0].name);\n', '', 'struct row { char name[20]; int mark; };\n\n') },
    sale: { idiom: 'One loop with `continue` is the clear way in C. No second array is needed.', starter: main(`${NUMS}\n    // your code here\n    printf("%d\\n", n);\n`) },
    mirror: { idiom: '`for (…; found < k; x++)` stops by the count, not by x. That is quite normal.', starter: main('    int n, k;\n    if (scanf("%d %d", &n, &k) != 2) return 1;\n\n    // your code here\n    printf("%d\\n", n);\n') },
    turns: { idiom: 'State behind a pointer, one function to move it on: `strtok_r` and many others work so.', starter: main('    int a, b;\n    if (scanf("%d %d", &a, &b) != 2) return 1;\n\n    // your code here\n    printf("%d\\n", next(&a));\n', '', '// Hands out *x and moves it on. 0 can mean: it is over.\nint next(int *x) {\n    return *x;\n}\n\n') },
  },
  questions: {
    'it-pro-used': { code: 'int xs[] = {1, 2, 3};\nint *it = xs, *end = xs + 3;\nint a = 0, b = 0;\nwhile (it != end) a += *it++;\nwhile (it != end) b += *it++;\nprintf("%d %d\\n", a, b);', explain: 'The first loop walks the pointer to the end. The second finds it there, and adds nothing.' },
    'it-pro-over': { options: ['*it is 0', 'it == NULL', 'it == xs + n'], answer: 2, miss: ['Only a text ends with a zero. A row of numbers does not.', 'The pointer just walks on. It never turns into NULL.', ''], explain: '`xs + n` is one past the last item. You may compare with it, but not read from it.' },
    'it-com-read': { code: 'for (int x = 0; x < 5; x++) {\n    if (x % 2 == 0) continue;\n    printf("%d ", x * 10);\n}' },
    'it-pip-first': { code: 'for (int x = 1; x <= 4; x++) {\n    if (x % 2 == 0) continue;\n    printf("%d\\n", x * x);\n}', explain: 'A plain loop takes one number all the way before it takes the next. Lazy lines work the same way.' },
    'it-pip-asks': { code: 'int out[3];\nfor (int i = 0; i < 3; i++) {\n    int x = i + 1;\n    printf("%d\\n", x);\n    out[i] = x;\n}', answer: 0, miss: ['', 'Nothing stops the loop after the first round.', 'C has no lazy lines. A loop runs where it stands.'], explain: 'The loop runs at once, although nobody ever looks into `out`. A lazy line would have waited.' },
    'it-gen-call': { code: 'int g(void) {\n    printf("hi\\n");\n    return 1;\n}\n\nint main(void) {\n    int (*x)(void) = g;\n    return 0;\n}', explain: 'x only holds the address of the function. `x()` would call it and print hi.' },
    'it-gen-take': { code: 'for (int n = 1; ; n++) {\n    if (n > 3) break;\n    printf("%d ", n);\n}' },
  },
}
export default pack
