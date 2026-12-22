import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'nullptr', msg: 'Segmentation fault' },
      code: prog`
void report(std::string name) {
    const Student* s = find(name); // @find,back
    std::cout << s->mark << "\n"; // @stop
}
// in main
report(name);                    // @call,cause`,
    },
    'pl-dbg-shrink': prog`
int largest(std::vector<int> xs) {
    int best = xs[0];
    int last = xs.size() - 1;    // @done
    for (int i = 1; i < last; i++)
        if (xs[i] > best)
            best = xs[i];
    return best;
}
// in main
std::cout << largest(xs);         // @start
std::cout << largest(part);        // @cut`,
    'pl-dbg-freeze': prog`
int total = 0;                   // @start
for (int m : marks) {            // @hand
    total = m;                   // @pause,done
}
std::cout << total << "\n";`,
    'pl-dbg-halves': prog`
int lo = 0, hi = 8;              // @start
while (hi - lo > 1) {
    int mid = (lo + hi) / 2;
    if (right_after(mid))        // @look
        lo = mid;                // @right
    else
        hi = mid;                // @wrong
}
std::cout << "step " << lo + 1;  // @done`,
    'pl-dbg-table': prog`
// first version                 // @start
return y % 4 == 0;               // @first

// second version
return y % 4 == 0 && y % 100 != 0; // @second

// third version
return (y % 4 == 0
    && y % 100 != 0)
    || y % 400 == 0;             // @third,done`,
  },
  syntax: {
    message: [
      ['main.cpp', 'the file'],
      ':',
      ['11', 'the line'],
      ':',
      ['20', 'how far into the line'],
      ': ',
      ['error', 'refused; a warning would let it pass'],
      ": 'struct Student' ",
      ["has no member named 'marks'", 'what is wrong'],
      '; ',
      ["did you mean 'mark'?", 'a guess, often a good one'],
      '\n   11 |     std::cout << s.marks << "\\n";\n      |                    ',
      ['^~~~~', 'the exact spot'],
    ],
    repeat: [
      ['#include <cassert>', 'brings in assert'],
      '\n\n',
      ['assert', 'stops with file and line if not true'],
      '(',
      ['largest({4, 9})', 'the smallest list that fails'],
      ' ',
      ['== 9', 'the answer you worked out yourself'],
      ');',
    ],
    look: [
      ['std::cerr', 'the error output, beside the answer'],
      ' << ',
      ['"i=" << i', 'the name, then its value'],
      ' << ',
      ['" total=" << total', 'a second one in the same line'],
      ' << "\\n";',
    ],
    halve: [
      'int ',
      ['mid', 'the step to look at next'],
      ' = (',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') ',
      ['/ 2', 'whole numbers: the half is dropped'],
      ';',
    ],
    tests: [
      'struct Test { ',
      ['int year; bool want;', 'the input and the expected answer'],
      ' };\nstd::vector<Test> tests = {',
      ['{2024, true}', 'one record for each test'],
      ', {1900, false}};\nfor (const Test& t : tests) {\n    bool got = leap(t.year);\n    if (',
      ['got != t.want', 'only failures speak'],
      ')\n        std::cout << ',
      ['t.year << " got " << got', 'all you need to repeat it'],
      ' << "\\n";\n}',
    ],
  },
  bridge: {
    message: {
      code: prog`
const Student* s = find("Zoya");
std::cout << s->mark << "\n";`,
      rows: {
        says: { code: 'Segmentation fault', look: 'Segmentation fault' },
        line: { code: 'not in the message', look: 'nowhere', note: 'Build with `-g -fsanitize=address` to get it.' },
        before: { code: 'no', look: 'no', note: '`std::optional` makes “nothing” visible in the type.' },
      },
    },
    repeat: {
      code: prog`
assert(largest({4, 9}) == 9);`,
      rows: {
        claim: { code: 'assert(a == b);', look: 'assert' },
        fails: { code: 'Assertion failed, Aborted', look: 'stops with an error' },
        always: { code: 'unless built with -DNDEBUG', look: 'a build option', means: 'can be off' },
      },
    },
    look: {
      code: prog`
for (int i = 0; i < n; i++) {
    total = marks[i];
    std::cerr << i << " " << total << "\n";
}`,
      rows: {
        print: { code: 'std::cerr << x', look: 'stderr' },
        pause: { code: 'break 12', look: 'break in the tool', note: 'Typed in gdb, after building with `-g`.' },
        tool: { code: 'gdb', look: 'gdb' },
      },
    },
    halve: {
      code: prog`
while (hi - lo > 1) {
    mid = (lo + hi) / 2;
}`,
      rows: {
        mid: { code: '(lo + hi) / 2', look: '/' },
        loop: { code: 'while (hi - lo > 1)', look: 'while (c)' },
        early: { code: 'std::exit(0);', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
struct Test { int year; bool want; };
std::vector<Test> tests = {{2024, true}, {1900, false}};
for (const Test& t : tests)
    if (leap(t.year) != t.want)
        std::cout << t.year << "\n";`,
      rows: {
        table: { code: 'std::vector<Test>', look: 'list of records' },
        tool: { code: 'GoogleTest, Catch2', look: 'GoogleTest', note: 'C++ brings no test tool of its own.' },
        run: { code: 'ctest', look: 'ctest' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}};

const Student* find(const std::string& name) {
    for (const Student& s : students)
        if (s.name == name) return &s;
    return nullptr;
}

int main() {
    for (std::string name : {"Ravi", "Zoya"}) {
        const Student* s = find(name);
        if (s == nullptr) std::cout << "no " << name << "\n";
        else std::cout << s->mark << "\n";
    }
}
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
#include <iostream>
#include <vector>

int largest(const std::vector<int>& xs) {
    int best = xs[0];
    for (size_t i = 1; i < xs.size() - 1; i++) {
        if (xs[i] > best) best = xs[i];
    }
    return best;
}

int main() {
    std::cout << largest({9, 4}) << "\n";
    std::cout << largest({4, 9}) << "\n";
}
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {70, 80, 60};
    int total = 0;
    for (int m : marks) {
        total = m;
        std::cout << "mark " << m << " total " << total << "\n";
    }
}
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
#include <iostream>

int discount(int price) { return price + price / 10; }
int delivery(int price) { return price + 40; }
int tax(int price) { return price + price / 10; }

int main() {
    int price = discount(200);
    std::cout << price << "\n";
    price = delivery(price);
    std::cout << price << "\n";
    price = tax(price);
    std::cout << price << "\n";
}
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
#include <iostream>
#include <vector>

struct Test { int year; bool want; };

bool leap(int y) {
    return y % 4 == 0 && y % 100 != 0;
}

int main() {
    std::vector<Test> tests = {{2023, false}, {1900, false}, {2000, true}};
    for (const Test& t : tests) {
        bool ok = leap(t.year) == t.want;
        std::cout << t.year << (ok ? " ok" : " wrong") << "\n";
    }
}
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}};

const Student* find(const std::string& name) {
    for (const Student& s : students)
        if (s.name == name) return &s;
    return nullptr;
}

int main() {
    for (std::string name : {"Asha", "Zoya", "Ravi"}) {
        const Student* s = find(name);
        std::cout << s->mark << "\n";
    }
}
`,
      kind: 'runtime',
      line: 21,
      shows: '82\nSegmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'The first report worked. For Zoya, find handed back nullptr, and s->mark followed an arrow to nothing. The message names no line, so the last thing printed is your clue.',
      fix: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}};

const Student* find(const std::string& name) {
    for (const Student& s : students)
        if (s.name == name) return &s;
    return nullptr;
}

int main() {
    for (std::string name : {"Asha", "Zoya", "Ravi"}) {
        const Student* s = find(name);
        if (s == nullptr) std::cout << "no " << name << "\n";
        else std::cout << s->mark << "\n";
    }
}
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
#include <iostream>
#include <vector>

int evens(const std::vector<int>& xs) {
    int count = 0;
    for (size_t i = 1; i < xs.size(); i++) {
        if (xs[i] % 2 == 0) count++;
    }
    return count;
}

int main() {
    std::cout << evens({4, 7, 8, 10}) << "\n";
}
`,
      kind: 'wrong',
      line: 6,
      shows: '2\n',
      why: 'There are three. Make the list smaller: {4} gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
#include <iostream>
#include <vector>

int evens(const std::vector<int>& xs) {
    int count = 0;
    for (size_t i = 0; i < xs.size(); i++) {
        if (xs[i] % 2 == 0) count++;
    }
    return count;
}

int main() {
    std::cout << evens({4, 7, 8, 10}) << "\n";
}
`,
      out: '3\n',
    },
    look: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {70, 30, 90};
    int passed = 0;
    size_t i = 0;
    while (i < marks.size()) {
        std::cout << "looking at " << marks[i] << "\n";
        if (marks[i] >= 40) {
            passed++;
            i++;
        }
    }
    std::cout << passed << " passed\n";
}
`,
      kind: 'forever',
      line: [12, 10],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {70, 30, 90};
    int passed = 0;
    size_t i = 0;
    while (i < marks.size()) {
        std::cout << "looking at " << marks[i] << "\n";
        if (marks[i] >= 40) {
            passed++;
        }
        i++;
    }
    std::cout << passed << " passed\n";
}
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
#include <iostream>

int main() {
    int total = 3725;
    int hours = total / 3600;
    int minutes = total / 60;
    int seconds = total % 60;
    std::cout << hours << " h " << minutes << " min " << seconds << " s\n";
}
`,
      kind: 'wrong',
      line: 6,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
