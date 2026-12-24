import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in C++: std::string. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main; `more` adds headers in front of <string>. */
export const main = (body: string, more: string[] = []) =>
  `${['iostream', 'string', ...more].sort().map((h) => `#include <${h}>\n`).join('')}\nint main() {\n${body}}\n`

/** Reads one line. */
export const read = '    std::string s;\n    std::getline(std::cin, s);\n'
export const readTwo = '    std::string text, w;\n    std::getline(std::cin, text);\n    std::getline(std::cin, w);\n'
const starter = main(`${read}\n    // your code here\n`)

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-str-find': prog`
auto at = text.find(word);           // @start,miss
if (at != std::string::npos)
    std::cout << at << "\n";         // @found
else
    std::cout << "npos\n";           // @none
`,
    'pl-str-slice': prog`
std::string s = "report.pdf";        // @start
auto part =
    s.substr(start, end - start);    // @ends,take
std::cout << part;
`,
    'pl-str-split': prog`
std::vector<std::string> fields;
std::string field;
std::istringstream in(text + ",");   // @start
while (getline(in, field, ',')) {
    fields.push_back(field);         // @cut,last
}
std::cout << fields.size();          // @after
`,
    'pl-str-build': prog`
std::string s;
for (char c : word) {     // @start
    s = s + c;            // @add
}
std::string b;            // @room
for (char c : word) {
    b += c;               // @push
}
std::cout << b << "\n";   // @after
`,
    'pl-str-parse': prog`
int n = 0;                         // @start
for (char c : text) {
    if (c < '0' || c > '9')        // @bad
        return 1;
    n = n * 10 + (c - '0');        // @digit
}
std::cout << n << "\n";            // @after
`,
  },
  syntax: {
    search: [
      ['auto at', 'a position, or npos'],
      ' = ',
      ['s.find("at")', 'where it starts for the first time'],
      ';\nif (at != ',
      ['std::string::npos', 'a huge number that means: it is not there'],
      ') {\n    std::cout << at << "\\n";\n}\nif (',
      ['s.starts_with("the")', 'only yes or no: true or false'],
      ') {\n    std::cout << "yes\\n";\n}',
    ],
    slice: [
      'std::string s = "2026-12-11";\nstd::cout << s.substr(',
      ['5', 'start here'],
      ', ',
      ['2', 'how many, not where to stop'],
      ') << "\\n";\nstd::cout << s.substr(',
      ['8', 'no count: up to the last one'],
      ') << "\\n";\nstd::cout << s.substr(',
      ['s.size() - 2', 'the last two'],
      ') << "\\n";',
    ],
    split: [
      ['std::istringstream in(line);', 'read from a text as if it were input'],
      '\nstd::string field;\nwhile (',
      ["std::getline(in, field, ',')", 'read up to the next comma'],
      ') {\n    std::cout << field << "\\n";\n}\nstd::istringstream more("to  be or");\nwhile (',
      ['more >> field', 'read one word, however many spaces'],
      ') {\n    std::cout << field << "\\n";\n}',
    ],
    build: [
      ['std::string s;', 'an empty text that can grow'],
      '\nfor (int i = 1; i < 4; i++) {\n    ',
      ['s +=', 'add at the end, in place'],
      ' ',
      ['std::to_string(i)', 'the number as text'],
      ';\n}',
    ],
    parse: [
      'std::size_t used = 0;\n',
      ['try {', 'this may go wrong'],
      '\n    int n = ',
      ['std::stoi(s, &used)', 'reads the digits, and says how many it used'],
      ';\n    if (',
      ['used == s.size()', 'nothing was left over'],
      ') std::cout << n + 1 << "\\n";\n} ',
      ['catch (const std::exception&)', 'no digits at all, or too big'],
      ' {\n    std::cout << "not a number\\n";\n}',
    ],
  },
  bridge: {
    search: {
      code: 'auto at = s.find("at");\nif (at != std::string::npos) {\n    std::cout << at << "\\n";\n}',
      rows: {
        first: { code: 's.find("at")', look: 'find' },
        missing: { code: 'std::string::npos', look: 'npos', note: 'The biggest size there is. It is not −1, and it is not false.' },
        whether: { code: 's.find("at") != std::string::npos', look: 'npos', note: '`s.contains("at")` from C++23.' },
        begins: { code: 's.starts_with("the")', look: 'starts_with' },
        last: { code: 's.rfind("at")', look: 'rfind' },
      },
    },
    slice: {
      code: 'std::cout << s.substr(5, 2) << "\\n";\nstd::cout << s.substr(8) << "\\n";',
      rows: {
        middle: { code: 's.substr(5, 2)', look: 'substr(5, 2)', note: 'Start and **count**. Not start and end.' },
        tail: { code: 's.substr(8)', look: 'substr(8)' },
        three: { code: 's.substr(s.size() - 3)', look: 'size - 3' },
        copy: { code: 's.substr(5, 2)', look: 'substr(5, 2)', means: 'copy', note: 'Yes, a new text.' },
      },
    },
    split: {
      code: 'std::istringstream in(s);\nstd::string field;\nwhile (std::getline(in, field, \',\')) {\n    std::cout << field << "\\n";\n}',
      rows: {
        comma: { code: "std::getline(in, field, ',')", look: 'getline', note: 'There is no ready-made split.' },
        end: { code: "std::getline(in, field, ',')", look: 'getline', means: 'dropped', note: 'Only 2 fields. Add one more comma to keep the last empty one.' },
        words: { code: 'in >> field', look: '>>' },
        join: { none: true, instead: 'A loop with `+=`.' },
      },
    },
    build: {
      code: 'std::string s;\nfor (char c : word) {\n    s += c;\n}\nstd::cout << s << "\\n";',
      rows: {
        change: { code: "s[0] = 'J';", look: "[0] = 'J'" },
        add: { code: 's += piece;', look: '+=', means: 'grow' },
        finish: { code: 's', look: 'itself', note: 'It is a text all the time.' },
        reverse: { code: 'std::reverse(s.begin(), s.end())', look: 'std::reverse', note: 'In place.' },
      },
    },
    parse: {
      code: 'int n = std::stoi(s);\nstd::cout << n + 1 << "\\n";',
      rows: {
        trim: { none: true, instead: 'Find the first and last letter that isn’t a space, and take `substr`. `stoi` skips spaces in front.' },
        lower: { code: 'std::tolower(c)', look: 'tolower', note: 'One letter at a time.' },
        replace: { code: "std::replace(s.begin(), s.end(), ' ', '-')", look: 'std::replace', means: 'all', note: 'One letter for one letter.' },
        number: { code: 'std::stoi(s)', look: 'stoi' },
        bad: { code: 'std::stoi("12x")', look: 'stoi', means: 'front', note: '12, and no error. Only `"x12"` throws.' },
      },
    },
  },
  labs: {
    where: {
      code: main(prog`
    std::string s = "the cat sat";
    std::cout << "first " << s.find("at") << "\n";
    std::cout << "last " << s.rfind("at") << "\n";
    bool dog = s.find("dog") != std::string::npos;
    std::cout << "dog " << (dog ? "yes" : "no") << "\n";
