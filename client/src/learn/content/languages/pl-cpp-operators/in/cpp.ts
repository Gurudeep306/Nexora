import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Operator overloading. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-ope-plus': prog`
struct Money { int rs, ps; };
Money operator+(const Money& l,  // @call
                const Money& r) {
  int sum = l.ps + r.ps;         // @sum
  return {l.rs + r.rs + sum / 100,
          sum % 100};            // @return
}
Money a{…}, b{…};                // @start
Money c = a + b;                 // @after
`,
    'pl-cpp-ope-print': prog`
std::ostream& operator<<(
    std::ostream& out,
    const Point& p) {
  out << "(" << p.x << ", "     // @own
      << p.y << ")";
  return out;                   // @back
}
Point p{{=x}, {=y}};              // @start
std::cout << p                  // @first
          << "!";               // @second
// all printed   @after
`,
    'pl-cpp-ope-three': prog`
struct Version {
  int major, minor;             // @member
  auto operator<=>(             // @answer
      const Version&) const
      = default;
};
Version a{{=a}};                // @start
Version b{{=b}};                // @start
std::cout << (a < b);           // @after
`,
    'pl-cpp-ope-grid': prog`
class Grid {
  int width = 4;
  std::vector<int> data;
public:
  int& operator()(int r, int c) { // @ask
    return data[r * width         // @skip
                + c];             // @place
  }
};
Grid g;                           // @start
g(row, col) = 7;                  // @write
std::cout << g(row, col);         // @after
`,
  },
  syntax: {
    plus: [
      'struct Vec {\n    int x, y;\n    ',
      ['Vec& operator+=(const Vec& o)', 'a member: changes the left side'],
      ' {\n        x += o.x; y += o.y;\n        ',
      ['return *this;', 'hand the changed object back'],
      '\n    }\n};\n\n',
      ['Vec operator+(Vec a, const Vec& b)', 'a free function: makes a new one'],
      ' {\n    return a += b;\n}\n\nVec c = ',
      ['a + b', 'calls operator+(a, b)'],
      ';',
    ],
    print: [
      ['std::ostream&', 'hand the stream back, for the next <<'],
      ' ',
      ['operator<<', 'the name of the function'],
      '(',
      ['std::ostream& out', 'the left side: any stream'],
      ', ',
      ['const Point& p', 'the right side: only read it'],
      ') {\n    return ',
      ['out << p.x << " " << p.y', 'print the parts; the result is out again'],
      ';\n}',
    ],
    default: [
      'struct Version {\n    int major, minor;\n    ',
      ['auto', 'the kind of order; let the compiler choose'],
      ' ',
      ['operator<=>', 'less, equal or greater'],
      '(const Version&) const ',
      ['= default;', 'compare member by member, in this order'],
      '\n};\n\n',
      ['a < b', 'works now, and so do <=, >, >=, == and !='],
    ],
    index: [
      'class Row {\n    std::vector<int> v;\npublic:\n    ',
      ['int&', 'the cell itself, so that = can write into it'],
      ' ',
      ['operator[](int i)', 'called by row[i]'],
      ' { return v[i]; }\n    ',
      ['const int& operator[](int i) const', 'for a const Row: only reading'],
      ' { return v[i]; }\n    ',
      ['int operator()(int a, int b)', 'called by row(a, b), with as many arguments as you like'],
      ';\n};',
    ],
  },
  bridge: {},
  labs: {
    steps: {
      code: prog`
#include <iostream>

struct Vec {
    int x, y;
    Vec& operator+=(const Vec& o) {
        x += o.x;
        y += o.y;
        return *this;
    }
};

Vec operator+(Vec a, const Vec& b) { return a += b; }

int main() {
    Vec a{1, 2}, b{3, 4};
    a += b;
    std::cout << a.x << " " << a.y << "\n";
    Vec c = a + b;
    std::cout << c.x << " " << c.y << "\n";
}
`,
      out: '4 6\n7 10\n',
    },
    'to-text': {
      code: prog`
