import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Reading input and printing output in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-io-streams': prog`
std::string name;   // @start
std::getline(std::cin, name);   // @read
std::cout << "Hello, "   // @write
  << name << "!\n";   // @write
`,
    'pl-io-lines': prog`
std::string a, b;   // @start
std::getline(std::cin, a);   // @first
std::getline(std::cin, b);   // @second
std::cout << b << " "   // @print
  << a << "\n";   // @print
`,
    'pl-io-numbers': prog`
int a, b;   // @start
std::cin >> a;   // @a
std::cin >> b;   // @b
std::cout << a + b << "\n";   // @print
`,
    'pl-io-width': prog`
std::cout << std::setw(4)   // @start,one
  << 7 << "\n";   // @start,one
std::cout << std::setw(4)   // @two
  << 42 << "\n";   // @two
std::cout << std::setw(4)   // @three,done
  << 365 << "\n";   // @three,done
`,
    'pl-io-buffer': prog`
std::cout << 1 << std::endl;   // @slow1
std::cout << 2 << std::endl;   // @slow2
std::cout << 3 << std::endl;   // @slow3
std::cout << 1 << "\n";   // @fill1
std::cout << 2 << "\n";   // @fill2
std::cout << 3 << "\n";   // @fill3
std::cout << std::flush;   // @flush
`,
  },
  syntax: {
    'read-two': [
      ['std::cin', 'the input'],
      ' ',
      ['>> a', 'the first number goes into a'],
      ' ',
      ['>> b', 'the next one goes into b'],
      ';',
    ],
    'read-line': [
      ['std::string name;', 'an empty text'],
      '\n',
      ['std::getline', 'reads one line'],
      '(',
      ['std::cin', 'from the input'],
      ', ',
      ['name', 'where to put it'],
      ');',
    ],
    trim: [
      ['std::getline', 'takes the line end away for you'],
      '(std::cin, ',
      ['s', 'spaces at both ends stay'],
      ');',
    ],
    'read-int': [
      ['std::cin', 'the input'],
      ' ',
      ['>>', 'skips spaces, then reads'],
      ' ',
      ['n', 'n is an int, so it reads a number'],
      ';',
    ],
    width: [
      'std::cout << ',
      ['std::setw(4)', 'the next value gets at least 4 places'],
      ' << ',
      ['n', 'pushed to the right end'],
      ';',
    ],
    fast: [
      'std::ios::',
      ['sync_with_stdio(false)', 'stop keeping in step with printf'],
      ';\nstd::cin.',
      ['tie(nullptr)', 'do not hand over before every read'],
      ';',
    ],
  },
  bridge: {
    streams: {
      code: 'std::getline(std::cin, s)\nstd::cout << "hi\\n"\nstd::cerr << "note\\n"',
      rows: {
        line: { code: 'std::getline(std::cin, s)', look: 'getline' },
        out: { code: 'std::cout << "hi\\n"', look: 'std::cout' },
        err: { code: 'std::cerr << "note\\n"', look: 'std::cerr' },
      },
    },
    lines: {
      code: 'std::getline(std::cin, s)',
      rows: {
        kept: { code: 'getline', look: 'getline', means: 'gone', note: 'The line end is gone.' },
        trim: { none: true, instead: 'Nothing ready-made for spaces. getline already drops the line end.' },
        end: { code: 'false', look: 'false', note: 'What getline counts as when no line is left.' },
      },
    },
    numbers: {
      code: 'std::cin >> a >> b;',
      rows: {
        one: { code: 'std::cin >> n', look: '>>' },
        two: { code: 'std::cin >> a >> b', look: '>>' },
        bad: { code: 'false', look: 'false', note: 'The read fails, and n becomes 0.' },
        then: { code: 'std::getline(std::cin >> std::ws, s)', look: 'std::ws', note: 'ws skips the line end left behind.' },
      },
    },
    printing: {
      code: 'std::cout << n\nstd::cout << a << " " << b\nstd::cout << std::setw(4) << n << "\\n";',
      rows: {
        stay: { code: 'std::cout << n', look: 'std::cout' },
        between: { code: 'std::cout << a << " " << b', look: '<< " " <<', means: 'you', note: 'You write the space.' },
        width: { code: 'std::cout << std::setw(4) << n << "\\n";', look: 'setw', note: 'Holds for the next value only.' },
      },
    },
    fast: {
      code: 'std::cout << 1 << "\\n";\nstd::cout << std::flush;',
      rows: {
        read: { code: 'sync_with_stdio(false)', look: 'sync_with_stdio' },
        write: { code: '"\\n"', look: '"\\n"', note: 'std::endl hands over every line.' },
        now: { code: 'std::cout << std::flush', look: 'std::flush' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string name;
    std::getline(std::cin, name);
    std::cout << "Hello, " << name << "!\n";
}
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string a;
    std::getline(std::cin, a);
    std::string b;
    std::getline(std::cin, b);
    std::cout << b << " " << a << "\n";
}
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    std::cout << a + b << "\n";
}
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
#include <iomanip>
#include <iostream>

int main() {
    std::cout << "[" << std::setw(4) << 42 << "]\n";
}
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    long long a, b;
    std::cin >> a >> b;
    std::cout << a * b << "\n";
}
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::cout << "Your name?" << "\n";
    std::string name;
    std::getline(std::cin, name);
    std::cout << "Hello, " << name << "!\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    std::string name;
    std::getline(std::cin, name);
    std::cout << "Hello, " << name << "!\n";
}
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string name;
    std::cin >> name;
    std::cout << "Hello, " << name << "!\n";
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'Hello, Asha!\n',
      why: '>> reads one word and stops at the space. getline reads the whole line.',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    std::string name;
    std::getline(std::cin, name);
    std::cout << "Hello, " << name << "!\n";
}
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
#include <iostream>

int main() {
    char a, b;
    std::cin >> a >> b;
    std::cout << a + b << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '105\n',
      why: 'a and b are characters, so their codes 52 and 53 were added. Make them int.',
      fix: prog`