#include <iostream>

int main() {
    int total = 3725;
    int hours = total / 3600;
    int minutes = total % 3600 / 60;
    int seconds = total % 60;
    std::cout << hours << " h " << minutes << " min " << seconds << " s\n";
}
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
#include <iostream>
#include <vector>

struct Test { int w, h, want; };

int area(int w, int h) {
    return w * h;
}

int main() {
    std::vector<Test> tests = {{2, 3, 6}, {3, 4, 12}, {5, 1, 6}};
    for (const Test& t : tests) {
        int got = area(t.w, t.h);
        std::cout << t.w << " " << t.h << " ";
        if (got == t.want) std::cout << "ok\n";
        else std::cout << "got " << got << " want " << t.want << "\n";
    }
}
`,
      kind: 'wrong',
      line: 11,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
#include <iostream>
#include <vector>

struct Test { int w, h, want; };

int area(int w, int h) {
    return w * h;
}

int main() {
    std::vector<Test> tests = {{2, 3, 6}, {3, 4, 12}, {5, 1, 5}};
    for (const Test& t : tests) {
        int got = area(t.w, t.h);
        std::cout << t.w << " " << t.h << " ";
        if (got == t.want) std::cout << "ok\n";
        else std::cout << "got " << got << " want " << t.want << "\n";
    }
}
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
#include <iostream>
#include <vector>

int largest(const std::vector<int>& xs) {
    int best = xs[0];
    for (size_t i = 1; i < xs.size() - 1; i++) {
        if (xs[i] > best) best = xs[i];
    }
    return best;
}

int main() {`,
      lines: [
        '    int got = largest({4, 9});',
        '    int want = {{9|4}};',
        '    if (got {{==|!=}} want) {',
        '        std::cout << "right\\n";',
        '    } else {',
        '        std::cout << "got " << {{got|want}} << " want " << want << "\\n";',
      ],
      after: prog`
    }
}
`,
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
#include <iostream>
#include <vector>