#include <iostream>
#include <sstream>

struct Point { int x, y; };

std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << "(" << p.x << ", " << p.y << ")";
}

int main() {
    std::ostringstream text;
    text << Point{3, 4};
    std::cout << text.str().size() << "\n";
}
`,
      out: '6\n',
    },
    'member-order': {
      code: prog`
#include <algorithm>
#include <compare>
#include <iostream>
#include <string>
#include <vector>

struct Card {
    int rank;
    std::string suit;
    auto operator<=>(const Card&) const = default;
};

int main() {
    std::vector<Card> hand = {{9, "clubs"}, {2, "spades"}, {9, "spades"}};
    Card best = *std::max_element(hand.begin(), hand.end());
    std::cout << best.rank << " of " << best.suit << "\n";
}
`,
      out: '9 of spades\n',
    },
    adder: {
      code: prog`
#include <iostream>

class Adder {
public:
    int operator()(int x) {
        sum += x;
        return sum;
    }
private:
    int sum = 0;
};

int main() {
    Adder add;
    std::cout << add(1) << " ";
    std::cout << add(2) << " ";
    std::cout << add(3) << "\n";
}
`,
      out: '1 3 6\n',
    },
  },
  breaks: {
    'changes-left': {
      code: prog`
#include <iostream>

struct Money { int rs; };

Money operator+(Money& a, const Money& b) {
    a.rs += b.rs;
    return a;
}

int main() {
    Money a{2}, b{3};
    Money c = a + b;
    std::cout << c.rs << " and " << a.rs << "\n";
}
`,
      line: [5, 6],
      kind: 'wrong',
      shows: '5 and 5\n',
      why: 'This plus changed a, because a is a reference. After 2 + 3, nobody expects the 2 to be a 5. Take the left side as a copy.',
      fix: prog`
#include <iostream>

struct Money { int rs; };

Money operator+(Money a, const Money& b) {
    a.rs += b.rs;
    return a;
}

int main() {
    Money a{2}, b{3};
    Money c = a + b;
    std::cout << c.rs << " and " << a.rs << "\n";
}
`,
      out: '5 and 2\n',
    },
    void: {
      code: prog`
#include <iostream>

struct Point { int x, y; };

void operator<<(std::ostream& out, const Point& p) {
    out << p.x << " " << p.y;
}

int main() {
    std::cout << Point{3, 4} << "\n";
}
`,
      line: [5, 6],
      kind: 'compile',
      shows: 'main.cpp:10:30: error: invalid operands of types ‘void’ and ‘const char [2]’ to binary ‘operator<<’',
      match: 'invalid operands of types ‘void’',
      why: 'The first << gives back nothing, so the second one has nothing on its left. Hand the stream back.',
      fix: prog`
#include <iostream>

struct Point { int x, y; };

std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << p.x << " " << p.y;
}

int main() {
    std::cout << Point{3, 4} << "\n";
}
`,
      out: '3 4\n',
    },
    'no-equal': {
      code: prog`
#include <iostream>

struct Point {
    int x, y;
};

int main() {
    Point a{3, 4}, b{3, 4};
    std::cout << (a == b ? "same" : "different") << "\n";
}
`,
      line: [4, 3],
      missing: true,
      kind: 'compile',
      shows: 'main.cpp:9:21: error: no match for ‘operator==’ (operand types are ‘Point’ and ‘Point’)',
      match: 'no match for ‘operator==’',
      why: 'C++ does not compare your objects unless you ask for it. One line in the class does.',
      fix: prog`
#include <iostream>

struct Point {
    int x, y;
    bool operator==(const Point&) const = default;
};

int main() {
    Point a{3, 4}, b{3, 4};
    std::cout << (a == b ? "same" : "different") << "\n";
}
`,
      out: 'same\n',
    },
    'by-value': {
      code: prog`
#include <iostream>
#include <vector>

class Row {
public:
    int operator[](int i) { return v[i]; }
private:
    std::vector<int> v = {1, 2, 3};
};

