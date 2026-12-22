import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-var-copy': prog`
int age = 19;   // @make
int copy = age;   // @copy
age = 30;   // @change
std::cout << age << " " << copy << "\n";   // @print
`,
    'pl-var-swap': prog`
int a = 5;   // @start
int b = 9;
int temp = a;   // @save
a = b;   // @move
b = temp;   // @back
std::cout << a << " " << b << "\n";   // @print
`,
    'pl-var-types': prog`
int age = 19;   // @age
double price = 99.5;   // @price
std::string name = "Asha";   // @name
bool passed = true;   // @passed
`,
    'pl-var-locked': prog`
const int SEATS = 72;   // @make
std::cout << SEATS << "\n";   // @read
SEATS = 80;   // @change
std::cout << SEATS << "\n";   // @end
`,
    'pl-var-names': prog`
int best_score = 92;   // @good
int 2nd_score = 85;   // @digit
int best score = 92;   // @space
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
      code: 'int age = 19;\nage = 20;\nstd::cout << age << "\\n";',
      rows: {
        make: { code: 'int age = 19;', look: 'int x = 1' },
        change: { code: 'age = 20;', look: 'x = 2' },
        show: { code: 'std::cout << age << "\\n";', look: 'cout' },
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
      code: 'int age = 19;\ndouble price = 99.5;\nstd::string name = "Asha";\nbool passed = true;',
      rows: {
        whole: { code: 'int', look: 'int' },
        decimal: { code: 'double', look: 'double' },
        text: { code: 'std::string', look: 'std::string' },
        truth: { code: 'true, false', look: 'true' },
        infer: { code: 'auto age = 19;', look: 'auto' },
      },
    },
    constants: {
      code: 'const int SEATS = 72;\nstd::cout << SEATS << "\\n";',
      rows: {
        make: { code: 'const int SEATS = 72;', look: 'const int', note: 'constexpr goes further: known before the program runs.' },
        change: { code: 'error: assignment of read-only variable', look: 'error: assignment of read-only variable', note: 'Refused before anything runs.' },
      },
    },
    names: {
      code: 'int best_score = 92;\nconst int MAX_SCORE = 100;',
      rows: {
        var: { code: 'best_score', look: 'best_score', note: 'Teams differ; many write bestScore.' },
        const: { code: 'MAX_SCORE', look: 'MAX_SCORE' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
#include <iostream>

int main() {
    int a = 5;
    int b = a;
    a = 9;
    std::cout << a << " " << b << "\n";
}
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
#include <iostream>

int main() {
    int x = 3;
    x = x + 4;
    x = x * 2;
    std::cout << x << "\n";
}
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
#include <iostream>

int main() {
    std::cout << 1 + 1 << "\n";
    std::cout << "1 + 1" << "\n";
}
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
#include <iostream>

int main() {
    const int PRICE = 40;
    std::cout << PRICE * 2 << "\n";
    std::cout << PRICE * 5 << "\n";
}
`,
      out: '80\n200\n',
    },
    capitals: {
      code: prog`
#include <iostream>

int main() {
    const int MAX = 100;
    int max = 64;
    std::cout << max << "\n";
    std::cout << MAX << "\n";
}
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
#include <iostream>

int main() {
    int age = 19;
    std::cout << "age" << "\n";
}
`,
      kind: 'wrong',
      shows: 'age\n',
      why: 'In quotes, age is just three letters. Without quotes it means the value.',
      fix: prog`
#include <iostream>

int main() {
    int age = 19;
    std::cout << age << "\n";
}
`,
      out: '19\n',
    },
    lost: {
      code: prog`
#include <iostream>

int main() {
    int a = 5;
    int b = 9;
    a = b;
    b = a;
    std::cout << a << " " << b << "\n";
}
`,
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
#include <iostream>

int main() {
    int a = 5;
    int b = 9;
    int temp = a;
    a = b;
    b = temp;
    std::cout << a << " " << b << "\n";
}
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
#include <iostream>

int main() {
    int age = "19";
    std::cout << age + 1 << "\n";
}
`,
      kind: 'compile',
      shows: 'main.cpp:4:15: error: invalid conversion from ‘const char*’ to ‘int’ [-fpermissive]\n    4 |     int age = "19";\n      |               ^~~~\n      |               |\n      |               const char*',
      match: 'invalid conversion',
      why: '"19" is text, and age holds only whole numbers. Leave the quotes off.',
      fix: prog`
#include <iostream>

int main() {
    int age = 19;
    std::cout << age + 1 << "\n";
}
`,
      out: '20\n',
    },
    change: {
      code: prog`
#include <iostream>

int main() {
    const int SEATS = 72;
    SEATS = 80;
    std::cout << SEATS << "\n";
}
`,
      kind: 'compile',
      shows: 'main.cpp:5:11: error: assignment of read-only variable ‘SEATS’\n    5 |     SEATS = 80;\n      |     ~~~~~~^~~~',
      match: 'read-only variable',
      why: 'A constant keeps its first value. The language protects it from you. Remove the line, or make it an ordinary variable.',
      fix: prog`
#include <iostream>

int main() {
    const int SEATS = 72;
    std::cout << SEATS << "\n";
}
`,
      out: '72\n',
    },
    space: {
      code: prog`
#include <iostream>

int main() {
    int best score = 92;
    std::cout << best << "\n";
}
`,
      kind: 'compile',
      shows: 'main.cpp:4:14: error: expected initializer before ‘score’\n    4 |     int best score = 92;\n      |              ^~~~~',
      match: 'expected',
      why: 'A space ends a name, so score is an extra word nobody expected. Write best_score.',
      fix: prog`
#include <iostream>

int main() {
    int best_score = 92;
    std::cout << best_score << "\n";
}
`,
      out: '92\n',
    },
  },
  arrange: {
    buses: {
      before: '#include <iostream>\n\nint main() {\n    const int SEATS = 40;',
      lines: [
        '    int buses = 3;',
        '    buses = buses + {{1|3|4}};',
        '    std::cout << SEATS * buses << "\\n";',
      ],
      after: '}',
      out: '160\n',
    },
    swap: {
      before: '#include <iostream>\n\nint main() {\n    int a = 5;\n    int b = 9;',
      lines: [
        '    int temp = a;',
        '    a = b;',
        '    b = {{temp|a|b}};',
        '    std::cout << a << " " << b << "\\n";',
      ],
      after: '}',
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
#include <iostream>

int main() {
    int apples = 7;
    std::cout << apples << "\n";
    // your code here
}
`,
    },
    rotate: {
      starter: prog`
#include <iostream>

int main() {
    int a = 1;
    int b = 2;
    int c = 3;
    // your code here
    std::cout << a << " " << b << " " << c << "\n";
}
`,
    },
    'half-rupee': {
      starter: prog`
#include <iostream>

int main() {
    int price = 99;
    std::cout << price << "\n";
}
`,
    },
    'bigger-bus': {
      starter: prog`
#include <iostream>

int main() {
    const int SEATS = 40;
    std::cout << SEATS << "\n";
    std::cout << SEATS * 2 << "\n";
    std::cout << SEATS * 7 << "\n";
}
`,
    },
    room: {
      starter: prog`
#include <iostream>

int main() {
    int length = 12;
    int width = 5;
    std::cout << length * width << "\n";
    // your code here
}
`,
    },
  },
  questions: {
    'pv-idea-copy': { code: 'int x = 1;\nint y = x;\nx = 5;\nstd::cout << y << "\\n";' },
    'pv-idea-order': { code: 'age = age + 1;' },
    'pv-dec-trace': { code: 'int n = 10;\nn = n - 3;\nn = n * n;\nstd::cout << n << "\\n";' },
    'pv-types-static': { answer: 1, explain: 'The variable got its type when it was made, and the compiler holds you to it.' },
  },
}
export default pack