`),
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: main(prog`
    std::string date = "2026-12-11";
    std::cout << "year " << date.substr(0, 4) << "\n";
    std::cout << "month " << date.substr(5, 2) << "\n";
    std::cout << "day " << date.substr(8) << "\n";
`),
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: main(prog`
    std::string line = "ravi,19,,Pune";
    std::vector<std::string> fields;
    std::istringstream in(line);
    std::string field;
    while (std::getline(in, field, ',')) {
        fields.push_back(field);
    }
    std::cout << fields.size() << " fields\n";
    for (const std::string& f : fields) {
        std::cout << "[" << f << "]\n";
    }
`, ['sstream', 'vector']),
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: main(prog`
    std::string s;
    std::size_t again = 0;
    for (int i = 0; i < 1000; i++) {
        again += s.size();        // the old letters, copied
        s = s + "x";              // with s += "x" there is no new text
    }
    std::cout << "letters " << s.size() << "\n";
    std::cout << "copied again " << again << "\n";
`),
      out: 'letters 1000\ncopied again 499500\n',
    },
    clean: {
      code: main(prog`
    std::string s = "  Asha Rao ";
    auto first = s.find_first_not_of(' ');
    auto last = s.find_last_not_of(' ');
    s = s.substr(first, last - first + 1);
    for (char& c : s) {
        c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
        if (c == ' ') c = '-';
    }
    std::cout << s << "\n";
`, ['cctype']),
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: main(prog`
    std::string s = "the cat sat";
    if (s.find("the")) {
        std::cout << "found\n";
    } else {
        std::cout << "not found\n";
    }
`),
      line: 6,
      kind: 'wrong',
      shows: 'not found\n',
      why: '`find` gives 0, and 0 counts as false. If it were missing you would get `npos`, and that counts as true!',
      fix: main(prog`
    std::string s = "the cat sat";
    if (s.find("the") != std::string::npos) {
        std::cout << "found\n";
    } else {
        std::cout << "not found\n";
    }
`),
      out: 'found\n',
    },
    month: {
      code: main(prog`
    std::string date = "2026-12-11";
    std::cout << date.substr(5, 7) << "\n";
`),
      line: 6,
      kind: 'wrong',
      shows: '12-11\n',
      why: 'The second number is a **count**, not an end. It asked for 7 characters, and only 5 were left.',
      fix: main(prog`
    std::string date = "2026-12-11";
    std::cout << date.substr(5, 2) << "\n";
`),
      out: '12\n',
    },
    'two-spaces': {
      code: main(prog`
    std::istringstream in("red  blue");
    std::string word;
    int words = 0;
    while (std::getline(in, word, ' ')) {
        words++;
    }
    std::cout << words << "\n";
