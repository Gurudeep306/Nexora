import { prog } from '../../prog'
import type { InLanguage } from '../draft'

export const c: InLanguage = {
  viz: {
    call: prog`
int square(int x) {
    return x * x;                // @run
}
int y = square(a) + square(b);   // @start,call,ret,add
printf("%d\n", y);               // @done`,
    args: prog`
struct parts { int q, r; };
struct parts divide(int total, int size) { // @bind
    struct parts p = { total / size, total % size }; // @work
    return p;                    // @pack
}
struct parts p = divide(a, b);   // @start,call,unpack
printf("%d %d\n", p.q, p.r);     // @done`,
    stack: prog`
int max2(int a, int b) {
    return a > b ? a : b;        // @m2,ret2
}
int max3(int a, int b, int c) {
    int first = max2(a, b);      // @m3,got1
    return max2(first, c);       // @got2,ret3
}
printf("%d\n", max3(a, b, c));   // @start,done`,
    overload: prog`
int area(int side) {             // @one
    return side * side;
}
int area(int w, int h) {         // @two,stop
    return w * h;
}`,
    defaults: prog`
int total_with(int price, int percent) { // @bind
    return price + price * percent / 100; // @work
}
int total(int price) {
    return total_with(price, 18); // @fill
}
printf("%d\n", total(a));        // @call1,done1
printf("%d\n", total_with(a, b)); // @call2,done2`,
  },
  syntax: {
    define: [['int', 'the type it hands back'], [' '], ['square', 'the name you will call'], ['('], ['int x', 'the parameter: its type, then its name'], [') '], ['{', 'the body starts'], ['\n    '], ['return', 'ends the call and hands a value back'], [' '], ['x * x', 'the value handed back'], [';\n'], ['}', 'the body ends']],
    params: [['struct parts p', 'one struct holding both results'], [' = '], ['divide', 'the function to call'], ['('], ['17', 'first argument: goes to total'], [', '], ['5', 'second argument: goes to size'], [');']],
    stack: [['int '], ['got', 'filled only after b returns'], [' = '], ['b', 'the function to run now'], ['()', 'the call: this function waits here'], [';']],
    overloading: [['int '], ['area_square', 'one name for one job'], ['(int side) { ... }\ndouble '], ['area_circle', 'another job, another name'], ['(double r) { ... }']],
    defaults: [['void '], ['greet', 'the short name, for everyday calls'], ['(const char *name) {\n    '], ['greet_with(name, "Hello")', 'calls the full version with the default'], [';\n}']],
  },
  bridge: {
    define: {
      Start: { text: 'int', means: 'result type starts it', note: 'Must be declared above the line that calls it.' },
      'Parameter type': { text: 'int x', means: 'type' },
      'Result type': { text: 'int square', means: 'type' },
      Body: { text: '{ … }', means: 'body' },
      'Give a value back': { text: 'return x * x', means: 'hand back' },
      'Nothing to give back': { text: 'void', means: 'no value at all' },
    },
    params: {
      'Two results': { text: 'return p', means: 'record', note: 'struct parts { int q, r; };' },
      'Take them apart': { text: 'p.q, p.r', means: 'by field' },
      'Arguments by name': { text: null, means: 'by name', note: 'Order is all that counts.' },
    },
    overloading: {
      'Two functions named area': { text: 'refused', means: 'the compiler refuses' },
      'What to write': { text: 'area_square, area_rect', means: 'a name each' },
    },
    defaults: {
      'A default value': { text: null, means: 'default', note: 'Write a second function that fills it in.' },
      'When it is worked out': { text: 'at each call', means: 'at each call' },
      'Any number of arguments': { text: '...', means: 'rest', note: 'As printf does. The types are not checked.' },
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

int square(int x) {
    x * x;
}

int main(void) {
    printf("%d\n", square(7));
    return 0;
}
`,
      kind: 'warning',
      shows: 'warning: control reaches end of non-void function [-Wreturn-type]',
      why: 'C only warns. The caller then reads a value nobody set, so anything may print.',
      fixed: prog`
#include <stdio.h>

int square(int x) {
    return x * x;
}

int main(void) {
    printf("%d\n", square(7));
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
      shows: "error: too few arguments to function ‘quotient’",
      why: 'Two parameters need two arguments. The compiler counts them.',
      fixed: prog`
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
      shows: "error: conflicting types for ‘area’",
      why: 'In C a name belongs to one function only.',
      fixed: prog`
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
      shows: "before ‘=’ token",
      why: 'C has no default values. A second function fills the value in.',
      fixed: prog`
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
    before: prog`
#include <stdio.h>

int square(int x) {
    return x * x;
}

`,
    lines: ['int sum_squares(int a, int b) {', '    int left = square(a);', '    int total = left + square(b);', '    return total;', '}'],
    after: prog`

int main(void) {
    printf("%d\n", sum_squares(3, 4));
    return 0;
}
`,
    blank: { line: 2, answer: 'square(b)', others: ['square(a)', 'b'] },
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
      solution: prog`
#include <stdio.h>

int cube(int n) {
    return n * n * n;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", cube(n));
    return 0;
}
`,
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
      solution: prog`
#include <stdio.h>

struct pair { int low, high; };

struct pair order(int a, int b) {
    struct pair p = { a, b };
    if (b < a) {
        p.low = b;
        p.high = a;
    }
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
    },
    total: {
      starter: prog`
#include <stdio.h>

int total_with(int price, int percent) {
    // add percent % to the price
    return price;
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
      solution: prog`
#include <stdio.h>

int total_with(int price, int percent) {
    return price + price * percent / 100;
}

int total(int price) {
    return total_with(price, 18);
}

int main(void) {
    int price, percent;
    int count = scanf("%d %d", &price, &percent);
    if (count == 2) printf("%d\n", total_with(price, percent));
    else printf("%d\n", total(price));
    return 0;
}
`,
    },
  },
}
