import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Characters and strings in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-text-codes': prog`
std::string word = "{=word}";   // @start,read
int code = word[0];   // @print
std::cout << code << "\n";   // @print
`,
    'pl-text-utf8': prog`
std::string s = "aéन🙂";   // @start,char
std::cout << s.size() << "\n";   // @count
`,
    'pl-text-escape': prog`
std::string s = "a\t\"";   // @start,plain,pair
std::cout << s << "\n";   // @print
`,
    'pl-text-join': prog`
std::string name = "Asha";   // @start
int score = 92;   // @number
std::string line = name + ": "   // @convert,join
  + std::to_string(score);   // @convert,join
std::cout << line << "\n";   // @print
`,
    'pl-text-change': prog`
std::string s = "cat";   // @start
s[0] = 'b';   // @change
std::cout << s << "\n";   // @print
`,
  },
  syntax: {
    bytes: [
      ['static_cast<int>', 'make it an ordinary int'],
      '(',
      ['s', 'the text नमस्ते'],
      '.',
      ['size()', 'size counts bytes already: 18'],
      ')',
    ],
    code: [
      ['static_cast<int>', 'the character as a number: 65'],
      '(',
      ['\'A\'', 'one character, in single quotes'],
      ')',
    ],
    length: [
      ['s', 'a std::string holding "नमस्ते"'],
      '.',
      ['size()', 'counts bytes, not letters: 18'],
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      'std::format("',
      ['{}', 'a gap for any value'],
      ': ',
      ['{}', 'the next gap'],
      '", ',
      ['name, score', 'what goes in, in order'],
      ')',
    ],
    equal: [
      ['a', 'one text'],
      ' ',
      ['==', 'same letters?'],
      ' ',
      ['b', 'the other text'],
    ],
  },
  bridge: {
    characters: {
      code: 'static_cast<int>(\'A\')\nstatic_cast<char>(\'A\' + 1)',
      rows: {
        type: { code: 'char', look: 'char', means: 'byte', note: 'One byte.' },
        quote: { code: '\'A\'', look: '\'A\'', note: 'Double quotes make a text, even with one letter.' },
        code: { code: 'static_cast<int>(\'A\')', look: 'static_cast<int>' },
        next: { code: 'static_cast<char>(\'A\' + 1)', look: 'static_cast<char>' },
      },
    },
    lengths: {
      code: 's.size()',
      rows: {
        length: { code: 's.size()', look: 's.size()', means: 'bytes', note: 'Counts bytes.' },
        chars: { none: true, instead: 'No ready-made count. A std::u32string holds one character per place.' },
        bytes: { code: 's.size()', look: 'size()' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"\nR"(C:\\docs)"',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { code: 'R"(C:\\docs)"', look: 'R"( )"' },
        many: { code: 'R"(one\ntwo)"', look: 'R"( )"' },
      },
    },
    joining: {
      code: 'a + b\nstd::to_string(n)',
      rows: {
        join: { code: 'a + b', look: 'a + b' },
        number: { code: 'std::to_string(n)', look: 'to_string' },
        template: { code: 'std::format("{}: {}", name, n)', look: '{}', note: 'Needs #include <format>.' },
      },
    },
    changing: {
      code: 'a == b\ns[0] = \'b\';',
      rows: {
        same: { code: 'a == b', look: '==' },
        order: { code: 'a < b', look: '<' },
        change: { code: 's[0] = \'b\';', look: 's[0] = ', means: 'in', note: 'Changes s itself.' },
        upper: { none: true, instead: 'Letter by letter, with std::toupper.' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
#include <iostream>

int main() {
    std::cout << static_cast<char>('A' + 2) << "\n";
}
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "नमस्ते";
    std::cout << s.size() << "\n";
}
`,
      out: '18\n',
      ask: { options: ['6', '4', '18', '1'], answer: 2, miss: ['That is the number of characters. Your language counts bytes here.', 'You see four shapes, but the computer stores more than that.', '', 'It is one word, but the question is its length.'], why: 'Your language counts bytes here, and each of the 6 characters takes 3 bytes.' },
    },
    'count-escape': {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "a\tb";
    std::cout << s.size() << "\n";
}
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string a = "1";
    std::string b = "2";
    std::cout << a + b << "\n";
}
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string a = "Zebra";
    std::string b = "apple";
    std::cout << std::boolalpha << (a < b) << "\n";
}
`,
      out: 'true\n',
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
#include <iostream>

int main() {
    std::cout << 'A' + 1 << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '66\n',
      why: 'A character plus a number is a number, 66. Turn it back into a char.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << static_cast<char>('A' + 1) << "\n";
}
`,
      out: 'B\n',
    },
    face: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "🙂";
    std::cout << s.size() << "\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: '4\n',
      why: 'size() counts bytes, and an emoji takes 4. A u32string keeps one character in each place.',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    std::u32string s = U"🙂";
    std::cout << s.size() << "\n";
}
`,
      out: '1\n',
    },
    path: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "D:\notes" << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << "D:\\notes" << "\n";
}
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
#include <iostream>

int main() {
    std::cout << "Total: " + 3 + 4 << "\n";
}
`,
      line: 4,
      kind: 'wrong',
      shows: '\n',
      why: 'A text in quotes plus 7 means "start 7 characters later", so nothing is left. Send the pieces one by one.',
      fix: prog`
#include <iostream>

int main() {
    std::cout << "Total: " << 3 + 4 << "\n";
}
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "cat";
    s[0] = "b";
    std::cout << s << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:12: error: invalid conversion from ‘const char*’ to ‘__gnu_cxx::__alloc_traits<std::allocator<char>, char>::value_type’ {aka ‘char’} [-fpermissive]\n    6 |     s[0] = "b";\n      |            ^~~\n      |            |\n      |            const char*',
      match: 'invalid conversion',
      why: 's[0] is one character, and "b" in double quotes is a text. Use single quotes.',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "cat";
    s[0] = 'b';
    std::cout << s << "\n";
}
`,
      out: 'bat\n',
    },
  },
  arrange: {
    'three-on': {
      before: '#include <iostream>\n\nint main() {',
      lines: [
        '    int code = \'a\';',
        '    code = code + {{3|2|4}};',
        '    std::cout << static_cast<char>(code) << "\\n";',
      ],
      after: '}',
      out: 'd\n',
    },
    build: {
      before: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string line = "Asha";',
      lines: [
        '    line += {{": "|" : "|":"}};',
        '    line += "92";',
        '    std::cout << line << "\\n";',
      ],
      after: '}',
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads d.
    char d;
    std::cin >> d;

    std::cout << d * 2 << "\n";
}
`,
      idiom: '`d - \'0\'` is the usual way. Everybody who reads C++ knows it.',
    },
    room: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    int left = 20;
    std::cout << s << " " << left << "\n";
}
`,
      idiom: '`s.size()` counts bytes, so this is all there is to it.',
    },
    quoted: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name.
    std::string name;
    std::getline(std::cin, name);

    std::cout << name << "\n";
}
`,
      idiom: 'A raw text needs no doubling: `R"("C:\\)"`.',
    },
    report: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name, right and total.
    std::string name;
    int right, total;
    std::cin >> name >> right >> total;

    std::cout << name << "\n";
}
`,
      idiom: 'In C++20, `std::format("{} scored {} of {}", name, right, total)` reads better.',
    },
    hat: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    std::cout << s << "\n";
}
`,
      idiom: '`s.front() = \'h\';` says the same in words.',
    },
  },
  questions: {
    'pt-chg-still': { prompt: '`s` is "cat". A line says `std::toupper(s[0]);` and doesn’t store the answer. What is `s` now?', miss: ['It looks at one letter only, and it doesn’t write into s.', 'Nothing was taken out of s.', '', 'It would be, with `s[0] = std::toupper(s[0]);`.'], explain: '`std::toupper` gets a copy of the letter and hands back C. Nobody keeps it. Your own text can change, but only where you write into it.' },
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
