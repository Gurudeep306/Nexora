import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in C. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-var-copy': prog`
int age = 19;   // @make
int copy = age;   // @copy
age = 30;   // @change
printf("%d %d\n", age, copy);   // @print
`,
    'pl-var-swap': prog`
int a = {=a};   // @start
int b = {=b};
int temp = a;   // @save
a = b;   // @move
b = temp;   // @back
printf("%d %d\n", a, b);   // @print
`,
    'pl-var-types': prog`
int age = 19;   // @age
double price = 99.5;   // @price
const char *name = "Asha";   // @name
bool passed = true;   // @passed
`,
    'pl-var-locked': prog`
const int SEATS = 72;   // @make
printf("%d\n", SEATS);   // @read
SEATS = 80;   // @change
printf("%d\n", SEATS);   // @end
`,
    'pl-var-names': prog`
int best_score = 92;   // @good
int 2nd_score = 85;   // @digit
int best score = 92;   // @space
int return = 90;   // @kept
`,
  },
  syntax: {
    make: [
      ['int', 'the type: a whole number'],
      ' ',
      ['age', 'the name you choose'],
      ' ',
      ['=', 'store: puts the value on the right in the name'],
      ' ',
      ['19', 'the value, worked out first'],
      [';', 'ends the statement'],
    ],
    update: [
      ['total', 'the same name again: its value is replaced'],
      ' ',
      ['=', 'store; it does not ask "are they equal?"'],
      ' ',
      ['total + 5', 'worked out first, with the old value'],
      [';', 'ends the statement'],
    ],
    typed: [
      ['double', 'the type: a number with a decimal point'],
      ' ',
      ['price', 'the name'],
      ' = ',
      ['99.5', 'the point makes it a decimal number'],
      ';',
    ],
    constant: [
      ['const', 'the compiler refuses any change'],
      ' int ',
      ['SEATS', 'the name in capitals: it never changes'],
      ' = ',
      ['72', 'the value it keeps'],
      ';',
    ],
    name: [
      'int ',
      ['best_score', 'says what it holds; an underscore joins the words'],
      ' = ',
      ['92', 'the value'],
      ';',
    ],
  },
  bridge: {
    idea: {
      code: 'int age = 19;\nage = 20;\nprintf("%d\\n", age);',
      rows: {
        make: { code: 'int age = 19;', look: 'int x = 1' },
        change: { code: 'age = 20;', look: 'x = 2' },
        show: { code: 'printf("%d\\n", age);', look: 'printf' },
      },
    },
    declare: {
      code: 'total = total + 5;\ntotal += 5;\ntotal++;',
      rows: {
        add: { code: 'total += 5;', look: 'x += 5' },
        one: { code: 'total++;', look: 'x++' },
        empty: { code: 'int total;', look: 'int x', means: 'rubbish', note: 'It holds leftover rubbish until you store something.' },
      },
    },
    types: {
      code: 'int age = 19;\ndouble price = 99.5;\nconst char *name = "Asha";\nbool passed = true;',
      rows: {
        whole: { code: 'int', look: 'int' },
        decimal: { code: 'double', look: 'double' },
        text: { code: 'const char *', look: 'text (char *)', note: 'Pointers come later. For now, read it as "text".' },
        truth: { code: 'true, false', look: 'true', note: 'Needs #include <stdbool.h>.' },
        infer: { none: true, instead: 'Write the type yourself: int, double, bool.' },
      },
    },
    constants: {
      code: 'const int SEATS = 72;\nprintf("%d\\n", SEATS);',
      rows: {
        make: { code: 'const int SEATS = 72;', look: 'const int' },
        change: { code: 'error: assignment of read-only variable', look: 'error: assignment of read-only variable', note: 'Refused before anything runs.' },
      },
    },
    names: {
      code: 'int best_score = 92;\nconst int MAX_SCORE = 100;',
      rows: {
        var: { code: 'best_score', look: 'best_score' },
        const: { code: 'MAX_SCORE', look: 'MAX_SCORE' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 5;
    int b = a;
    a = 9;
    printf("%d %d\n", a, b);
    return 0;
}
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
#include <stdio.h>

int main(void) {
    int x = 3;
    x = x + 4;
    x = x * 2;
    printf("%d\n", x);
    return 0;
}
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 1 + 1);
    printf("1 + 1\n");
    return 0;
}
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
#include <stdio.h>

int main(void) {
    const int PRICE = 50;
    printf("%d\n", PRICE * 2);
    printf("%d\n", PRICE * 5);
    return 0;
}
`,
      out: '100\n250\n',
    },
    capitals: {
      code: prog`
#include <stdio.h>

int main(void) {
    const int SCORE = 100;
    int score = 64;
    printf("%d\n", score);
    printf("%d\n", SCORE);
    return 0;
}
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
#include <stdio.h>

int main(void) {
    int age = 19;
    printf("age\n");
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: 'age\n',
      why: 'In quotes, age is just three letters. Without quotes it means the value.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int age = 19;
    printf("%d\n", age);
    return 0;
}
`,
      out: '19\n',
    },
    lost: {
      code: prog`
#include <stdio.h>

int main(void) {
    int a = 5;
    int b = 9;
    a = b;
    b = a;
    printf("%d %d\n", a, b);
    return 0;
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int a = 5;
    int b = 9;
    int temp = a;
    a = b;
    b = temp;
    printf("%d %d\n", a, b);
    return 0;
}
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
#include <stdio.h>

int main(void) {
    int price = 99.5;
    printf("%d\n", price);
    return 0;
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '99\n',
      why: 'An int has no room for .5, so C drops it without a word. Use double for decimals.',
      fix: prog`
#include <stdio.h>

int main(void) {
    double price = 99.5;
    printf("%.1f\n", price);
    return 0;
}
`,
      out: '99.5\n',
    },
    change: {
      code: prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 72;
    SEATS = 80;
    printf("%d\n", SEATS);
    return 0;
}
`,
      line: 5,
      kind: 'compile',
      shows: 'main.c:5:11: error: assignment of read-only variable ‘SEATS’\n    5 |     SEATS = 80;\n      |           ^',
      match: 'read-only variable',
      why: 'A constant keeps its first value. The language protects it from you. Remove the line, or make it an ordinary variable.',
      fix: prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 72;
    printf("%d\n", SEATS);
    return 0;
}
`,
      out: '72\n',
    },
    kept: {
      code: prog`