struct Test { int year; bool want; };

bool leap(int y) {
    return y % 4 == 0;
}

int main() {
    std::vector<Test> tests = {{2024, true}, {2023, false}, {1900, false}};`,
      lines: [
        '    int failed = 0;',
        '    for (const Test& t : tests) {',
        '        if (leap(t.year) {{!=|==}} t.want) {',
        '            failed += {{1|failed}};',
        '        }',
      ],
      after: prog`
    }
    std::cout << failed << " failed\n";
}
`,
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: '`if (!s)` is the short form; `std::optional` says it in the type.',
      starter: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}, {"Meena", 91}};

const Student* find(const std::string& name) {
    for (const Student& s : students)
        if (s.name == name) return &s;
    return nullptr;
}

int main() {
    int n;
    std::string name;
    std::cin >> n;
    while (n-- > 0 && std::cin >> name) {
        const Student* s = find(name);
        std::cout << s->mark << "\n";
    }
}
`,
    },
    repeat: {
      idiom: '`*std::min_element(xs.begin(), xs.end())` is ready.',
      starter: prog`
#include <iostream>
#include <vector>

int smallest(const std::vector<int>& xs) {
    int best = 0;
    for (int x : xs) {
        if (x < best) best = x;
    }
    return best;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<int> xs(n);
    for (int& x : xs) std::cin >> x;
    std::cout << smallest(xs) << "\n";
}
`,
    },
    look: {
      idiom: '`best = std::max(best, run)` replaces the inner if.',
      starter: prog`
#include <iostream>
#include <vector>

int streak(const std::vector<int>& marks) {
    int run = 0;
    int best = 0;
    for (int m : marks) {
        if (m >= 40) {
            run++;
            if (run > best) best = run;
        }
    }
    return best;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<int> marks(n);
    for (int& m : marks) std::cin >> m;
    std::cout << streak(marks) << "\n";
}
`,
    },
    halve: {
      idiom: 'Money as whole paise in an integer. No doubles.',
      starter: prog`
#include <iostream>

int subtotal(int count, int price) {
    return count * price;
}

int discount(int amount) {
    if (amount >= 100) return amount / 10;
    return amount;
}

int delivery(int amount) {
    if (amount >= 200) return amount;
    return amount + 20;
}

int main() {
    int count, price;
    std::cin >> count >> price;
    std::cout << delivery(discount(subtotal(count, price))) << "\n";
}
`,
    },
    tests: {
      idiom: 'A table of structs and one loop: every edge is a row.',
      starter: prog`
#include <iostream>

int price(int age) {
    if (age < 5) return 0;
    if (age < 17) return 50;
    if (age >= 17) return 100;
    return 70;
}

int main() {
    int age;
    std::cin >> age;
    std::cout << price(age) << "\n";
}
`,
    },
  },
  questions: {
    'dbg-silent': { explain: 'The computer did what was written. In C++ even reading past the end of a vector can pass silently, so compare with the expected answer.' },
  },
}
export default pack
