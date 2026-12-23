import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Testing in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-test-guard': prog`
// version 1                        @start
int cost(int weight) {
  if (weight <= 500) return 40;  // @v1,fix
  if (weight <= 2000) return 70;
  return 100;
}

// version 2: one line differs
  if (weight < 500) return 40;   // @change,run,miss

// the tests
check(cost(100), 40);
check(cost(middle), want);
check(cost(3000), 100);
`,
    'pl-test-edges': prog`
// limit is {=limit}                   @start
int up_to(int w) {                  // @start
  return w <= limit ? 40 : 70;
}
int below(int w) {
  return w < limit ? 40 : 70;       // @differ
}

for (int d = -2; d <= 2; d++) {
  int w = limit + d;
  check(below(w), up_to(w));        // @same
}
// keep: limit, and its neighbours     @done
`,
    'pl-test-ring': prog`
// tests                               @start
check(plural(3, "pen"), "3 pens");  // @red1
check(plural(5, "pen"), "5 pens");  // @red2
check(plural(1, "pen"), "1 pen");   // @red3

// round 1
return "3 pens";                    // @green1,tidy1
// round 2
return to_string(n) + " "           // @green2
       + word + "s";                // @green2
// round 3
if (n == 1) return "1 " + word;     // @green3
return to_string(n) + " "
       + word + "s";
// tidied
string end = n == 1 ? "" : "s";     // @tidy3
return to_string(n) + " "           // @done
       + word + end;                // @done
`,
    'pl-test-fresh': prog`
std::vector<int> cart;    // @shared,why

void test_1() {
  cart.push_back(40);     // @one
  cart.push_back(20);     // @one
  check(sum(cart), 60);   // @one-check
}
void test_2() {
  cart.push_back(5);      // @two
  check(sum(cart), 5);    // @two-check
}
@@ own
void test_1() {
  std::vector<int> cart;  // @own,fresh
  cart.push_back(40);     // @one
  cart.push_back(20);     // @one
  check(sum(cart), 60);   // @one-check
}
void test_2() {
  std::vector<int> cart;  // @own,fresh
  cart.push_back(5);      // @two
  check(sum(cart), 5);    // @two-check
}
`,
    'pl-test-tool': {
      code: prog`
int main() {                // @start,find

  // small
  assert(cost(100) == 40);   // @small

  // edge
  assert(cost(500) == 40);  // @edge,stop,report

  // large
  assert(cost(3000) == 100); // @large
}
`,
      words: {
        tool: './test_prices',
        tests: 'test_prices.cpp',
        code: 'prices.cpp',
        small: 'small',
        edge: 'edge',
        large: 'large',
        finds: 'C++ brings no test tool. The tests are a small program with its own main.',
        stops: 'yes',
        why: 'assert ends the whole program. What large would have said, nobody knows.',
        report: 'The report: the file, the line and the check. GoogleTest and Catch2 go on instead.',
      },
    },
  },
  syntax: {
    check: [
      '#include ',
      ['<cassert>', 'brings in assert'],
      '\n\n',
      ['assert', 'ends the program if this is false'],
      '(',
      ['cost(500)', 'what the program gives'],
      ' == ',
      ['40', 'what it should give'],
      ');',
    ],
    sweep: [
      'for (int n = 0; ',
      ['n <= 1000', 'every number from 0 to 1000'],
      '; n++) {\n    assert(',
      ['quick(n)', 'the new, clever way'],
      ' == ',
      ['slow(n)', 'the old way you trust'],
      ');\n}',
    ],
    texts: [
      'assert(',
      ['plural(1, "pen")', 'the text it gives'],
      ' ',
      ['==', 'on std::string, compares letter by letter'],
      ' ',
      ['"1 pen"', 'the text you want, written out'],
      ');',
    ],
    setup: [
      'class CartTest : public ',
      ['testing::Test', 'GoogleTest makes a new one for each test'],
      ' {\nprotected:\n    ',
      ['std::vector<int> cart;', 'so this starts empty every time'],
      '\n};\n\n',
      ['TEST_F(CartTest, Total)', 'a test that uses CartTest'],
      ' {\n    cart.push_back(40);\n}',
    ],
    tool: [
      ['TEST', 'GoogleTest: one test'],
      '(',
      ['PricesTest', 'the group'],
      ', ',
      ['Edge', 'its name in the report'],
      ') {\n    ',
      ['EXPECT_EQ', 'compares, reports, and goes on'],
      '(cost(500), 40);\n}',
    ],
  },
  bridge: {
    check: {
      code: prog`
assert(cost(500) == 40);
`,
      rows: {
        check: { code: 'assert(x == y);', look: 'assert()' },
        after: { code: 'the program aborts', look: 'abort' },
        off: { code: 'yes: g++ -DNDEBUG', look: 'NDEBUG', note: 'Then every assert is left out.' },
      },
    },
    sweep: {
      code: prog`
