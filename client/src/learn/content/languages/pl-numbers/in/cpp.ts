import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-num-limit': prog`
unsigned int n = 4294967294u;   // @start
n = n + 1;   // @one
n = n + 1;   // @two
std::cout << n << "\n";   // @print
`,
    'pl-num-share': prog`
int sweets = {=sweets};   // @start
int bags = sweets / {=bag};   // @group,bags
int left = sweets % {=bag};   // @left
std::cout << bags << " "   // @print
  << left << "\n";   // @print
`,
    'pl-num-stored': prog`
double a = 0.1;   // @a
double b = 0.2;   // @b
double total = a + b;   // @sum
std::cout << (total == 0.3)   // @want,compare
  << "\n";   // @want,compare
`,
    'pl-num-order': prog`
std::cout << 2 + 3 * 4 << "\n";   // @plain,times,plus
std::cout << (2 + 3) * 4 << "\n";   // @brackets,inside,then
`,
    'pl-num-convert': prog`
double x = 3.99;   // @start
static_cast<int>(x)   // @cut
std::round(x)   // @round
std::stoi("42")   // @text
`,
  },
  syntax: {
    big: [
      ['long long', 'a wider whole number, 64 bits'],
      ' ',
      ['views', 'the name'],
      ' = ',
      ['3000000000', 'too big for int, fine here'],
      ['LL', 'marks the number itself as long long'],
      ';',
    ],
    divide: [
      ['17', 'a whole number'],
      ' ',
      ['/', 'two whole numbers: keeps only the whole part'],
      ' ',
      ['5', 'into groups of this size'],
      '\n',
      ['17 % 5', 'what is left over: 2'],
    ],
    'round-print': [
      'std::cout << ',
      ['std::fixed', 'always show digits after the point'],
      ' << ',
      ['std::setprecision(2)', 'two of them'],
      ' << ',
      ['x', 'the value; it does not change itself'],
      ' << "\\n";',
    ],
    order: [
      ['(', 'brackets first, always'],
      ['40 * 3', 'then * and /'],
      ' + ',
      ['25', 'then + and -'],
      ')',
      ' * ',
      ['2', 'last here, because of the brackets'],
    ],
    cut: [
      ['static_cast', 'change the type, on purpose'],
      '<',
      ['int', 'to a whole number'],
      '>(',
      ['x', 'a decimal: 3.99 becomes 3'],
      ')',
    ],
  },
  bridge: {
    limits: {
      code: 'int seats = 72;\nlong long views = 3000000000LL;',
      rows: {
        usual: { code: 'int', look: 'int', means: '32', note: 'Up to about 2.1 billion.' },
        big: { code: 'long long', look: 'long long' },
        past: { code: 'undefined', look: 'undefined', note: 'For int, anything may happen. Only unsigned types roll over safely.' },
      },
    },
    division: {
      code: '7 / 2\n7.0 / 2\n-7 % 2',
      rows: {
        whole: { code: '7 / 2', look: '7 / 2', means: '3' },
        slash: { code: '7 / 2', look: '7 / 2', means: '3', note: 'Gives 3. Write 7.0 to get 3.5.' },
        minus: { code: '-7 % 2', look: '-7 % 2', means: 'trunc', note: 'Gives -1: the answer takes the sign of the 7.' },
      },
    },
    decimals: {
      code: 'std::cout << std::fixed << std::setprecision(2) << x << "\\n";',
      rows: {
        type: { code: 'double', look: 'double' },
        two: { code: 'std::cout << std::fixed << std::setprecision(2) << x << "\\n";', look: 'setprecision', note: 'Needs #include <iomanip>.' },
        near: { code: 'std::abs(a - b) < 1e-9', look: 'std::abs', note: 'Needs #include <cmath>.' },
      },
    },
    operators: {
      code: 'std::pow(5, 2)\nstd::sqrt(25)',
      rows: {
        power: { code: 'std::pow(5, 2)', look: 'std::pow', note: 'Gives a double. Needs #include <cmath>.' },
        root: { code: 'std::sqrt(25)', look: 'std::sqrt' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: 'static_cast<int>(x)\nstd::round(x)\nstatic_cast<double>(n)\nstd::stoi("42")',
      rows: {
        cut: { code: 'static_cast<int>(x)', look: 'static_cast<int>(x)' },
        round: { code: 'std::round(x)', look: 'std::round(x)' },
        back: { code: 'static_cast<double>(n)', look: 'static_cast<double>(n)' },
        text: { code: 'std::stoi("42")', look: 'std::stoi("42")' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
#include <iostream>

int main() {
    unsigned int n = 4294967295u;
    n = n + 1;
    std::cout << n << "\n";
}
`,
      out: '0\n',
      ask: { options: ['4294967296', '0', '-1', 'An error'], answer: 1, miss: ['That needs one bit more than there is room for.', '', 'An unsigned number has no minus.', 'Going round is allowed for unsigned numbers. Nothing warns you.'], why: 'An unsigned int has room for 32 bits. One more than all of them is 0, like a car\'s counter going round.' },
    },
    share: {
      code: prog`
#include <iostream>

int main() {
    std::cout << 23 / 4 << "\n";
    std::cout << 23 % 4 << "\n";
}
`,
      out: '5\n3\n',
    },
    equal: {
      code: prog`
#include <iostream>

int main() {
    double a = 0.1;
    double b = 0.2;
    std::cout << (a + b == 0.3) << "\n";
}
`,
      out: '0\n',
      ask: { options: ['1', '0', '0.3', 'An error'], answer: 1, why: '0 means no. Both sides are stored a tiny bit off, and not by the same amount.' },
    },
    'left-to-right': {
      code: prog`
#include <iostream>

int main() {
    std::cout << 10 - 4 - 3 << "\n";
    std::cout << 2 + 6 * 5 << "\n";
}
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
#include <iostream>

int main() {
    double x = 3.99;
    double y = -3.99;
    std::cout << static_cast<int>(x) << " " << static_cast<int>(y) << "\n";
}
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': {
      code: prog`
#include <iostream>

int main() {
    int a = 50000;
    std::cout << a * a << "\n";
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '-1794967296\n',
      why: 'The answer, 2500000000, doesn\'t fit in an int. In C++ this is undefined; most computers print a number like this one. Use long long.',
      fix: prog`
#include <iostream>

int main() {
    long long a = 50000;
    std::cout << a * a << "\n";
}
`,
      out: '2500000000\n',
    },
    half: {
      code: prog`
#include <iostream>

int main() {
    std::cout << 7 / 2 << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '3\n',
      why: 'Both numbers are whole, so the answer is whole too, and .5 is thrown away. Give the numbers a decimal point.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << 7.0 / 2.0 << "\n";
}
`,
      out: '3.5\n',
    },
    money: {
      code: prog`
#include <iostream>
#include <iomanip>

int main() {
    double price = 1.1;
    std::cout << std::setprecision(17) << price * 3 << "\n";
}
`,
      line: [5, 6],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
#include <iostream>

int main() {
    int paise = 110;
    std::cout << paise * 3 << "\n";
}
`,
      out: '330\n',
    },
    caret: {
      code: prog`
#include <iostream>

int main() {
    std::cout << (5 ^ 2) << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << 5 * 5 << "\n";
}
`,
      out: '25\n',
    },
    late: {
      code: prog`
#include <iostream>

int main() {
    int total = 145;
    std::cout << static_cast<double>(total / 2) << "\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: '72\n',
      why: 'The whole division ran first and had already lost the .5. Convert first, then divide.',
      fix: prog`
#include <iostream>

int main() {
    int total = 145;
    std::cout << static_cast<double>(total) / 2 << "\n";
}
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: '#include <iostream>\n\nint main() {\n    int a = 70;\n    int b = 85;',
      lines: [
        '    int total = a + b;',
        '    double average = total / {{2.0|2|20}};',
        '    std::cout << average << "\\n";',
      ],
      after: '}',
      out: '77.5\n',
    },
    digits: {
      before: '#include <iostream>\n\nint main() {\n    int n = 472;',
      lines: [
        '    int last = n % {{10|100|2}};',
        '    int rest = n / 10;',
        '    std::cout << rest << " " << last << "\\n";',
      ],
      after: '}',
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    century: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads days.
    int days;
    std::cin >> days;

    int seconds = days * 24 * 60 * 60;
    std::cout << seconds << "\n";
}
`,
      idiom: 'For an exact size, C++ programmers write `std::int64_t` from `<cstdint>`.',
    },
    hours: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads minutes.
    int minutes;
    std::cin >> minutes;

    std::cout << minutes << "\n";
}
`,
      idiom: '`/` and `%` side by side, just like this. Compilers work out both in one step.',
    },
    average: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads a, b and c.
    double a, b, c;
    std::cin >> a >> b >> c;

    std::cout << a + b + c << "\n";
}
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads price and delivery.
    int price, delivery;
    std::cin >> price >> delivery;

    std::cout << price * 3 + delivery * 2 << "\n";
}
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads right and total.
    int right, total;
    std::cin >> right >> total;

    std::cout << right / total << "\n";
}
`,
      idiom: 'Multiplying first is the usual trick: no decimal type needed.',
    },
  },
  questions: {
    'pn-div-clock': { code: 'std::cout << (9 + 5) % 12 << "\\n";' },
    'pn-op-trace': { code: 'std::cout << 20 - 2 * (3 + 4) << "\\n";' },
  },
}
export default pack