#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    std::cout << a + b << "\n";
}
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
#include <iostream>

int main() {
    int a = 3;
    int b = 4;
    std::cout << a << b << "\n";
}
`,
      line: 6,
      kind: 'wrong',
      shows: '34\n',
      why: 'Nothing adds a space for you. Send one between the two numbers.',
      fix: prog`
#include <iostream>

int main() {
    int a = 3;
    int b = 4;
    std::cout << a << " " << b << "\n";
}
`,
      out: '3 4\n',
    },
    flush: { none: true, instead: 'std::cout hands over by itself when the program ends. Java and Go writers wait for you to say so.' },
  },
  arrange: {
    multiply: {
      before: '#include <iostream>\n\nint main() {\n    std::ios::sync_with_stdio(false);\n    std::cin.tie(nullptr);\n    long long a = 0;\n    long long b = 0;',
      lines: [
        '    std::cin >> a >> b;',
        '    long long area = a {{*|+|-}} b;',
        '    std::cout << area << "\\n";',
      ],
      after: '}',
      out: '42\n',
    },
    double: {
      before: '#include <iostream>\n\nint main() {\n    int n = 0;',
      lines: [
        '    std::cin >> n;',
        '    n = n * {{2|1|3}};',
        '    std::cout << n << "\\n";',
      ],
      after: '}',
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string city;
    std::getline(std::cin, city);
    std::cout << city << "\n";
}
`,
      idiom: '`std::getline` for a whole line, `>>` for one word.',
    },
    surname: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string first;
    std::getline(std::cin, first);
    std::string last;
    std::getline(std::cin, last);
    std::cout << first << " " << last << "\n";
}
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
#include <iostream>

int main() {
    int width = 3;
    int height = 4;
    std::cout << width * height << "\n";
}
`,
      idiom: '`std::cin >> width >> height;` skips spaces and line ends by itself.',
    },
    column: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    std::cout << a << "\n";
    std::cout << b << "\n";
    std::cout << c << "\n";
}
`,
      idiom: 'In C++20, `std::format("{:5}", a)` does the same in one piece.',
    },
    three: {
      starter: prog`
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    long long a, b, c;
    std::cin >> a >> b >> c;
    // print the sum the fast way
}
`,
      idiom: 'These two lines at the top, and `"\\n"` in place of `std::endl`: every contest program has them.',
    },
  },
  questions: {
  },
}
export default pack