#include <stdio.h>

int main(void) {
    int return = 90;
    printf("%d\n", return * 2);
    return 0;
}
`,
      line: [4, 5],
      kind: 'compile',
      shows: 'main.c:4:9: error: expected identifier or ‘(’ before ‘return’\n    4 |     int return = 90;\n      |         ^~~~~~',
      match: 'before ‘return’',
      why: 'return is one of the language\'s own words, so it can\'t be a name. Write return_fare.',
      fix: prog`
#include <stdio.h>

int main(void) {
    int return_fare = 90;
    printf("%d\n", return_fare * 2);
    return 0;
}
`,
      out: '180\n',
    },
  },
  arrange: {
    buses: {
      before: '#include <stdio.h>\n\nint main(void) {\n    const int SEATS = 40;',
      lines: [
        '    int buses = 3;',
        '    buses = buses + {{1|3|4}};',
        '    printf("%d\\n", SEATS * buses);',
      ],
      after: '    return 0;\n}',
      out: '160\n',
    },
    swap: {
      before: '#include <stdio.h>\n\nint main(void) {\n    int a = 5;\n    int b = 9;',
      lines: [
        '    int temp = a;',
        '    a = b;',
        '    b = {{temp|a|b}};',
        '    printf("%d %d\\n", a, b);',
      ],
      after: '    return 0;\n}',
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads apples.
    int apples;
    scanf("%d", &apples);

    printf("%d\n", apples);
    // add 5 to apples, then print it again
    return 0;
}
`,
      idiom: '`apples += 5` says the same, shorter. Most programmers write it that way.',
    },
    rotate: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    // your code here
    printf("%d %d %d\n", a, b, c);
    return 0;
}
`,
      idiom: 'Exactly this: C has no shorter way. The name `temp` tells everyone what it is for.',
    },
    'half-rupee': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads price.
    double price;
    scanf("%lf", &price);

    // your code here
    printf("%.1f\n", price);
    return 0;
}
`,
      idiom: '`double` is the usual decimal type. The older `float` keeps only about 7 digits.',
    },
    'bigger-bus': {
      starter: prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 40;
    // This part reads buses.
    int buses;
    scanf("%d", &buses);

    printf("%d\n", SEATS);
    printf("%d\n", SEATS * 2);
    printf("%d\n", SEATS * buses);
    return 0;
}
`,
      idiom: 'Constants are written in capitals, near the top of the file, where people look for them.',
    },
    room: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads length and width.
    int length, width;
    scanf("%d %d", &length, &width);

    printf("%d\n", length * width);
    // your code here
    return 0;
}
`,
      idiom: 'In a longer program, give the result a name too: `perimeter` says more than the sum does.',
    },
  },
  questions: {
    'pv-idea-copy': { code: 'int x = 1;\nint y = x;\nx = 5;\nprintf("%d\\n", y);' },
    'pv-idea-order': { code: 'age = age + 1;' },
    'pv-dec-trace': { code: 'int n = 10;\nn = n - 3;\nn = n * n;\nprintf("%d\\n", n);' },
    'pv-types-static': { answer: 1, explain: 'The variable got its type when it was made, and the compiler holds you to it.' },
  },
}
export default pack