for (int n = 0; n <= 1000; n++) {
    assert(quick(n) == slow(n));
}
`,
      rows: {
        loop: { code: 'for (int n = 0; …)', look: 'for (;;)' },
        tool: { code: 'RapidCheck', look: 'RapidCheck', note: 'Clang also has libFuzzer.' },
      },
    },
    texts: {
      code: prog`
assert(plural(1, "pen") == "1 pen");
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'text', note: 'When at least one of them is a `std::string`.' },
        sign: {
          code: 'a == b: same letters?',
          look: '==?',
          means: 'text',
          note: 'Between two plain "…" texts it compares places, as in C.',
        },
      },
    },
    setup: {
      code: prog`
class CartTest : public testing::Test {
protected:
    std::vector<int> cart;
};
`,
      rows: {
        before: { code: 'a fixture class', look: 'fixture' },
        order: { code: 'as written', look: 'written', note: 'With GoogleTest, `--gtest_shuffle` mixes them.' },
      },
    },
    tool: {
      code: prog`
#include <gtest/gtest.h>
#include "prices.h"

TEST(PricesTest, Edge) {
    EXPECT_EQ(cost(500), 40);
}
`,
      rows: {
        comes: { code: '<cassert>', look: 'assert.h', note: 'Only the check. There is no test tool.' },
        often: { code: 'GoogleTest', look: 'GoogleTest', note: 'Catch2 and doctest are others.' },
        run: { code: 'ctest', look: 'ctest', note: 'If the project is built with CMake.' },
        find: { code: 'TEST(…, …)', look: 'TEST()' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
#include <iostream>

int cost(int weight) {
    if (weight < 500) return 40;
    if (weight <= 2000) return 70;
    return 100;
}

void check(int weight, int want) {
    int got = cost(weight);
    std::cout << (got == want ? "ok " : "FAIL ") << weight << "\n";
}

int main() {
    check(100, 40);
    check(500, 40);
    check(3000, 100);
}
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
#include <iostream>
#include <utility>
#include <vector>

int cost(int weight) {
    return weight < 500 ? 40 : 70;
}

int main() {
    std::vector<std::pair<int, int>> tests = {
        {1, 40}, {250, 40}, {499, 40}, {501, 70}, {900, 70}};
    int failed = 0;
    for (auto [weight, want] : tests) {
        if (cost(weight) != want) failed++;
    }
    std::cout << "failed: " << failed << "\n";
}
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
#include <iostream>
#include <string>

std::string plural(int n, const std::string& word) {
    std::string ending = n > 1 ? "s" : "";
    return std::to_string(n) + " " + word + ending;
}

int main() {
    std::cout << plural(3, "pen") << "\n";
    std::cout << plural(1, "pen") << "\n";
    std::cout << plural(0, "pen") << "\n";
}
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
#include <iostream>
#include <vector>

std::vector<int> cart;

void test_total() {
    cart.push_back(40);
    cart.push_back(20);
    int total = 0;
    for (int price : cart) total += price;
    std::cout << "total " << total << "\n";
}

int main() {
    test_total();
    test_total();
}
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
#include <iostream>
#include <utility>
#include <vector>

int cost(int weight) {
    if (weight <= 500) return 40;
    if (weight < 2000) return 70;
    return 100;
}

int main() {
    std::vector<std::pair<int, int>> tests = {{100, 40}, {2000, 70}, {3000, 100}};
    int passed = 0;
    for (auto [weight, want] : tests) {
        if (cost(weight) == want) passed++;
        else std::cout << "FAIL " << weight << "\n";
    }
    std::cout << passed << " of " << tests.size() << " passed\n";
}
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
#include <cassert>
#include <iostream>

int cost(int weight) {
    if (weight <= 500) return 40;
    if (weight < 2000) return 70;
    return 100;
}

int main() {
    assert(cost(2000) == 70);
    std::cout << "all fine\n";
}
`,
      line: 6,
      kind: 'runtime',
      shows: 'prog: main.cpp:11: int main(): Assertion `cost(2000) == 70\' failed.\nAborted (core dumped)\n',
      match: 'cost(2000) == 70',
      why: 'The test is right: 2000 belongs to the medium parcels. `<` leaves it out, `<=` takes it in.',
      fix: prog`
#include <cassert>
#include <iostream>

int cost(int weight) {
    if (weight <= 500) return 40;
    if (weight <= 2000) return 70;
    return 100;
}

int main() {
    assert(cost(2000) == 70);
    std::cout << "all fine\n";
}
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
#include <iostream>
#include <vector>

void show(const std::vector<int>& marks) {
    int sum = 0;
    for (int mark : marks) sum += mark;
    std::cout << "average " << sum / static_cast<int>(marks.size()) << "\n";
}

int main() {
    show({80, 90});
    show({});
}
`,
      line: 7,
      kind: 'runtime',
      shows: 'average 85\nFloating point exception (core dumped)\n',
      match: 'Floating point exception',
      why: 'With no marks it divides by 0, and the program is stopped. (The message says “floating point”, but these are whole numbers.) The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
#include <iostream>
#include <vector>

void show(const std::vector<int>& marks) {
    int sum = 0;
    for (int mark : marks) sum += mark;
    if (marks.empty()) std::cout << "no marks\n";
    else std::cout << "average " << sum / static_cast<int>(marks.size()) << "\n";
}

int main() {
    show({80, 90});
    show({});
}
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
#include <iostream>
#include <string>

std::string plural(int n, const std::string& word) {
    return std::to_string(n) + " " + word + "s";
}

int main() {
    std::string got = plural(1, "pen");
    std::string want = plural(1, "pen");
    if (got == want) std::cout << "ok\n";
    else std::cout << "FAIL: " << got << ", not " << want << "\n";
}
`,
      line: 10,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
#include <iostream>
#include <string>

std::string plural(int n, const std::string& word) {
    return std::to_string(n) + " " + word + "s";
}

int main() {
    std::string got = plural(1, "pen");
    std::string want = "1 pen";
    if (got == want) std::cout << "ok\n";
    else std::cout << "FAIL: " << got << ", not " << want << "\n";
}
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: '#include <iostream>\n\nint main() {\n    int limits[] = {500, 2000};',
      lines: [
        '    for (int limit : limits) {',
        '        for (int step = {{-1|0}}; step <= 1; step++) {',
        '            std::cout << {{limit + step|limit * step}} << "\\n";',
      ],
      after: '        }\n    }\n}',
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      before: '#include <iostream>\n#include <vector>\n\nint sum(const std::vector<int>& list) {\n    int sum = 0;\n    for (int x : list) sum += x;\n    return sum;\n}\n\nint main() {',
      lines: [
        '    std::vector<int> cart{{;| = {60};}}',
        '    cart.push_back(40);',
        '    cart.push_back(20);',
        '    int total = {{sum(cart)|cart[0]}};',
        '    std::cout << (total == 60 ? "ok" : "FAIL") << "\\n";',
      ],
      after: '}',
      out: 'ok\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: '#include <iostream>\n\nint main() {\n    int was, now;\n    while (std::cin >> was >> now) {\n        // your code here\n    }\n}\n',
      idiom: '`while (std::cin >> was >> now)` reads until the input ends: the usual C++ reading loop.',
    },
    differ: {
      starter: prog`
#include <iostream>

int slow(int n) {
    int digits = 1;
    while (n >= 10) {
        n /= 10;
        digits++;
    }
    return digits;
}

int quick(int n) {
    if (n < 10) return 1;
    if (n < 100) return 2;
    if (n <= 1000) return 3;
    return 4;
}

int main() {
    int top;
    std::cin >> top;
    // your code here
}
`,
      idiom: 'The search belongs in a function returning `std::optional<int>`: a number, or nothing.',
    },
    ago: {
      starter: '#include <iostream>\n#include <string>\n\nstd::string ago(int minutes) {\n    return minutes == 0 ? "just now" : "";    // your code here\n}\n\nint main() {\n    int minutes;\n    while (std::cin >> minutes) {\n        std::cout << ago(minutes) << "\\n";\n    }\n}\n',
      idiom: 'Since C++20, `std::format("{} {}{} ago", number, unit, ending)` builds the text in one go.',
    },
    carts: {
      starter: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string word;\n    while (std::cin >> word) {\n        // your code here: std::stoi(word) makes a number\n    }\n}\n',
      idiom: 'A `std::vector<int>` for the prices and `std::accumulate` for the total would show the cart itself.',
    },
    report: {
      starter: '#include <iostream>\n#include <string>\n\nint main() {\n    std::string name;\n    int got, want;\n    while (std::cin >> name >> got >> want) {\n        // your code here\n    }\n}\n',
      idiom: '`return passed == tests ? 0 : 1;` tells the next program whether all went well.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'test_prices.cpp', code: prog`
#include <cassert>
#include <iostream>
#include "prices.h"

void test_small() { assert(cost(100) == 40); }
void test_edge() { assert(cost(500) == 40); }
void test_large() { assert(cost(3000) == 100); }

int main() {
    test_small();
    test_edge();
    test_large();
    std::cout << "all tests passed\n";
}
` },
        { name: 'prices.h', code: prog`
int cost(int weight);
` },
        { name: 'prices.cpp', code: prog`
#include "prices.h"

int cost(int weight) {
    if (weight < 500) return 40;
    if (weight <= 2000) return 70;
    return 100;
}
` },
      ],
      run: [
        { cmd: 'g++ test_prices.cpp prices.cpp -o test_prices', out: '' },
        { cmd: './test_prices', out: 'test_prices: test_prices.cpp:6: void test_edge(): Assertion `cost(500) == 40\' failed.\nAborted (core dumped)\n', fails: true },
      ],
    },
  },
}
export default pack
