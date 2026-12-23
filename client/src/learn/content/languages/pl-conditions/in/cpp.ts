import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions, in C++. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cond-question': prog`
std::cin >> marks;              // @start
bool passed = marks >= 40;      // @ask,answer,store
`,
    'pl-cond-range': prog`
bool ok = 3 <= x                // @start,low,out
       && x <= 7;               // @high,both,!out
`,
    'pl-cond-leap': prog`
bool leap = (y % 4 == 0         // @start,d4,skip100
         && y % 100 != 0)       // @d100,and,skip400,!skip100
         || y % 400 == 0;       // @d400,done,!skip400
`,
    'pl-cond-short': prog`
bool big = x != 0               // @start,left,skip,off,done
        && 10 / x >= 2;         // @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
bool left1 = !(a && b);         // @start1,row1
bool right1 = !a || !b;         // @row1,same1
bool left2 = !(a || b);         // @start2,row2
bool right2 = !a && !b;         // @row2,same2
`,
    'pl-cond-truthy': prog`
bool truth = value;             // @start,test,done
`,
  },
  syntax: {
    store: [['bool', 'the type: true or false'], ' ', ['passed', 'the name of the box'], ' ', ['=', 'stores what is on its right'], ' ', ['marks >= 40', 'a question; its answer is true or false'], ';'],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['==', 'equal'], '   ', ['!=', 'not equal']],
    range: [['3 <= x', 'first question: is x at least 3?'], ' ', ['&&', 'and: both answers must be true'], ' ', ['x <= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat || sun', 'or: true when at least one is'], ') ', ['&&', 'and: true when both sides are'], ' ', ['!exam', 'not: turns true into false, false into true']],
    guard: [['x != 0', 'the guard, always checked first'], ' ', ['&&', 'stops here when the guard is false'], ' ', ['10 / x >= 2', 'runs only when dividing is safe']],
    empty: ['bool typed = ', ['!', 'not: turns the answer round'], ['name', 'the text to test'], ['.empty()', 'true when there is nothing in it'], ';'],
  },
  bridge: {
    store: {
      code: prog`
bool passed = marks >= 40;
std::cout << passed << "\n";`,
      rows: {
        name: { code: 'bool passed = …', look: 'bool x =' },
        prints: { code: '1', look: '1', note: 'Send std::boolalpha first to print true.' },
      },
    },
    range: {
      code: 'bool ok = 3 <= x && x <= 7;',
      rows: {
        both: { code: '3 <= x && x <= 7', look: '&&' },
        chain: { code: '3 <= x <= 7', look: 'chain', means: 'always', note: 'Compiles, but is always true: it compares 0 or 1 with 7.' },
        equal: { code: 'x == 9', look: '==' },
      },
    },
    logic: {
      code: 'bool free = (sat || sun) && !exam;',
      rows: {
        and: { code: 'sat && sun', look: '&&' },
        or: { code: 'sat || sun', look: '||' },
        not: { code: '!exam', look: '!' },
      },
    },
    guard: {
      code: 'bool big = x != 0 && 10 / x >= 2;',
      rows: {
        stop: { code: 'a && b', look: '&&' },
        fallback: { none: true, instead: 'Text can\'t stand beside ||. Use name.empty() ? "guest" : name.' },
      },
    },
    empty: {
      code: 'bool typed = !name.empty();',
      rows: {
        number: { code: 'if (count)', look: 'if (count)', note: '0 is false, every other number is true.' },
        text: { code: '!name.empty()', look: '!empty()' },
        list: { none: true, instead: "A vector can't be a condition. Ask !cart.empty()." },
      },
    },
  },
  labs: {
    store: {
      code: prog`
#include <iostream>

int main() {
    int marks = 72;
    bool passed = marks >= 40;
    bool topper = marks > 90;
    std::cout << std::boolalpha;   // print words, not 1 and 0
    std::cout << passed << "\n";
    std::cout << topper << "\n";
}
`,
      out: 'true\nfalse\n',
      ask: { why: '72 is at least 40 but not above 90. Without std::boolalpha the same answers print as 1 and 0.' },
    },
    edges: {
      code: prog`
#include <iostream>

int main() {
    int x = 10;
    std::cout << std::boolalpha;
    std::cout << (x < 10) << "\n";
    std::cout << (x <= 10) << "\n";
    std::cout << (x != 10) << "\n";
}
`,
      out: 'false\ntrue\nfalse\n',
    },
    not: {
      code: prog`
#include <iostream>

int main() {
    bool rain = false;
    bool cold = false;
    std::cout << std::boolalpha;
    std::cout << (!rain && cold) << "\n";
    std::cout << (!(rain && cold)) << "\n";
}
`,
      out: 'false\ntrue\n',
    },
    guard: {
      code: prog`
#include <iostream>

int main() {
    int x = 0;
    std::cout << std::boolalpha;
    std::cout << (x != 0 && 10 / x >= 2) << "\n";
    std::cout << "still running\n";
}
`,
      out: 'false\nstill running\n',
    },
    truthy: {
      code: prog`
#include <iostream>

int main() {
    int zero = 0;
    int minus = -1;
    bool a = zero;
    bool b = minus;
    std::cout << std::boolalpha;
    std::cout << a << "\n";
    std::cout << b << "\n";
}
`,
      out: 'false\ntrue\n',
      ask: { options: ['`false`, then `false`', '`true`, then `false`', '`false`, then `true`', '`0`, then `-1`'], miss: ['-1 is not zero, so it counts as true.', 'It is the other way round: zero is the false one.', '', 'A bool keeps only true or false. The -1 is gone.'], why: 'Zero is false. Every other number, negative ones too, is true.' },
    },
  },
  breaks: {
    spelling: {
      kind: 'compile',
      line: 4,
      code: prog`