int main() {
    Row row;
    row[0] = 5;
    std::cout << row[0] << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:13:10: error: lvalue required as left operand of assignment',
      match: 'lvalue required as left operand of assignment',
      why: 'The operator gives back a copy of the number, and a copy is no place to write to. With int& it gives the cell.',
      fix: prog`
#include <iostream>
#include <vector>

class Row {
public:
    int& operator[](int i) { return v[i]; }
private:
    std::vector<int> v = {1, 2, 3};
};

int main() {
    Row row;
    row[0] = 5;
    std::cout << row[0] << "\n";
}
`,
      out: '5\n',
    },
  },
  arrange: {
    operator: {
      before: '#include <iostream>\n\nstruct Point { int x, y; };\n',
      lines: ['std::ostream& operator<<(std::ostream& out, const Point& p) {', '    out << "(" << p.{{x|y}} << ", " << p.{{y|x}} << ")";', '    return {{out|p}};', '}'],
      after: '\nint main() {\n    std::cout << Point{1, 2} << " " << Point{3, 4} << "\\n";\n}',
      out: '(1, 2) (3, 4)\n',
    },
    grid: {
      before: '#include <iostream>\n#include <vector>\n\nclass Grid {\npublic:\n    std::vector<int> data = std::vector<int>(6);',
      lines: ['    {{int&|int}} operator()(int row, int col) {', '        return data[{{row|col}} * 3 + {{col|row}}];', '    }', '};'],
      after: '\nint main() {\n    Grid g;\n    g(1, 0) = 7;\n    for (int x : g.data) std::cout << x << " ";\n    std::cout << "\\n";\n}',
      out: '0 0 0 7 0 0 \n',
    },
  },
  makes: {
    fraction: {
      starter: '#include <iostream>\n#include <numeric>\n\nstruct Fraction {\n    int top, bottom;\n};\n\n// write operator+ here\n\nint main() {\n    Fraction a, b;\n    std::cin >> a.top >> a.bottom >> b.top >> b.bottom;\n    Fraction c = a;   // a + b\n    std::cout << c.top << "/" << c.bottom << "\\n";\n}\n',
      idiom: 'Let the constructor divide by the gcd. Then every Fraction is in lowest terms, wherever it comes from.',
    },
    opening: {
      starter: '#include <iostream>\n\nstruct Time {\n    int h, m;\n};\n\nstd::ostream& operator<<(std::ostream& out, const Time&) {\n    // your code here\n    return out;\n}\n\nint main() {\n    Time open, close;\n    std::cin >> open.h >> open.m >> close.h >> close.m;\n    std::cout << open << " - " << close << "\\n";\n}\n',
      idiom: 'Many put it into the class as a `friend`, right beside the members that it prints.',
    },
    newest: {
      starter: '#include <algorithm>\n#include <compare>\n#include <iostream>\n#include <vector>\n\nstruct Version {\n    int major, minor, patch;\n    // your code here\n};\n\nint main() {\n    std::vector<Version> all;\n    char dot;\n    for (Version v; std::cin >> v.major >> dot >> v.minor >> dot >> v.patch; ) all.push_back(v);\n    Version best = all[0];   // find the newest one\n    std::cout << best.major << "." << best.minor << "." << best.patch << "\\n";\n}\n',
      idiom: 'Default `<=>` in every small value type. It costs one line, and sorting, sets and maps work at once.',
    },
    'from-the-end': {
      starter: '#include <iostream>\n#include <vector>\n\nclass Line {\npublic:\n    explicit Line(std::vector<int> items) : v(items) {}\n    // write operator[] here\nprivate:\n    std::vector<int> v;\n};\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> items(n);\n    for (int& x : items) std::cin >> x;\n    Line line(items);\n    for (int i; std::cin >> i; ) {\n        // print the item at place i\n    }\n}\n',
      idiom: 'Python does this for every list. In C++, use `v.back()` or `v.end()[-2]` instead of teaching vector new tricks.',
    },
  },
}
export default pack
