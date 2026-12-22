import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-num-limit': prog`
unsigned int n = 4294967294u;   // @start
n = n + 1;   // @one
n = n + 1;   // @two
printf("%u\n", n);   // @print
`,
    'pl-num-share': prog`
int sweets = {=sweets};   // @start
int bags = sweets / {=bag};   // @group,bags
int left = sweets % {=bag};   // @left
printf("%d %d\n", bags, left);   // @print
`,
    'pl-num-stored': prog`
double a = 0.1;   // @a
double b = 0.2;   // @b
double total = a + b;   // @sum
printf("%d\n", total == 0.3);   // @want,compare
`,
    'pl-num-order': prog`
printf("%d\n", 2 + 3 * 4);   // @plain,times,plus
printf("%d\n", (2 + 3) * 4);   // @brackets,inside,then
`,
    'pl-num-convert': prog`
double x = 3.99;   // @start
(int) x   // @cut
round(x)   // @round
atoi("42")   // @text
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
      'printf("%',
      ['.2', 'two digits after the point'],
      ['f', 'a decimal number'],
      '\\n", ',
      ['x', 'the value; it does not change itself'],
      ');',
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
      ['(int)', 'turn what follows into a whole number'],
      ' ',
      ['x', 'a decimal: 3.99 becomes 3'],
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
      code: 'printf("%.2f\\n", x);',
      rows: {
        type: { code: 'double', look: 'double' },
        two: { code: 'printf("%.2f\\n", x);', look: 'printf' },
        near: { code: 'fabs(a - b) < 1e-9', look: 'fabs', note: 'Needs #include <math.h>.' },
      },
    },
    operators: {
      code: 'pow(5, 2)\nsqrt(25)',
      rows: {
        power: { code: 'pow(5, 2)', look: 'pow', note: 'Gives a double. Needs #include <math.h>.' },
        root: { code: 'sqrt(25)', look: 'sqrt' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: '(int) x\nround(x)\n(double) n\natoi("42")',
      rows: {
        cut: { code: '(int) x', look: '(int) x' },
        round: { code: 'round(x)', look: 'round(x)' },
        back: { code: '(double) n', look: '(double) n' },
        text: { code: 'atoi("42")', look: 'atoi("42")', note: 'Gives 0 for text that is no number.' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
#include <stdio.h>

int main(void) {
    unsigned int n = 4294967295u;
    n = n + 1;
    printf("%u\n", n);
    return 0;
}
`,
      out: '0\n',
      ask: { options: ['4294967296', '0', '-1', 'An error'], answer: 1, miss: ['That needs one bit more than there is room for.', '', 'An unsigned number has no minus.', 'Going round is allowed for unsigned numbers. Nothing warns you.'], why: 'An unsigned int has room for 32 bits. One more than all of them is 0, like a car\'s counter going round.' },
    },
    share: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 23 / 4);
    printf("%d\n", 23 % 4);
    return 0;
}
`,
      out: '5\n3\n',
    },
    equal: {
      code: prog`
#include <stdio.h>

int main(void) {
    double a = 0.1;
    double b = 0.2;
    printf("%d\n", a + b == 0.3);
    return 0;
}
`,
      out: '0\n',
      ask: { options: ['1', '0', '0.3', 'An error'], answer: 1, why: '0 means no. Both sides are stored a tiny bit off, and not by the same amount.' },
    },
    'left-to-right': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 10 - 4 - 3);
    printf("%d\n", 2 + 6 * 5);
    return 0;
}
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
#include <stdio.h>

int main(void) {
    double x = 3.99;
    double y = -3.99;
    printf("%d %d\n", (int) x, (int) y);
    return 0;
}
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 50000;
    printf("%d\n", a * a);
    return 0;
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '-1794967296\n',
      why: 'The answer, 2500000000, doesn\'t fit in an int. In C this is undefined; most computers print a number like this one. Use long long.',
      fix: prog`
#include <stdio.h>

int main(void) {
    long long a = 50000;
    printf("%lld\n", a * a);
    return 0;
}
`,
      out: '2500000000\n',
    },
    half: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 7 / 2);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '3\n',
      why: 'Both numbers are whole, so the answer is whole too, and .5 is thrown away. Give the numbers a decimal point.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("%.1f\n", 7.0 / 2.0);
    return 0;
}
`,
      out: '3.5\n',
    },
    money: {
      code: prog`
#include <stdio.h>

int main(void) {
    double price = 1.1;
    printf("%.17g\n", price * 3);
    return 0;
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int paise = 110;
    printf("%d\n", paise * 3);
    return 0;
}
`,
      out: '330\n',
    },
    caret: {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 5 ^ 2);
    return 0;
}
`,
      line: 4,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 5 * 5);
    return 0;
}
`,
      out: '25\n',
    },
    late: {
      code: prog`
#include <stdio.h>

int main(void) {
    int total = 145;
    printf("%.1f\n", (double) (total / 2));
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: '72.0\n',
      why: 'The whole division ran first and had already lost the .5. Convert first, then divide.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int total = 145;
    printf("%.1f\n", (double) total / 2);
    return 0;
}
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a = 70;\n    int b = 85;',
      lines: [
        '    int total = a + b;',
        '    double average = total / {{2.0|2|20}};',
        '    printf("%.1f\\n", average);',
      ],
      after: '    return 0;\n}',
      out: '77.5\n',
    },
    digits: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int n = 472;',
      lines: [
        '    int last = n % {{10|100|2}};',
        '    int rest = n / 10;',
        '    printf("%d %d\\n", rest, last);',
      ],
      after: '    return 0;\n}',
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    century: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads days.
    int days;
    scanf("%d", &days);

    int seconds = days * 24 * 60 * 60;
    printf("%d\n", seconds);
    return 0;
}
`,
      idiom: 'For an exact size, C programmers write `int64_t` from `<stdint.h>`.',
    },
    hours: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads minutes.
    int minutes;
    scanf("%d", &minutes);

    printf("%d\n", minutes);
    return 0;
}
`,
      idiom: '`/` and `%` side by side, just like this. Compilers work out both in one step.',
    },
    average: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);

    printf("%.1f\n", a + b + c);
    return 0;
}
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and delivery.
    int price, delivery;
    scanf("%d %d", &price, &delivery);

    printf("%d\n", price * 3 + delivery * 2);
    return 0;
}
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads right and total.
    int right, total;
    scanf("%d %d", &right, &total);

    printf("%d\n", right / total);
    return 0;
}
`,
      idiom: 'To print the sign too, type it twice: `printf("%d%%\\n", p);`.',
    },
  },
  questions: {
    'pn-div-clock': { code: 'printf("%d\\n", (9 + 5) % 12);' },
    'pn-op-trace': { code: 'printf("%d\\n", 20 - 2 * (3 + 4));' },
  },
}
export default pack