#include <iostream>

int main() {
    bool passed = True;
    std::cout << passed << "\n";
}
`,
      shows: prog`
main.cpp: In function ‘int main()’:
main.cpp:4:19: error: ‘True’ was not declared in this scope
    4 |     bool passed = True;
      |                   ^~~~`,
      match: 'error: ‘True’ was not declared in this scope',
      why: 'C++ spells them true and false, all small letters.',
      fix: prog`
#include <iostream>

int main() {
    bool passed = true;
    std::cout << passed << "\n";
}
`,
      out: '1\n',
    },
    assign: {
      kind: 'wrong',
      line: 5,
      code: prog`
#include <iostream>

int main() {
    int x = 3;
    bool same = (x = 5);
    std::cout << std::boolalpha << same << "\n";
    std::cout << "x is " << x << "\n";
}
`,
      shows: 'true\nx is 5\n',
      why: 'One = stores 5 in x, and 5 counts as true. Two == ask.',
      fix: prog`
#include <iostream>

int main() {
    int x = 3;
    bool same = (x == 5);
    std::cout << std::boolalpha << same << "\n";
    std::cout << "x is " << x << "\n";
}
`,
      out: 'false\nx is 3\n',
    },
    either: {
      kind: 'wrong',
      line: 5,
      code: prog`
#include <iostream>

int main() {
    int day = 2;
    bool weekend = day == 6 || 7;
    std::cout << std::boolalpha << weekend << "\n";
}
`,
      shows: 'true\n',
      why: 'The right side is just 7, and 7 is not zero, so it is always true. Ask the full question twice.',
      fix: prog`
#include <iostream>

int main() {
    int day = 2;
    bool weekend = day == 6 || day == 7;
    std::cout << std::boolalpha << weekend << "\n";
}
`,
      out: 'false\n',
    },
    order: {
      kind: 'runtime',
      line: 6,
      code: prog`
#include <iostream>

int main() {
    int x;
    std::cin >> x;
    std::cout << (10 / x >= 2 && x != 0) << "\n";
}
`,
      shows: 'Floating point exception (core dumped)',
      match: 'Floating point exception',
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
#include <iostream>

int main() {
    int x;
    std::cin >> x;
    std::cout << (x != 0 && 10 / x >= 2) << "\n";
}
`,
      out: '0\n',
    },
    truthy: {
      kind: 'compile',
      line: 6,
      code: prog`
#include <string>
#include <iostream>

int main() {
    std::string name = "";
    bool typed = name;
    std::cout << typed << "\n";
}
`,
      shows: prog`
main.cpp: In function ‘int main()’:
main.cpp:6:18: error: cannot convert ‘std::string’ {aka ‘std::__cxx11::basic_string<char>’} to ‘bool’ in initialization
    6 |     bool typed = name;
      |                  ^~~~
      |                  |
      |                  std::string {aka std::__cxx11::basic_string<char>}`,
      match: 'error: cannot convert ‘std::string’',
      why: 'Numbers and pointers turn into bool by themselves. A std::string does not: ask it a question.',
      fix: prog`
#include <string>
#include <iostream>

int main() {
    std::string name = "";
    bool typed = !name.empty();
    std::cout << typed << "\n";
}
`,
      out: '0\n',
    },
  },
  arrange: {
    range: {
      before: prog`
#include <iostream>

int main() {
    int youngest, oldest;
    std::cin >> youngest >> oldest;`,
      lines: [
        '    bool above = youngest {{>=|>}} 13;',
        '    bool below = oldest {{<=|<}} 19;',
        '    bool teens = above && below;',
        '    std::cout << (teens ? "yes" : "no") << "\\n";',
      ],
      after: prog`
}
`,
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;`,
      lines: [
        '    marks = marks + 5;',
        '    bool passed = marks {{>=|>}} 40;',
        '    std::cout << (passed ? "yes" : "no") << "\\n";',
      ],
      after: prog`
}
`,
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
#include <iostream>

int main() {
    int marks;
    std::cin >> marks;
    bool passed = false;   // change this
    std::cout << (passed ? "yes" : "no") << "\n";
}
`,
      idiom: 'Yes-or-no names often start with `is` or `has`, and `std::boolalpha` prints `true` instead of `1`.',
    },
    leap: {
      starter: prog`
#include <iostream>

int main() {
    int year;
    std::cin >> year;
    bool leap = year % 4 == 0;   // not the whole rule yet
    std::cout << (leap ? "yes" : "no") << "\n";
}
`,
      idiom: 'It comes with C++20: `std::chrono::year(2024).is_leap()`.',
    },
    average: {
      starter: prog`
#include <iostream>

int main() {
    int total, count;
    std::cin >> total >> count;
    bool good = total / count >= 40;   // unsafe when count is 0
    std::cout << (good ? "yes" : "no") << "\n";
}
`,
      idiom: 'Check first, then use: this order is everywhere in C++, as in `i < n && a[i] > 0`.',
    },
    digits: {
      starter: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    bool two = n >= 10;
    std::cout << (two ? "yes" : "no") << "\n";
}
`,
      idiom: 'Often written as `10 <= n && n <= 99`. The short `10 <= n <= 99` compiles, but is always true.',
    },
    left: {
      starter: prog`
#include <iostream>

int main() {
    int left;
    std::cin >> left;
    bool some = left != 0;
    std::cout << (some ? "yes" : "no") << "\n";
}
`,
      idiom: 'For a list of things the usual question is `!tickets.empty()`.',
    },
  },
}
export default pack
