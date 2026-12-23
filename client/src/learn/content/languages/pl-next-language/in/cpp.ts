import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from C++ and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-next-groups': prog`
int a = {=a}, b = {=b};         // @start
std::cout << a / b;     // @group,done
`,
    'pl-next-shared': prog`
std::vector<int> marks =
  {{=marks}};         // @start
auto ranked = marks;    // @copy,other
ranked[0] = 0;          // @change
std::cout << marks[0];  // @first
`,
    'pl-next-bytes': prog`
std::string name =
  "{=name}";            // @start,letters
std::cout << name.size(); // @bytes,done
`,
    'pl-next-missing': prog`
std::map<std::string, int>
  stock = {{"tea", 3},  // @start
           {"pen", 5}}; // @start
std::cout               // @look,answer,group
  << stock["{=key}"];   // @look,answer,group
`,
  },
  syntax: {
    exact: [
      ['7 / 2', 'two whole numbers: the part after the point is gone'],
      '\n',
      ['7 / 2.0', 'one number with a point makes it exact'],
      '\n',
      ['-1 % 24', 'keeps the minus sign: -1'],
    ],
    copy: [
      'auto ranked = ',
      ['marks', 'copies the whole vector'],
      ';\nauto',
      ['&', 'no copy: a second name'],
      ' same = marks;\n',
      ['std::sort(ranked.begin(), ranked.end())', 'sorts it in place'],
      ';',
    ],
    letters: [
      ['name.size()', 'counts bytes: é is two of them'],
      '\n',
      ['a == b', 'true when all letters are equal'],
      '\n',
      ['(c & 0xC0) != 0x80', 'true for the byte that starts a letter'],
    ],
    maybe: [
      'if (',
      ['stock.count(name)', '1 if the key is there, 0 if not'],
      ') std::cout << ',
      ['stock.at(name)', 'its value; an error if it is missing'],
      ';\nint n = ',
      ['stock[name]', 'makes the key with 0 if it is missing'],
      ';',
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = a / b;
exact = static_cast<double>(a) / b;
clock = (hour % 24 + 24) % 24;
`,
      rows: {
        whole: { code: 'a / b', look: '/ whole' },
        exact: {
          code: 'static_cast<double>(a) / b',
          look: 'static_cast /',
          means: 'exact',
          note: 'Turn one of them into a `double` before dividing.',
        },
        clock: { code: '(hour % 24 + 24) % 24', look: '%+%', means: 'up', note: 'A plain `%` keeps the minus sign.' },
      },
    },
    text: {
      code: prog`
if (a == b) {
    std::cout << a.size();
}
`,
      rows: {
        equal: {
          code: 'a == b',
          look: '==',
          means: 'letters',
          note: 'For `std::string`. Two `char *` compare addresses, as in C.',
        },
        letters: { code: 'a.size()', look: '.size()', means: 'bytes', note: 'Bytes, not letters: é is two.' },
      },
    },
    maybe: {
      code: prog`
if (stock.count(name)) {
    std::cout << stock[name];
}
`,
      rows: {
        has: { code: 'stock.count(name)', look: 'count()' },
        get: {
          code: 'stock[name]',
          look: '[]',
          means: 'zero',
          note: 'When it is missing, it is made, with 0. `at` stops instead.',
        },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
#include <iostream>

int main() {
    std::cout << -1 % 24 << "\n";
}
`,
      out: '-1\n',
      ask: {
        answer: 1,
        miss: ['That is what Python says. Here the rest keeps the minus sign.', '', 'The sign is not dropped.'],
        why: 'The rest has the sign of the first number. Add 24 and take the rest again.',
      },
    },
    order: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {10, 9, 100, 1};
    std::sort(marks.begin(), marks.end());
    for (int mark : marks) std::cout << mark << " ";
    std::cout << "\n";
}
`,
      out: '1 9 10 100 \n',
    },
    equal: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string first = "sea";
    std::string second = "se";
    second += "a";
    std::cout << (first == second ? "same" : "different") << "\n";
}
`,
      out: 'same\n',
    },
    absent: {
      code: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock = {{"tea", 3}};
    std::cout << stock["pen"] << "\n";
}
`,
      out: '0\n',
    },
  },
  breaks: {  },
  arrange: {
    median: {
      before: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
`,
      lines: [
        '    std::vector<int> marks = {72, 9, 100, 45};',
        '    {{auto|auto&}} ranked = marks;',
        '    std::sort(ranked.begin(), ranked.end());',
        '    double middle = (ranked[1] + ranked[2]) / {{2.0|2}};',
        '    std::cout << {{marks[0]|ranked[0]}} << " " << middle << "\\n";',
      ],
      after: prog`
}
`,
      out: '72 58.5\n',
    },
    ask: {
      before: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock = {{"tea", 3}, {"pen", 0}};
`,
      lines: [
        '    for (std::string name : {"tea", "pen", "cup"}) {',
        '        if ({{stock.count(name)|stock[name] > 0}}) {',
        '            std::cout << name << " " << stock[name] << "\\n";',
        '        } else {',
        '            std::cout << name << " none\\n";',
        '        }',
        '    }',
      ],
      after: prog`
}
`,
      out: 'tea 3\npen 0\ncup none\n',
      free: [[5, 6]],
    },
  },
  makes: {
    share: {
      starter: prog`
#include <iostream>

int main() {
    int a, b, hour, shift;
    std::cin >> a >> b >> hour >> shift;
    std::cout << "each " << a << b << hour << shift << "\n";
}
`,
      idiom: '`std::format("{:.1f}", x)` says it shorter, from C++20 on.',
    },
    marks: {
      starter: prog`
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks(4);
    for (int& mark : marks) std::cin >> mark;
    std::cout << "first " << marks[0] << "\n";
}
`,
      idiom: '`std::ranges::sort(ranked)` is the newer way, from C++20 on.',
    },
    words: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string a, b;
    std::cin >> a >> b;
    std::cout << "same " << a << b << "\n";
}
`,
      idiom: 'For real text work, a library such as ICU knows what a letter is.',
    },
    stock: {
      starter: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock;
    std::string command, name;
    while (std::cin >> command >> name) {
        if (command == "put") {
            std::cin >> stock[name];
        }
    }
}
`,
      idiom: '`stock.find(name)` looks once, where `count` and `[ ]` look twice.',
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> marks = {72, 9, 100, 45};
`,
          look: 'cpp-list',
          note: 'Each part of the library is included by name, and the program starts at `main`.',
        },
        copy: {
          code: prog`
    auto ranked = marks;
`,
          look: 'let b=a',
          means: 'copies',
          note: 'The whole vector is copied. `auto&` would make a second name instead.',
        },
        sort: {
          code: prog`
    std::sort(ranked.begin(), ranked.end());
`,
          look: 'std::sort',
          note: 'From the beginning to the end: you could sort only a part.',
        },
        first: {
          code: prog`
    std::cout << "first " << marks[0] << "\n";
`,
          look: 'cout',
          says: 'first 72',
          note: 'Only the copy was sorted.',
        },
        middle: {
          code: prog`
    std::cout << "middle " << (ranked[1] + ranked[2]) / 2 << "\n";
`,
          look: 'cout',
          says: 'middle 58',
          note: 'Two whole numbers give a whole number. Divide by `2.0`.',
        },
        name: {
          code: prog`
    std::cout << "letters " << std::string("José").size() << "\n";
}
`,
          look: 'cout',
          says: 'letters 5',
          note: '`size` counts bytes, and é takes two.',
        },
      },
      out: 'first 72\nmiddle 58\nletters 5\n',
    },
  },
}
export default pack
