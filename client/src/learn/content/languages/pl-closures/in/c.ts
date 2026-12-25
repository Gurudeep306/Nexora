import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-fn-value': prog`
int add_step(int n) {
    return n + {=step};
}
int twice(int (*f)(int), int x) { // @call
    int once = f(x);             // @run1
    return f(once);              // @run2
}
// in main
int y = twice(add_step, x);      // @start
printf("%d\n", y);               // @done`,
    'pl-fn-lambda': prog`
int is_odd(int k) {
    return k % 2 != 0;
}
int count_if(int *xs, int n,
             int (*test)(int)) {
    int count = 0;
    for (int i = 0; i < n; i++)
        if (test(xs[i])) count++; // @test
    return count;
}
// in main
int odd = count_if(xs, n, is_odd); // @start
printf("%d\n", odd);             // @done`,
    'pl-fn-closure': prog`
counter make_counter(int start) {
    counter c = {start};         // @make
    return c;                    // @back
}
int next(counter *c) {
    return ++c->count;
}
// in main
counter a = make_counter({=start});
printf("%d\n", next(&a));        // @call1
printf("%d\n", next(&a));        // @call2
counter b = make_counter({=start}); // @second
printf("%d\n", next(&b));        // @call3,done`,
    'pl-fn-binding': prog`
struct note { int n; };
int show(struct note s) {
    return s.n;                  // @call
}
// in main
int n = {=n};                    // @start
struct note s = {n};             // @make
n = {=m};                        // @change
printf("%d\n", show(s));         // @done`,
    'pl-fn-pipeline': prog`
int total = 0;                   // @start
for (int i = 0; i < n; i++) {
    if (xs[i] % 2 != 0) continue; // @filter
    int square = xs[i] * xs[i];  // @map
    total += square;             // @reduce
}
printf("%d\n", total);           // @done`,
  },
  syntax: {
    values: [
      'int twice(',
      ['int (*f)(int)', 'a function that takes and gives an int'],
      ', int x) {\n    return ',
      ['f(f(x))', 'brackets: now it is called'],
      ';\n}\n\ntwice(',
      ['add_three', 'no brackets: the function itself'],
      ', 4);',
    ],
    lambdas: [
      'int ',
      ['is_odd', 'C always wants a name'],
      '(',
      ['int k', 'what it gets'],
      ') { return ',
      ['k % 2 != 0', 'what it hands back'],
      '; }\n\ncount_if(xs, n, ',
      ['is_odd', 'handed over by that name'],
      ');',
    ],
    capture: [
      'struct counter { ',
      ['int count;', 'what travels along'],
      ' };\n\nint next(',
      ['struct counter *c', 'the way to one counter'],
      ') {\n    return ',
      ['++c->count', 'changes the count in it'],
      ';\n}',
    ],
    binding: [
      'struct note a = ',
      ['{n}', 'a copy of the number, now'],
      ';\nint *b = ',
      ['&n', 'the way to n itself'],
      ';',
    ],
    higher: [
      'for (int i = 0; i < n; i++)\n    if (',
      ['xs[i] % 2 == 0', 'filter: who may pass'],
      ')\n        ',
      ['total +=', 'reduce: many become one'],
      ' ',
      ['xs[i] * xs[i]', 'map: what each one becomes'],
      ';',
    ],
  },
  bridge: {
    values: {
      code: prog`
int twice(int (*f)(int), int x) {
    return f(f(x));
}

twice(add_three, 4);`,
      rows: {
        type: { code: 'int (*f)(int)', look: 'int (*f)(int)' },
        hand: { code: 'twice(add_three, 4)', look: 'add_three' },
        run: { code: 'f(x)', look: 'f(x)' },
      },
    },
    lambdas: {
      code: prog`
int is_odd(int k) {
    return k % 2 != 0;
}

count_if(xs, n, is_odd);`,
      rows: {
        short: { none: true, instead: 'Write a named function above, and hand over the name.' },
        long: { none: true, instead: 'The same: a named function.' },
      },
    },
    capture: {
      code: prog`
struct counter { int count; };

int next(struct counter *c) {
    return ++c->count;
}`,
      rows: {
        carry: { none: true, instead: 'Put the variables in a struct and hand it over with every call.' },
        change: { code: '++c->count', look: 'c->count' },
      },
    },
    binding: {
      code: prog`
struct note s = {n};
n = 20;
printf("%d\n", show(s));`,
      rows: {
        what: { code: 'struct note s = {n};', look: '{n}', means: 'copies', note: 'The number from before.' },
        other: { code: 'struct note { int *n; };', look: 'int *n', note: 'Hold a pointer instead.' },
      },
    },
    higher: {
      code: prog`
int total = 0;
for (int i = 0; i < n; i++) {
    if (xs[i] % 2 == 0) {
        total += xs[i] * xs[i];
    }
}`,
      rows: {
        keep: { none: true, instead: 'An if in the loop.' },
        turn: { none: true, instead: 'Work it out in the loop.' },
        fold: { code: 'total += …', look: 'total +=' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
#include <stdio.h>

int doubled(int n) { return n * 2; }
int squared(int n) { return n * n; }

int main(void) {
    int (*todo[])(int) = {doubled, squared};
    for (int i = 0; i < 2; i++) {
        printf("%d\n", todo[i](5));
    }
    return 0;
}
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_length(const void *a, const void *b) {
    const char *s = *(const char *const *)a;
    const char *t = *(const char *const *)b;
    return (int)strlen(s) - (int)strlen(t);
}

int main(void) {
    const char *words[] = {"pear", "fig", "banana"};
    qsort(words, 3, sizeof words[0], by_length);
    printf("%s %s %s\n", words[0], words[1], words[2]);
    return 0;
}
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
#include <stdio.h>

struct counter { int count; };

int next(struct counter *c) {
    return ++c->count;
}

int main(void) {
    struct counter a = {0}, b = {0};
    printf("%d\n", next(&a));
    printf("%d\n", next(&a));
    printf("%d\n", next(&b));
    return 0;
}
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
#include <stdio.h>

struct note { int k; };

int show(struct note s) { return s.k; }

int main(void) {
    struct note notes[3];
    for (int k = 0; k < 3; k++) {
        notes[k] = (struct note){k};
    }
    for (int i = 0; i < 3; i++) {
        printf("%d\n", show(notes[i]));
    }
    return 0;
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
#include <stdio.h>

int main(void) {
    int xs[] = {1, 2, 3, 4};
    int total = 0;
    for (int i = 0; i < 4; i++) {
        if (xs[i] % 2 == 0) {
            total += xs[i] * xs[i];
        }
    }
    printf("%d\n", total);
    return 0;
}
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int main(void) {
    int *f(int) = add_three;
    printf("%d\n", f(7));
    return 0;
}
`,
      kind: 'compile',
      line: 6,
      shows: 'error: function ‘f’ is initialized like a variable',
      match: 'is initialized like a variable',
      why: 'Without brackets around *f this declares a function that hands back a pointer. int (*f)(int) is a pointer to a function.',
      fix: prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int main(void) {
    int (*f)(int) = add_three;
    printf("%d\n", f(7));
    return 0;
}
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
#include <stdio.h>

int doubled(int k) { return k * 2; }

int apply(int (*f)(int), int x) { return f(x); }

int main(void) {
    printf("%d\n", apply(doubled(), 4));
    return 0;
}
`,
      kind: 'compile',
      line: 8,
      shows: 'error: too few arguments to function ‘doubled’',
      match: 'too few arguments to function',
      why: 'doubled() calls it here and now, without its number. apply wants the function itself.',
      fix: prog`
#include <stdio.h>

int doubled(int k) { return k * 2; }

int apply(int (*f)(int), int x) { return f(x); }

int main(void) {
    printf("%d\n", apply(doubled, 4));
    return 0;
}
`,
      out: '8\n',
    },
    capture: {
      code: prog`
#include <stdio.h>

struct counter { int count; };

int next(struct counter c) {
    return ++c.count;
}

int main(void) {
    struct counter a = {0};
    printf("%d\n", next(a));
    printf("%d\n", next(a));
    return 0;
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '1\n1\n',
      why: 'next got a copy of the struct and counted in the copy. Hand over its address.',
      fix: prog`
#include <stdio.h>

struct counter { int count; };

int next(struct counter *c) {
    return ++c->count;
}

int main(void) {
    struct counter a = {0};
    printf("%d\n", next(&a));
    printf("%d\n", next(&a));
    return 0;
}
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
#include <stdio.h>

int main(void) {
    int *notes[3];
    int k;
    for (k = 0; k < 3; k++) {
        notes[k] = &k;
    }
    for (int i = 0; i < 3; i++) {
        printf("%d\n", *notes[i]);
    }
    return 0;
}
`,
      kind: 'wrong',
      line: 7,
      shows: '3\n3\n3\n',
      why: 'All three hold the address of one k, and at the end it is 3. Store the number.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int notes[3];
    int k;
    for (k = 0; k < 3; k++) {
        notes[k] = k;
    }
    for (int i = 0; i < 3; i++) {
        printf("%d\n", notes[i]);
    }
    return 0;
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
#include <stdio.h>

int main(void) {
    int xs[] = {2, 2};
    int product = 0;
    for (int i = 0; i < 2; i++) {
        product *= xs[i];
    }
    printf("%d\n", product);
    return 0;
}
`,
      kind: 'wrong',
      line: 5,
      shows: '0\n',
      why: 'Anything times 0 is 0. A product starts at 1, a sum at 0.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int xs[] = {2, 2};
    int product = 1;
    for (int i = 0; i < 2; i++) {
        product *= xs[i];
    }
    printf("%d\n", product);
    return 0;
}
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      before: prog`
#include <stdio.h>

struct adder { int n; };
`,
      lines: [
        'int add(struct adder a, int x) {',
        '    return x + {{a.n|a|n}};',
        '}',
        'int main(void) {',
        '    struct adder add5 = {5};',
        '    printf("%d\\n", add(add5, 10));',
      ],
      after: prog`
    return 0;
}
`,
      out: '15\n',
      free: [[3, 4]],
    },
    pipe: {
      before: prog`
#include <stdio.h>

int main(void) {
    int xs[] = {1, 2, 3, 4};
`,
      lines: ['    for (int i = 0; i < 4; i++) {', '        if (xs[i] {{% 2 == 0|% 2 != 0|> 2}}) continue;', '        int out = xs[i] * 10;', '        printf("%d\\n", out);', '    }'],
      after: '    return 0;\n}',
      out: '10\n30\n',
      free: [[1, 2]],
    },
  },
  makes: {
    times: {
      starter: prog`
#include <stdio.h>

int add_three(int n) { return n + 3; }

int apply_times(int (*f)(int), int n, int x) {
    if (n > 0) x = f(x);
    return x;
}

int main(void) {
    int n, x;
    if (scanf("%d %d", &n, &x) != 2) return 1;
    printf("%d\n", apply_times(add_three, n, x));
    return 0;
}
`,
      idiom: 'A `typedef int step(int);` makes such parameters easier to read: `step *f`.',
    },
    big: {
      starter: prog`
#include <stdio.h>

int is_big(int k) { return k > 0; }

int count_if(const int *xs, int n, int (*test)(int)) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (test(xs[i])) count++;
    }
    return count;
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    printf("%d\n", count_if(xs, n, is_big));
    return 0;
}
`,
      idiom: 'A name that says it all: `is_big` reads better than a comment.',
    },
    running: {
      starter: prog`
#include <stdio.h>

struct total { int sum; };

int add(struct total t, int x) {
    t.sum += x;
    return t.sum;
}

int main(void) {
    struct total t = {0};
    int x;
    while (scanf("%d", &x) == 1) {
        printf("%d\n", add(t, x));
    }
    return 0;
}
`,
      idiom: 'A struct and its functions, passed by address, is how C keeps state without globals.',
    },
    table: {
      starter: prog`
#include <stdio.h>

struct times { const int *k; };

int apply(struct times t, int x) { return x * *t.k; }

int main(void) {
    int x, k;
    if (scanf("%d", &x) != 1) return 1;
    struct times all[3];
    for (k = 1; k <= 3; k++) all[k - 1].k = &k;
    for (int i = 0; i < 3; i++) printf("%d\n", apply(all[i], x));
    return 0;
}
`,
      idiom: 'A struct literal says the same in one line: `all[k - 1] = (struct times){k};`',
    },
    evens: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int x, total = 0;
    while (scanf("%d", &x) == 1) {
        total += x * x;
    }
    printf("%d\n", total);
    return 0;
}
`,
      idiom: 'One loop with an `if` is the C way, and it is fast.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
int doubled(int n) {
    return n * 2;
}

int apply(
    int (*f)(int), int x
) {
    return f(x) + 1;
}

printf("%d\n",
    apply(doubled, 6));` },
    'cl-cap-out': { code: prog`
struct adder { int n; };

int add(struct adder a, int x) {
    return x + a.n;
}

struct adder a = {7}, b = {1};
printf("%d\n",
    add(a, 10) + add(b, 10));` },
    'cl-lam-js': { answer: 2, explain: 'C has no functions without a name. You write a named one and hand that over.' },
    'cl-bind-js': { answer: 0, explain: 'The struct holds a copy of the number from before.' },
    'cl-hof-lazy': { answer: 1, explain: 'There is nothing lazy in C: a loop runs where it stands.' },
    'cl-val-type': { options: ['`int apply(int (*f)(int), int x)`', '`int apply(int f, int x)`', '`int apply(f(int), int x)`'], answer: 0, miss: ['', 'Then f is a number, and a number cannot be called.', 'f needs a type for what it gives back.'], explain: 'Read it from the name outwards: f is a pointer to a function that takes an int and gives an int.' },
    'cl-lam-syntax': { prompt: 'C has no functions without a name. Which one can you write above main and hand over as `doubled`?', options: ['`int doubled(int k) { k * 2; }`', '`int doubled = k * 2;`', '`int doubled(int k) { return k * 2; }`'], answer: 2, miss: ['It works the number out and throws it away. return is missing.', 'That is a variable, not a function.', ''], explain: 'A named function, handed over by its name.' },
    'cl-lam-fill': { code: prog`
int above_four(int k) {
    return k > 4;
}

count_if(xs, 4, above_four);` },
    'cl-cap-nonlocal': { options: ['The count is never handed back', 'Every call sets the count back to 0', 'next gets a copy of the counter', 'The count starts at 0 instead of 1'], miss: ['It is: that is the 1 you see.', '', 'It gets the address, so it works on the counter itself.', 'Then the numbers would start one higher, and still not grow.'], explain: 'The count goes back to 0 before it goes up. Set it once, where the counter is made.', code: prog`
struct counter { int count; };

int next(struct counter *c) {
    c->count = 0;
    return ++c->count;
}` },
    'cl-cap-java': { prompt: '`make_counter` has returned a struct, and its frame is gone. Where is the count now?', options: ['Gone, with the frame', 'In the struct that the caller got', 'In a global variable', 'Inside the function next'], miss: ['The struct was handed back before the frame went.', '', 'Nothing here is global.', 'next keeps nothing. It gets the counter anew in every call.'], explain: 'C has no closures. The caller keeps the struct and hands it over with every call.' },
    'cl-bind-py': { explain: 'Each struct got a copy of k in its own round.', code: prog`
struct note { int k; };

int show(struct note s) {
    return s.k;
}

struct note fs[4];
for (int k = 0; k < 4; k++) {
    fs[k].k = k;
}
printf("%d %d\n",
    show(fs[0]), show(fs[3]));` },
    'cl-bind-cpp': { accept: ['10 20'], explain: 'a got a copy of the 10. b has the address of n, and 20 is there by then.', code: prog`
int n = 10;
int a = n;
int *b = &n;
n = 20;
printf("%d %d\n", a, *b);` },
  },
}
export default pack