`, ['sstream']),
      line: 9,
      kind: 'wrong',
      shows: '3\n',
      why: '`getline` stops at every single space. Between the two spaces lies an empty word.',
      fix: main(prog`
    std::istringstream in("red  blue");
    std::string word;
    int words = 0;
    while (in >> word) {
        words++;
    }
    std::cout << words << "\n";
`, ['sstream']),
      out: '2\n',
    },
    capital: {
      code: main(prog`
    std::string name = "jo";
    name[0] = "J";
    std::cout << name << "\n";
`),
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:15: error: invalid conversion from ‘const char*’ to ‘char’ [-fpermissive]\n    6 |     name[0] = "J";\n      |               ^~~\n      |               |\n      |               const char*\n',
      match: 'invalid conversion from',
      why: '`"J"` in double quotes is a text. One place holds one character, and that is written with single quotes.',
      fix: main(prog`
    std::string name = "jo";
    name[0] = 'J';
    std::cout << name << "\n";
`),
      out: 'Jo\n',
    },
    'text-sum': {
      code: main(prog`
    std::istringstream in("5 3");
    std::string a, b;
    in >> a >> b;
    std::cout << a + b << "\n";
`, ['sstream']),
      line: 7,
      kind: 'wrong',
      shows: '53\n',
      why: 'Both pieces are texts, so `+` joins them.',
      fix: main(prog`
    std::istringstream in("5 3");
    int a, b;
    in >> a >> b;
    std::cout << a + b << "\n";
`, ['sstream']),
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string s = "aaaa";\n    int count = 0;\n    auto at = s.find("aa");',
      lines: ['    while (at {{!=|==}} std::string::npos) {', '        count++;', '        at = s.find("aa", at + {{2|1}});'],
      after: '    }\n    std::cout << count << "\\n";\n}',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string s = "report.final.pdf";',
      lines: ['    auto dot = s.{{rfind|find}}(".");', '    std::string name = s.substr({{0, dot|dot}});', '    std::string ending = s.substr({{dot + 1|dot}});'],
      after: '    std::cout << name << "\\n" << ending << "\\n";\n}',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: '#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::vector<std::string> words = {"red", "green", "blue"};',
      lines: ['    std::string out;', '    for (std::size_t i = 0; i < words.size(); i++) {', '        if (i {{> 0|>= 0}}) {', '            out += ", ";', '        }', '        out += words[i];'],
      after: '    }\n    std::cout << out << "\\n";\n}',
      out: 'red, green, blue\n',
    },
    backwards: {
      before: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string s = "stressed";\n    int n = static_cast<int>(s.size());',
      lines: ['    std::string out;', '    for (int i = {{n - 1|n - 2}}; i {{>= 0|> 0}}; i--) {', '        out += s[i];', '    }', '    std::cout << out << "\\n";'],
      after: '}',
      out: 'desserts\n',
    },
    digits: {
      before: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string s = "407";',
      lines: ['    int n = 0;', '    for (char c : s) {', "        int d = c - {{'0'|0}};", '        n = n {{* 10|* 1}} + d;', '    }', '    std::cout << n + 1 << "\\n";'],
      after: '}',
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: 'Compare with `std::string::npos`, never with −1.', starter: main(`${readTwo}\n    // your code here\n`) },
    'after-at': { idiom: 'In C++17, `if (auto at = s.find(\'@\'); at != std::string::npos)` keeps `at` inside.', starter },
    'sum-fields': { idiom: '`std::getline` with a third argument is the usual way to split.', starter: main(`${read}\n    // your code here\n`, ['sstream']) },
    squeeze: { idiom: '`std::unique` does exactly this: `s.erase(std::unique(s.begin(), s.end()), s.end());`.', starter },
    double: { idiom: '`std::from_chars` in `<charconv>` does it without exceptions.', starter },
  },
  questions: {
    'st-sea-none': { code: 's.find("dog")', options: ['std::string::npos', '0', '-1'], answer: 0, miss: ['', '0 is a real position: the text would begin with dog.', 'Positions have no minus here. npos is the biggest one there is.'], explain: 'npos is a huge number, not −1 and not false. Compare with it by name.' },
    'st-spl-end': { code: 'std::istringstream in("a,b,");\nstd::string field;\nint n = 0;\nwhile (std::getline(in, field, \',\')) n++;\nstd::cout << n;', answer: 2, explain: 'After the last comma nothing is left to read, so getline stops. The empty field at the end is lost.' },
    'st-bld-place': { code: 'std::string s = "jo";\ns[0] = \'J\';', answer: 0, miss: ['', 'The text is a block of letters, and you may write into it.', 'Nothing is wrong here. The letters may be changed.'], explain: 'A `std::string` may be changed in place.' },
    'st-prs-abc': { code: 'std::stoi("abc")', options: ['It gives 0', 'It gives npos', 'It throws std::invalid_argument'], answer: 2, miss: ['Then you could not tell it from the text “0”.', 'That is what a search gives when it finds nothing.', ''], explain: 'But `std::stoi("12x")` gives 12 and says nothing. Look at how many letters it used.' },
  },
}
export default pack
