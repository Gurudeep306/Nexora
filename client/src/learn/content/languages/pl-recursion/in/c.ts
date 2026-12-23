import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-rec-fact': prog`
int fact(int n) {
    if (n <= 1) return 1;        // @base
    int rest = fact(n - 1);      // @call,ret
    return n * rest;             // @give
}
// in main
printf("%d\n", fact({=n}));      // @start,done`,
    'pl-rec-sum': prog`
int total(const int *xs, int n) {
    if (n == 0) return 0;        // @base
    int rest = total(            // @call,ret
        xs + 1, n - 1);
    return xs[0] + rest;         // @give
}
// in main
printf("%d\n", total(xs, n));    // @start,done`,
    'pl-rec-order': prog`
void steps(int n) {
    if (n == 0) return;          // @base
    printf("down %d\n", n);      // @before
    steps(n - 1);
    printf("up %d\n", n);        // @after
}
steps({=n});                     // @start,done`,
    'pl-rec-fib': prog`
int fib(int n) {
    if (n < 2) return n;         // @base
    return fib(n - 1)            // @call
         + fib(n - 2);           // @ret
}
// in main
printf("%d\n", fib({=n}));       // @start,done`,
    'pl-rec-depth': prog`
int up_to(int n) {
    if (n == 0) return 0;        // @base
    return n + up_to(n - 1);     // @call,full
}

int total = 0;                   // @loop
for (int k = 1; k <= {=n}; k++)
    total += k;                  // @add
printf("%d\n", total);           // @done`,
  },
  syntax: {
    basics: [
      'int fact(int n) {\n    ',
      ['if (n <= 1) return 1;', 'the smallest problem, answered at once'],
      '\n    return ',
      ['n *', 'this call\'s own small part'],
      ' ',
      ['fact(n - 1)', 'the same question, one step smaller'],
      ';\n}',
    ],
    thinking: [
      'return ',
      ['xs[0]', 'the first number'],
      ' + total(',
      ['xs + 1', 'starts one number later'],
      ', ',
      ['n - 1', 'one number fewer'],
      ');',
    ],
    order: [
      ['printf("down %d\\n", n);', 'runs on the way down'],
      '\n',
      ['steps(n - 1);', 'everything smaller happens here'],
      '\n',
      ['printf("up %d\\n", n);', 'runs on the way back up'],
    ],
    tree: [
      'if (',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ') return n;\nreturn ',
      ['fib(n - 1)', 'runs to its very end first'],
      ' + ',
      ['fib(n - 2)', 'starts only after that'],
      ';',
    ],
    limits: [
      'int ',
      ['total = 0', 'one box, instead of one per call'],
      ';\nfor (int k = 1; ',
      ['k <= n', 'the end takes the base case\'s place'],
      '; k++)\n    ',
      ['total += k;', 'the waiting work, done at once'],
    ],
  },
  bridge: {
    basics: {
      code: prog`
int fact(int n) {
    if (n <= 1) {
        return 1;
    }
    return n * fact(n - 1);
}`,
      rows: {
        stop: { code: 'if (n <= 1) return 1;', look: 'if (…) return' },
        call: { code: 'fact(n - 1)', look: 'fact(n - 1)' },
        types: { code: 'int fact(int n)', look: 'int fact(int n)' },
      },
    },
    thinking: {
      code: prog`
int total(const int *xs, int n) {
    if (n == 0) {
        return 0;
    }
    return xs[0] + total(xs + 1, n - 1);
}`,
      rows: {
        empty: { code: 'n == 0', look: 'n == 0', note: 'The length travels along.' },
        rest: { code: 'xs + 1, n - 1', look: 'xs + 1', means: 'shares', note: 'The same numbers, seen from the second one.' },
      },
    },
    order: {
      code: prog`
void steps(int n) {
    if (n == 0) return;
    printf("%d ", n);
    steps(n - 1);
    printf("%d ", n);
}`,
      rows: {
        early: { code: 'return;', look: 'return;' },
        line: { code: 'printf("%d ", n);', look: 'printf' },
      },
    },
    tree: {
      code: prog`
long long memo[91];

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n]) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}`,
      rows: {
        keep: { code: 'long long memo[91];', look: 'list', note: 'Outside every function it starts full of zeros.' },
        seen: { code: 'if (memo[n])', look: 'memo[n]' },
      },
    },
    limits: {
      code: prog`
int total = 0;
for (int k = 1; k <= n; k++) {
    total += k;
}`,
      rows: {
        full: { code: 'Segmentation fault', look: 'Segmentation fault', means: 'killed', note: 'The program is killed. The stack is 8 MB on most Linux systems.' },
        loop: { code: 'for (int k = 1; k <= n; k++)', look: 'for (int k = 1; …)' },
      },
    },
  },
  labs: {
    basics: {
      code: prog`
#include <stdio.h>

int up_to(int n) {
    if (n == 0) return 0;
    return n + up_to(n - 1);
}

int main(void) {
    printf("%d\n", up_to(4));
    return 0;
}
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
#include <stdio.h>

int digit_sum(int n) {
    if (n < 10) return n;
    return n % 10 + digit_sum(n / 10);
}

int main(void) {
    printf("%d\n", digit_sum(508));
    return 0;
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
#include <stdio.h>

void show(int n) {
    if (n == 0) return;
    show(n - 1);
    printf("%d\n", n);
}

int main(void) {
    show(3);
    return 0;
}
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
#include <stdio.h>

int calls(int n) {
    if (n < 2) return 1;
    return 1 + calls(n - 1) + calls(n - 2);
}

int main(void) {
    printf("%d\n", calls(5));
    return 0;
}
`,
      out: '15\n',
    },
    limits: {
      code: prog`
#include <stdio.h>

int halvings(int n) {
    if (n <= 1) return 0;
    return 1 + halvings(n / 2);
}

int main(void) {
    printf("%d\n", halvings(1000000));
    return 0;
}
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
#include <stdio.h>

int fact(int n) {
    if (n == 0) return 0;
    return n * fact(n - 1);
}

int main(void) {
    printf("%d\n", fact(4));
    return 0;
}
`,
      kind: 'wrong',
      line: 4,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
#include <stdio.h>

int fact(int n) {
    if (n == 0) return 1;
    return n * fact(n - 1);
}

int main(void) {
    printf("%d\n", fact(4));
    return 0;
}
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
#include <stdio.h>

int digit_sum(int n) {
    if (n < 10) return n;
    digit_sum(n / 10);
    return n % 10;
}

int main(void) {
    printf("%d\n", digit_sum(508));
    return 0;
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
#include <stdio.h>

int digit_sum(int n) {
    if (n < 10) return n;
    return n % 10 + digit_sum(n / 10);
}

int main(void) {
    printf("%d\n", digit_sum(508));
    return 0;
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
#include <stdio.h>

void countdown(int n) {
    if (n == 0) return;
    countdown(n - 1);
    printf("%d\n", n);
}

int main(void) {
    countdown(3);
    return 0;
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
#include <stdio.h>

void countdown(int n) {
    if (n == 0) return;
    printf("%d\n", n);
    countdown(n - 1);
}

int main(void) {
    countdown(3);
    return 0;
}
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
#include <stdio.h>

int calls = 0;

int fib(int n) {
    int memo[21] = {0};
    calls++;
    if (n < 2) return n;
    if (memo[n]) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}

int main(void) {
    printf("%d\n", fib(20));
    printf("%d calls\n", calls);
    return 0;
}
`,
      kind: 'wrong',
      line: 6,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
#include <stdio.h>

int calls = 0;
int memo[21];

int fib(int n) {
    calls++;
    if (n < 2) return n;
    if (memo[n]) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}

int main(void) {
    printf("%d\n", fib(20));
    printf("%d calls\n", calls);
    return 0;
}
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
#include <stdio.h>

int pairs(int n) {
    if (n == 0) return 0;
    return 1 + pairs(n - 2);
}

int main(void) {
    printf("%d\n", pairs(7));
    return 0;
}
`,
      kind: 'runtime',
      line: 4,
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
#include <stdio.h>

int pairs(int n) {
    if (n < 2) return 0;
    return 1 + pairs(n - 2);
}

int main(void) {
    printf("%d\n", pairs(7));
    return 0;
}
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      before: prog`
#include <stdio.h>
`,
      lines: [
        'int gcd(int a, int b) {',
        '    if (b == 0) return a;',
        '    return gcd({{b, a % b|b % a, a|a, a % b}});',
        '}',
      ],
      after: prog`
int main(void) {
    printf("%d\n", gcd(12, 18));
    return 0;
}
`,
      out: '6\n',
    },
    binary: {
      before: prog`
#include <stdio.h>
`,
      lines: [
        'void binary(int n) {',
        '    if (n >= 2) binary({{n / 2|n - 1|n % 2}});',
        '    printf("%d", n % 2);',
        '}',
      ],
      after: prog`
int main(void) {
    binary(6);
    printf("\n");
    return 0;
}
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
#include <stdio.h>

int power(int b, int e) {
    if (e == 0) return 1;
    return b;
}

int main(void) {
    int b, e;
    if (scanf("%d %d", &b, &e) != 2) return 1;
    printf("%d\n", power(b, e));
    return 0;
}
`,
      idiom: '`pow` works in floating point. For whole numbers people write their own, like this one.',
    },
    digits: {
      starter: prog`
#include <stdio.h>

int digits(int n) {
    if (n < 10) return 1;
    return digits(n / 10);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", digits(n));
    return 0;
}
`,
      idiom: '`snprintf(NULL, 0, "%d", n)` tells you how many characters a number takes.',
    },
    there: {
      starter: prog`
#include <stdio.h>

void there_and_back(int n) {
    printf("%d\n", n);
    if (n == 1) return;
    there_and_back(n - 1);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    there_and_back(n);
    return 0;
}
`,
      idiom: 'Two loops do it as well. For lists and trees, the way back is free.',
    },
    climb: {
      starter: prog`
#include <stdio.h>

int climb(int n) {
    if (n <= 1) return 1;
    return climb(n - 1);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", climb(n));
    return 0;
}
`,
      idiom: 'For n = 40 this is slow. Two variables in a loop answer at once.',
    },
    loop: {
      starter: prog`
#include <stdio.h>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    total += n;
    return total;
}

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 1;
    printf("%lld\n", up_to(n));
    return 0;
}
`,
      idiom: '`n * (n + 1) / 2` needs no loop at all.',
    },
  },
  questions: {
    'rc-ord-out': { code: prog`
void p(int n) {
    if (n == 0) return;
    p(n - 1);
    printf("%d ", n);
}

p(4);` },
    'rc-bas-out': { code: prog`
int f(int n) {
    if (n == 0) return 0;
    return 2 + f(n - 1);
}` },
    'rc-lim-python': { answer: 0, explain: 'C does not check. The system kills the program: `Segmentation fault`.' },
    'rc-lim-match': { explain: 'Too many waiting calls ran past the end of the stack. C says no more than this. A bad pointer gives the same words.', code: prog`
Segmentation fault (core dumped)` },
  },
}
export default pack
