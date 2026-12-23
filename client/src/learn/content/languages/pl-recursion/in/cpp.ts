import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-rec-fact': prog`
int fact(int n) {
    if (n <= 1) return 1;        // @base
    int rest = fact(n - 1);      // @call,ret
    return n * rest;             // @give
}
// in main
std::cout << fact({=n});         // @start,done`,
    'pl-rec-sum': prog`
int total(std::span<int> xs) {
    if (xs.empty()) return 0;    // @base
    int rest = total(            // @call,ret
        xs.subspan(1));
    return xs[0] + rest;         // @give
}
// in main
std::cout << total(xs);          // @start,done`,
    'pl-rec-order': prog`
void steps(int n) {
    if (n == 0) return;          // @base
    std::cout << "down "         // @before
              << n << "\n";
    steps(n - 1);
    std::cout << "up "           // @after
              << n << "\n";
}
steps({=n});                     // @start,done`,
    'pl-rec-fib': prog`
int fib(int n) {
    if (n < 2) return n;         // @base
    return fib(n - 1)            // @call
         + fib(n - 2);           // @ret
}
// in main
std::cout << fib({=n});          // @start,done`,
    'pl-rec-depth': prog`
int up_to(int n) {
    if (n == 0) return 0;        // @base
    return n + up_to(n - 1);     // @call,full
}

int total = 0;                   // @loop
for (int k = 1; k <= {=n}; k++)
    total += k;                  // @add
std::cout << total;              // @done`,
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
      ['xs.subspan(1)', 'everything but the first, not copied'],
      ');',
    ],
    order: [
      ['std::cout << "down " << n << "\\n";', 'runs on the way down'],
      '\n',
      ['steps(n - 1);', 'everything smaller happens here'],
      '\n',
      ['std::cout << "up " << n << "\\n";', 'runs on the way back up'],
    ],
    tree: [
      'if (',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ') return n;\nreturn ',
      ['fib(n - 1)', 'one whole branch of the tree'],
      ' + ',
      ['fib(n - 2)', 'the other branch'],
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
        types: { code: 'int fact(int n)', look: 'int fact(int n)', note: 'auto as the return type needs a finished return above the call.' },
      },
    },
    thinking: {
      code: prog`
int total(std::span<const int> xs) {
    if (xs.empty()) {
        return 0;
    }
    return xs[0] + total(xs.subspan(1));
}`,
      rows: {
        empty: { code: 'xs.empty()', look: 'xs.empty()' },
        rest: { code: 'xs.subspan(1)', look: 'xs.subspan(1)', means: 'shares', note: 'A view: nothing is copied.' },
      },
    },
    order: {
      code: prog`
void steps(int n) {
    if (n == 0) return;
    std::cout << n << " ";
    steps(n - 1);
    std::cout << n << " ";
}`,
      rows: {
        early: { code: 'return;', look: 'return;' },
        line: { code: 'std::cout << n << " ";', look: 'std::cout' },
      },
    },
    tree: {
      code: prog`
std::vector<long long> memo(91);

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = fib(n - 1) + fib(n - 2);
}`,
      rows: {
        keep: { code: 'std::vector<long long> memo(91);', look: 'list', note: 'It starts full of zeros.' },
        seen: { code: 'if (memo[n] != 0)', look: 'memo[n]' },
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
#include <iostream>

int up_to(int n) {
    if (n == 0) return 0;
    return n + up_to(n - 1);
}

int main() {
    std::cout << up_to(4) << "\n";
}
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
#include <iostream>

int digit_sum(int n) {
    if (n < 10) return n;
    return n % 10 + digit_sum(n / 10);
}

int main() {
    std::cout << digit_sum(508) << "\n";
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
#include <iostream>

void show(int n) {
    if (n == 0) return;
    show(n - 1);
    std::cout << n << "\n";
}

int main() {
    show(3);
}
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
#include <iostream>

int calls(int n) {
    if (n < 2) return 1;
    return 1 + calls(n - 1) + calls(n - 2);
}

int main() {
    std::cout << calls(5) << "\n";
}
`,
      out: '15\n',
    },
    limits: {
      code: prog`
#include <iostream>

int halvings(int n) {
    if (n <= 1) return 0;
    return 1 + halvings(n / 2);
}

int main() {
    std::cout << halvings(1000000) << "\n";
}
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
#include <iostream>

int fact(int n) {
    if (n == 0) return 0;
    return n * fact(n - 1);
}

int main() {
    std::cout << fact(4) << "\n";
}
`,
      kind: 'wrong',
      line: 4,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
#include <iostream>

int fact(int n) {
    if (n == 0) return 1;
    return n * fact(n - 1);
}

int main() {
    std::cout << fact(4) << "\n";
}
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
#include <iostream>

int digit_sum(int n) {
    if (n < 10) return n;
    digit_sum(n / 10);
    return n % 10;
}

int main() {
    std::cout << digit_sum(508) << "\n";
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
#include <iostream>

int digit_sum(int n) {
    if (n < 10) return n;
    return n % 10 + digit_sum(n / 10);
}

int main() {
    std::cout << digit_sum(508) << "\n";
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
#include <iostream>

void countdown(int n) {
    if (n == 0) return;
    countdown(n - 1);
    std::cout << n << "\n";
}

int main() {
    countdown(3);
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
#include <iostream>

void countdown(int n) {
    if (n == 0) return;
    std::cout << n << "\n";
    countdown(n - 1);
}

int main() {
    countdown(3);
}
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
#include <iostream>
#include <vector>

int calls = 0;

int fib(int n) {
    std::vector<int> memo(21);
    calls++;
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}

int main() {
    std::cout << fib(20) << "\n";
    std::cout << calls << " calls\n";
}
`,
      kind: 'wrong',
      line: 7,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
#include <iostream>
#include <vector>

int calls = 0;
std::vector<int> memo(21);

int fib(int n) {
    calls++;
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}

int main() {
    std::cout << fib(20) << "\n";
    std::cout << calls << " calls\n";
}
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
#include <iostream>

int pairs(int n) {
    if (n == 0) return 0;
    return 1 + pairs(n - 2);
}

int main() {
    std::cout << pairs(7) << "\n";
}
`,
      kind: 'runtime',
      line: 4,
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
#include <iostream>

int pairs(int n) {
    if (n < 2) return 0;
    return 1 + pairs(n - 2);
}

int main() {
    std::cout << pairs(7) << "\n";
}
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      before: prog`
#include <iostream>
`,
      lines: [
        'int gcd(int a, int b) {',
        '    if (b == 0) return a;',
        '    return gcd({{b, a % b|b % a, a|a, a % b}});',
        '}',
      ],
      after: prog`
int main() {
    std::cout << gcd(12, 18) << "\n";
}
`,
      out: '6\n',
    },
    binary: {
      before: prog`
#include <iostream>
`,
      lines: [
        'void binary(int n) {',
        '    if (n >= 2) binary({{n / 2|n - 1|n % 2}});',
        '    std::cout << n % 2;',
        '}',
      ],
      after: prog`
int main() {
    binary(6);
    std::cout << "\n";
}
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
#include <iostream>

int power(int b, int e) {
    if (e == 0) return 1;
    return b;
}

int main() {
    int b, e;
    std::cin >> b >> e;
    std::cout << power(b, e) << "\n";
}
`,
      idiom: '`std::pow` works in floating point. For whole numbers, your own function is exact.',
    },
    digits: {
      starter: prog`
#include <iostream>

int digits(int n) {
    if (n < 10) return 1;
    return digits(n / 10);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << digits(n) << "\n";
}
`,
      idiom: '`std::to_string(n).size()` is the short way.',
    },
    there: {
      starter: prog`
#include <iostream>

void there_and_back(int n) {
    std::cout << n << "\n";
    if (n == 1) return;
    there_and_back(n - 1);
}

int main() {
    int n;
    std::cin >> n;
    there_and_back(n);
}
`,
      idiom: 'Two loops do it as well. For lists and trees, the way back is free.',
    },
    climb: {
      starter: prog`
#include <iostream>

int climb(int n) {
    if (n <= 1) return 1;
    return climb(n - 1);
}

int main() {
    int n;
    std::cin >> n;
    std::cout << climb(n) << "\n";
}
`,
      idiom: 'For n = 40 this is slow. Two variables in a loop answer at once.',
    },
    loop: {
      starter: prog`
#include <iostream>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    total += n;
    return total;
}

int main() {
    long long n;
    std::cin >> n;
    std::cout << up_to(n) << "\n";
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
    std::cout << n << " ";
}

p(4);` },
    'rc-bas-out': { code: prog`
int f(int n) {
    if (n == 0) return 0;
    return 2 + f(n - 1);
}` },
    'rc-lim-python': { answer: 0, explain: 'C++ does not check. The system kills the program: `Segmentation fault`.' },
    'rc-lim-match': { explain: 'Too many waiting calls ran past the end of the stack. C++ says no more than this. A bad pointer gives the same words.', code: prog`
Segmentation fault (core dumped)` },
  },
}
export default pack
