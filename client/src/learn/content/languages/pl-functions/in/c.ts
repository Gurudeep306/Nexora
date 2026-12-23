import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-fn-call': prog`
int square(int x) {
    return x * x;                // @run
}
int y = square(a) + square(b);   // @start,call,ret,add
printf("%d\n", y);               // @done`,
    'pl-fn-args': prog`
struct parts {
    int q, r;
};
struct parts divide(int total,   // @bind
                    int size) {
    struct parts p;
    p.q = total / size;          // @work1
    p.r = total % size;          // @work2
    return p;                    // @pack
}
struct parts p = divide({=a}, {=b}); // @start,call,unpack
printf("%d %d\n", p.q, p.r);     // @done`,
    'pl-fn-stack': prog`
int max2(int a, int b) {
    return a > b ? a : b;        // @m2,ret2
}
int max3(int a, int b, int c) {
    int first = max2(a, b);      // @m3,got1
    return max2(first, c);       // @got2
}
printf("%d\n", max3(a, b, c));   // @start,done`,
    'pl-fn-overload': prog`
int area(int side) {             // @one
    return side * side;
}
int area(int w, int h) {         // @two,stop
    return w * h;
}`,
    'pl-fn-default': prog`
int total_with(int price,        // @bind
               int percent) {
    return price                 // @work
        + price * percent / 100;
}
int total(int price) {
    return total_with(price, 18); // @fill
}
printf("%d\n", total({=a}));     // @call1,done1
printf("%d\n",
    total_with({=a}, {=b}));     // @call2,done2`,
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
      ['struct parts p', 'one struct holding both results'],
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
      ['area_square', 'one name for one job'],
      '(int side) { ... }\ndouble ',
      ['area_circle', 'another job, another name'],
      '(double r) { ... }',
    ],
    defaults: [
      'void ',
      ['greet', 'the short name, for everyday calls'],
      '(const char *name) {\n    ',
      ['greet_with(name, "Hello")', 'calls the full version with the default'],
      ';\n}',
    ],
  },
  bridge: {
    define: {
      code: prog`
int square(int x) {
    return x * x;
}

void hello(void) {
    printf("hello\n");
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
struct parts { int q, r; };

struct parts divide(int total, int size) {
    struct parts p = { total / size, total % size };
    return p;
}

struct parts p = divide(17, 5);`,
      rows: {
        two: { code: 'return p;', look: 'return p', means: 'one pair', note: 'You name the two parts in a struct.' },
        apart: { code: 'p.q', look: 'p.q' },
        names: { none: true, instead: 'Only the order counts.' },
      },
    },
    overloading: {
      code: prog`
int area_square(int side) {
    return side * side;
}

int area_rect(int w, int h) {
    return w * h;
}`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'refused', note: 'Refused. The program does not compile.' },
        names: { code: 'area_square', look: 'area_square' },
      },
    },
    defaults: {
      code: prog`
void greet_with(const char *name, const char *greeting) {
    printf("%s %s\n", greeting, name);
}

void greet(const char *name) {
    greet_with(name, "Hello");
}

greet("Asha");`,
      rows: {
        value: { none: true, instead: 'Write a second function that passes the usual value.' },
        list: { none: true, instead: 'The second function passes an empty array and its length, 0.' },
        rest: { code: '...', look: '...', note: 'As in printf. Nobody checks the types.' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
#include <stdio.h>

int square(int x) {
    return x * x;
}

void rule(int width) {        // void: gives nothing back
    for (int i = 0; i < width; i++) putchar('-');
    putchar('\n');
}

int main(void) {
    printf("%d\n", square(3) + square(4));
    printf("%d\n", square(square(2)));
    rule(5);
    return 0;
}
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
#include <stdio.h>

struct parts { int q, r; };

struct parts divide(int total, int size) {
    struct parts p = { total / size, total % size };
    return p;
}

int main(void) {
    struct parts p = divide(17, 5);
    printf("%d %d\n", p.q, p.r);
    p = divide(5, 17);        // same values, other order
    printf("%d %d\n", p.q, p.r);
    return 0;
}
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
#include <stdio.h>

int b(void) {
    int x = 3;
    return x * 10;
}

int a(void) {
    int x = 2;
    int got = b();            // a waits here
    printf("a: %d %d\n", x, got);
    return x + got;
}

int main(void) {
    int x = 1;
    int got = a();
    printf("main: %d %d\n", x, got);
    return 0;
}
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
#include <stdio.h>

int area_square(int side) {
    return side * side;
}

double area_circle(double r) {
    return 3.141592653589793 * r * r;
}

int main(void) {
    printf("%d\n", area_square(4));
    printf("%.2f\n", area_circle(4.0));
    return 0;
}
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
#include <stdio.h>

void greet_with(const char *name, const char *greeting) {
    printf("%s %s\n", greeting, name);
}

void greet(const char *name) { // fills the default in
    greet_with(name, "Hello");
}

int main(void) {
    greet("Asha");
    greet_with("Ravi", "Namaste");
    return 0;
}
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
#include <stdio.h>

void square(int x) {
    x = x * x;
}

int main(void) {
    int y = square(7);
    printf("%d\n", y);
    return 0;
}
`,
      kind: 'compile',
      line: [3, 4],
      shows: 'main.c:8:13: error: void value not ignored as it ought to be',
      match: 'void value not ignored',
      why: 'void promises nothing back, so there is no value to put in y. Changing x inside does not help: x is square’s own.',
      fix: prog`
#include <stdio.h>

int square(int x) {
    return x * x;
}

int main(void) {
    int y = square(7);
    printf("%d\n", y);
    return 0;
}
`,
      out: '49\n',
    },
    params: {
      code: prog`
#include <stdio.h>

int quotient(int total, int size) {
    return total / size;
}

int main(void) {
    printf("%d\n", quotient(17));
    return 0;
}
`,
      kind: 'compile',
      line: 8,
      shows: 'main.c:8:20: error: too few arguments to function ‘quotient’',
      match: 'too few arguments to function',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fix: prog`
#include <stdio.h>

int quotient(int total, int size) {
    return total / size;
}

int main(void) {
    printf("%d\n", quotient(17, 5));
    return 0;
}
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
#include <stdio.h>

int area(int side) {
    return side * side;
}

int area(int w, int h) {
    return w * h;
}

int main(void) {
    printf("%d\n", area(4));
    return 0;
}
`,
      kind: 'compile',
      line: [3, 7, 12],
      shows: 'main.c:7:5: error: conflicting types for ‘area’',
      match: 'conflicting types for',
      why: 'In C a name belongs to one function only.',
      fix: prog`
#include <stdio.h>

int area_square(int side) {
    return side * side;
}

int area_rect(int w, int h) {
    return w * h;
}

int main(void) {
    printf("%d\n", area_square(4));
    printf("%d\n", area_rect(3, 5));
    return 0;
}
`,
      out: '16\n15\n',
    },
    defaults: {
      code: prog`
#include <stdio.h>

void greet(const char *name, const char *greeting = "Hello") {
    printf("%s %s\n", greeting, name);
}

int main(void) {
    greet("Asha");
    return 0;
}
`,
      kind: 'compile',
      line: [3, 5],
      shows: 'main.c:3:51: error: expected ‘;’, ‘,’ or ‘)’ before ‘=’ token',
      match: 'before',
      why: 'C has no default values. A second function fills the value in.',
      fix: prog`
#include <stdio.h>

void greet_with(const char *name, const char *greeting) {
    printf("%s %s\n", greeting, name);
}

void greet(const char *name) {
    greet_with(name, "Hello");
}

int main(void) {
    greet("Asha");
    return 0;
}
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
#include <stdio.h>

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

int main(void) {
    printf("%d\n", sum_squares(3, 4));
    return 0;
}
`,
      out: '25\n',
    },
    minutes: {
      before: prog`
#include <stdio.h>

struct time { int minutes, seconds; };
`,
      lines: [
        'struct time split(int all) {',
        '    int minutes = {{all / 60|all % 60}};',
        '    int seconds = all % 60;',
        '    return (struct time){ {{minutes, seconds|seconds, minutes}} };',
        '}',
      ],
      free: [[1, 2]],
      after: prog`
int main(void) {
    struct time t = split(130);
    printf("%d %d\n", t.minutes, t.seconds);
    return 0;
}
`,
      out: '2 10\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
#include <stdio.h>

int cube(int n) {
    // write the body here
    return n;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", cube(n));
    return 0;
}
`,
      idiom: '`pow(n, 3)` works in floating point. For whole numbers, plain multiplication is better.',
    },
    order: {
      starter: prog`
#include <stdio.h>

struct pair { int low, high; };

struct pair order(int a, int b) {
    // give back the smaller, then the larger
    struct pair p = { a, b };
    return p;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    struct pair p = order(a, b);
    printf("%d %d\n", p.low, p.high);
    return 0;
}
`,
      idiom: 'Two results in C: a small struct, or two pointers to write to.',
    },
    total: {
      starter: prog`
#include <stdio.h>

int total_with(int price, int percent) {
    // this adds rupees, not percent
    return price + percent;
}

int total(int price) {
    // the short version: use 18 percent
    return price;
}

int main(void) {
    int price, percent;
    int count = scanf("%d %d", &price, &percent);
    if (count == 2) printf("%d\n", total_with(price, percent));
    else printf("%d\n", total(price));
    return 0;
}
`,
      idiom: 'The short function calls the full one, so the sum stands in one place.',
    },
    four: {
      starter: prog`
#include <stdio.h>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    // only call max2 in here
    return max2(a, b);
}

int main(void) {
    int a, b, c, d;
    if (scanf("%d %d %d %d", &a, &b, &c, &d) != 4) return 1;
    printf("%d\n", max4(a, b, c, d));
    return 0;
}
`,
      idiom: 'C programmers would store the first winner in a variable and compare on.',
    },
    area: {
      starter: prog`
#include <stdio.h>

int area_rect(int w, int h) {
    return w * h;
}

int area_square(int side) {
    return side;
}

int main(void) {
    int w, h;
    int count = scanf("%d %d", &w, &h);
    if (count == 2) printf("%d\n", area_rect(w, h));
    else printf("%d\n", area_square(w));
    return 0;
}
`,
      idiom: 'The name says what goes in: `area_square`, `area_rect`. C libraries do it everywhere.',
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
int f(void) {
    int x = 50;
    return x;
}

int main(void) {
    int x = 1;
    int y = f();
    printf("%d\n", x + y);
    return 0;
}` },
    'fn-def-c': { answer: 2, explain: 'The compiler reads top to bottom. Put int square(int x); above the call, or move the definition up.' },
    'fn-dflt-how': { answer: 2, explain: 'There are no default values and no overloads, so the short version gets a name of its own.' },
    'fn-par-two': { options: ['`struct pair p = order(9, 4);`', '`int low, high = order(9, 4);`', '`int p[2] = order(9, 4);`'], answer: 0, miss: ['', 'low gets nothing, and one struct does not fit into an int.', 'A struct is not an array.'], explain: 'The function hands back one struct. p.low is 4 and p.high is 9.' },
  },
}
export default pack
