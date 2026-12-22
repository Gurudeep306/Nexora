import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-fn-call': prog`
int square(int x) {
    return x * x;                // @run
}
int y = square(a) + square(b);   // @start,call,ret,add
std::cout << y << "\n";          // @done`,
    'pl-fn-args': prog`
std::pair<int, int> divide(int total, int size) { // @bind
    return {total / size, total % size}; // @work,pack
}
auto [q, r] = divide(a, b);      // @start,call,unpack
std::cout << q << " " << r << "\n"; // @done`,
    'pl-fn-stack': prog`
int max2(int a, int b) {
    return a > b ? a : b;        // @m2,ret2
}
int max3(int a, int b, int c) {
    int first = max2(a, b);      // @m3,got1
    return max2(first, c);       // @got2,ret3
}
std::cout << max3(a, b, c) << "\n"; // @start,done`,
    'pl-fn-overload': prog`
int area(int side) { … }         // @one
int area(int w, int h) { … }     // @two
double area(double r) { … }      // @three

area(args);                      // @start,count,types,pick,error`,
    'pl-fn-default': prog`
int total(int price, int percent = 18) { // @bind,fill
    return price + price * percent / 100; // @work
}
std::cout << total(a) << "\n";   // @call1,done1
std::cout << total(a, b) << "\n"; // @call2,done2`,
  },
  syntax: {
    define: [
      ['int', 'the type it hands back'],
      ' ',
      ['square', 'the name you will call'],
      '(',
      ['int x', 'the parameter: its type, then its name'],
      ') ',
      ['{', 'the body starts'],
      '\n    ',
      ['return', 'ends the call and hands a value back'],
      ' ',
      ['x * x', 'the value handed back'],
      ';\n',
      ['}', 'the body ends'],
    ],
    params: [
      ['auto', 'let the compiler work out the types'],
      ' ',
      ['[q, r]', 'two names, filled in order'],
      ' = ',
      ['divide', 'the function to call'],
      '(',
      ['17', 'first argument: goes to total'],
      ', ',
      ['5', 'second argument: goes to size'],
      ');',
    ],
    stack: [
      'int ',
      ['got', 'filled only after b returns'],
      ' = ',
      ['b', 'the function to run now'],
      ['()', 'the call: this function waits here'],
      ';',
    ],
    overloading: [
      'int ',
      ['area', 'the shared name'],
      '(',
      ['int side', 'chosen for a whole number'],
      ') { ... }\ndouble ',
      ['area', 'the same name again'],
      '(',
      ['double r', 'chosen for a decimal number'],
      ') { ... }',
    ],
    defaults: [
      'void greet(',
      ['std::string name', 'must be given at every call'],
      ', std::string ',
      ['greeting', 'may be left out'],
      ' = ',
      ['"Hello"', 'used when it is left out'],
      ') { ... }',
    ],
  },
  bridge: {
    define: {
      code: prog`
int square(int x) {
    return x * x;
}

void hello() {
    std::cout << "hello\n";
}`,
      rows: {
        start: { code: 'int', look: 'type first', note: 'Must stand above the line that calls it.' },
        param: { code: 'int x', look: 'type name' },
        result: { code: 'int square', look: 'type before' },
        give: { code: 'return x * x;', look: 'return x * x' },
        nothing: { code: 'void', look: 'void' },
      },
    },
    params: {
      code: prog`
std::pair<int, int> divide(int total, int size) {
    return {total / size, total % size};
}

auto [q, r] = divide(17, 5);`,
      rows: {
        two: { code: 'return {a, b};', look: '{a, b}', means: 'one pair' },
        apart: { code: 'auto [q, r] = …', look: 'auto [q, r]' },
        names: { none: true, instead: 'Only the order counts.' },
      },
    },
    overloading: {
      code: prog`
int area(int side) {
    return side * side;
}

int area(int w, int h) {
    return w * h;
}`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'arguments choose', note: 'Allowed. The arguments choose which one runs.' },
        names: { code: 'area', look: 'one name' },
      },
    },
    defaults: {
      code: prog`
void greet(std::string name, std::string greeting = "Hello") {
    std::cout << greeting << " " << name << "\n";
}

greet("Asha");`,
      rows: {
        value: { code: 'greeting = "Hello"', look: 'name = value' },
        list: { code: 'bag = {}', look: 'bag = {}', means: 'new each time', note: 'A new list at every call.' },
        rest: { code: 'const auto&... xs', look: 'auto... xs', note: 'This makes the function a template.' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
#include <iostream>
#include <string>

int square(int x) {
    return x * x;
}

void rule(int width) {        // void: gives nothing back
    std::cout << std::string(width, '-') << "\n";
}

int main() {
    std::cout << square(3) + square(4) << "\n";
    std::cout << square(square(2)) << "\n";
    rule(5);
}
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
#include <iostream>
#include <utility>

std::pair<int, int> divide(int total, int size) {
    return {total / size, total % size};
}

int main() {
    auto [q, r] = divide(17, 5);
    std::cout << q << " " << r << "\n";
    auto [q2, r2] = divide(5, 17); // same values, other order
    std::cout << q2 << " " << r2 << "\n";
}
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
#include <iostream>

int b() {
    int x = 3;
    return x * 10;
}

int a() {
    int x = 2;
    int got = b();            // a waits here
    std::cout << "a: " << x << " " << got << "\n";
    return x + got;
}

int main() {
    int x = 1;
    int got = a();
    std::cout << "main: " << x << " " << got << "\n";
}
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
#include <iomanip>
#include <iostream>
#include <numbers>

int area(int side) {
    return side * side;
}

double area(double r) {
    return std::numbers::pi * r * r;
}

int main() {
    std::cout << area(4) << "\n";
    std::cout << std::fixed << std::setprecision(2) << area(4.0) << "\n";
}
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
#include <iostream>
#include <string>

void greet(std::string name, std::string greeting = "Hello") {
    std::cout << greeting << " " << name << "\n";
}

int main() {
    greet("Asha");
    greet("Ravi", "Namaste");
}
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
#include <iostream>

void square(int x) {
    x = x * x;
}

int main() {
    int y = square(7);
    std::cout << y << "\n";
}
`,
      kind: 'compile',
      shows: 'main.cpp:8:19: error: void value not ignored as it ought to be',
      match: 'void value not ignored',
      why: 'void promises nothing back, so there is no value to put in y. Changing x inside does not help: x is square’s own.',
      fix: prog`
#include <iostream>

int square(int x) {
    return x * x;
}

int main() {
    int y = square(7);
    std::cout << y << "\n";
}
`,
      out: '49\n',
    },
    params: {
      code: prog`
#include <iostream>

int quotient(int total, int size) {
    return total / size;
}

int main() {
    std::cout << quotient(17) << "\n";
}
`,
      kind: 'compile',
      shows: 'main.cpp:8:26: error: too few arguments to function ‘int quotient(int, int)’',
      match: 'too few arguments to function',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fix: prog`
#include <iostream>

int quotient(int total, int size) {
    return total / size;
}

int main() {
    std::cout << quotient(17, 5) << "\n";
}
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
#include <iostream>

int half(int n) {
    return n / 2;
}

double half(int n) {
    return n / 2.0;
}

int main() {
    std::cout << half(5) << "\n";
}
`,
      kind: 'compile',
      shows: 'main.cpp:7:8: error: ambiguating new declaration of ‘double half(int)’',
      match: 'ambiguating new declaration',
      why: 'half(5) fits both. The result type never helps to choose.',
      fix: prog`
#include <iostream>

int half(int n) {
    return n / 2;
}

double exact_half(int n) {
    return n / 2.0;
}

int main() {
    std::cout << half(5) << "\n";
    std::cout << exact_half(5) << "\n";
}
`,
      out: '2\n2.5\n',
    },
    defaults: {
      code: prog`
#include <iostream>
#include <string>

void greet(std::string greeting = "Hello", std::string name) {
    std::cout << greeting << " " << name << "\n";
}

int main() {
    greet("Asha");
}
`,
      kind: 'compile',
      shows: 'main.cpp:4:56: error: default argument missing for parameter 2',
      match: 'default argument missing',
      why: 'Arguments fill from the left, so defaults must come last.',
      fix: prog`
#include <iostream>
#include <string>

void greet(std::string name, std::string greeting = "Hello") {
    std::cout << greeting << " " << name << "\n";
}

int main() {
    greet("Asha");
}
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
#include <iostream>

int square(int x) {
    return x * x;
}
`,
      lines: [
        'int sum_squares(int a, int b) {',
        '    int left = square(a);',
        '    int total = left + {{square(b)|square(a)|b}};',
        '    return total;',
        '}',
      ],
      after: prog`

int main() {
    std::cout << sum_squares(3, 4) << "\n";
}
`,
      out: '25\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
#include <iostream>

int cube(int n) {
    // write the body here
    return n;
}

int main() {
    int n;
    std::cin >> n;
    std::cout << cube(n) << "\n";
}
`,
    },
    order: {
      starter: prog`
#include <iostream>
#include <utility>

std::pair<int, int> order(int a, int b) {
    // give back the smaller, then the larger
    return {a, b};
}

int main() {
    int a, b;
    std::cin >> a >> b;
    auto [low, high] = order(a, b);
    std::cout << low << " " << high << "\n";
}
`,
    },
    total: {
      starter: prog`
#include <iostream>

int total(int price, int percent = 0) {
    // give percent the right default, then add it to the price
    return price + percent;
}

int main() {
    int price, percent;
    std::cin >> price;
    if (std::cin >> percent) std::cout << total(price, percent) << "\n";
    else std::cout << total(price) << "\n";
}
`,
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
int f() {
    int x = 50;
    return x;
}

int main() {
    int x = 1;
    int y = f();
    std::cout << x + y << "\n";
}` },
    'fn-def-c': { answer: 2, explain: 'The compiler reads top to bottom. Put int square(int x); above the call, or move the definition up.' },
    'fn-ovl-which': { answer: 0, explain: 'One argument fits only the one-parameter version, so that one runs.' },
    'fn-par-two': { options: ['`int low, high = order(9, 4);`', '`auto [low, high] = order(9, 4);`', '`auto (low, high) = order(9, 4);`'], answer: 1, explain: 'Square brackets after auto take the pair apart: low is 4, high is 9.' },
  },
}
export default pack
