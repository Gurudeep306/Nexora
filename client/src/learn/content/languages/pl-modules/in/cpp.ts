import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in C++: a header, a source file and a namespace. Outputs and messages are recorded from real runs. */
const HEADER = prog`
#pragma once

namespace prices {
int total(int price, int quantity);
}
`
const PRICES = prog`
#include "prices.hpp"

static int tax(int amount) {
    return amount * 5 / 100;
}

int prices::total(int price, int quantity) {
    int amount = price * quantity;
    return amount + tax(amount);
}
`
const REPORT_H = prog`
#pragma once

namespace report {
void show(int price, int quantity);
}
`

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-mod-split': {
      code: prog`
// main.cpp, all in one file   @start
int tax(int amount) {
  return amount * 5 / 100;
}
int total(int price, int n) {
  int amount = price * n;
  return amount + tax(amount);
}
void show(int amount) {
  std::cout << "to pay: "
            << amount << "\n";
}
int main() {
  int amount = total({=price}, 3);
  show(amount);
}
@@ total
// main.cpp
#include "prices.hpp"            // @join
#include "report.hpp"
int main() {
  int amount =                   // @call
    prices::total({=price}, 3);  // @call
  report::show(amount);          // @print
}

// prices.cpp
int prices::total(int price,     // @total
                  int n) {       // @total
  int amount = price * n;
  return amount + tax(amount);   // @add
}
static int tax(int amount) {     // @tax
  return amount * 5 / 100;       // @later
}

// report.cpp
void report::show(int amount) {  // @show
  std::cout << "to pay: "
            << amount << "\n";
}
`,
      words: { main: 'main.cpp', prices: 'prices.cpp', report: 'report.cpp', start: 'main' },
    },
    'pl-mod-door': {
      code: prog`
// prices.cpp                             @start
static int tax(int amount) {           // @inner
  return amount * 5 / 100;
}
int prices::total(int amount) {
  return amount + tax(amount);
}

// main.cpp
#include "prices.hpp"                  // @open
int pay = prices::total({=price});  // @back
int t = tax({=price});            // @closed
@@ free
// prices.cpp
static int vat(int amount) {  // @free
  return amount * 5 / 100;
}
int prices::total(int amount) {
  return amount + vat(amount);
}

// main.cpp
#include "prices.hpp"
int pay = prices::total({=price});
`,
      words: { main: 'main.cpp', prices: 'prices.cpp', start: 'main', tax: 'tax', newTax: 'vat' },
    },
    'pl-mod-build': {
      code: prog`
// main.cpp and prices.cpp      @start
g++ -c main.cpp              // @one
g++ -c prices.cpp            // @two
g++ main.o prices.o -o shop  // @join

// prices.cpp was changed       @change
g++ -c prices.cpp            // @again
g++ main.o prices.o -o shop  // @done
`,
      words: { main: 'main.cpp', prices: 'prices.cpp', mainOut: 'main.o', pricesOut: 'prices.o', exe: 'shop', total: 'total', hole: 'It has a gap: where is total?', join: 'The linker joins them and fills the gap.' },
    },
    'pl-mod-circle': {
      code: prog`
// main.cpp
#include "cart.hpp"    // @start

// cart.cpp
#include "offers.hpp"  // @there
int price() { return 200; }
int pay() {
  return price() - offer();
}
@@ back
// offers.cpp
#include "cart.hpp"                // @back,stuck
int offer() {
  return price() / 10;
}

// cart.cpp
int price() { return 200; }  // @look
@@ move
// prices.cpp
int price() { return 200; }  // @move,done

// cart.cpp
#include "offers.hpp"
#include "prices.hpp"
int pay() {
  return price() - offer();
}

// offers.cpp
#include "prices.hpp"
int offer() {
  return price() / 10;
}
`,
      words: { main: 'main.cpp', cart: 'cart.cpp', offers: 'offers.cpp', prices: 'prices.cpp', takes: 'includes', cartHead: 'cart.hpp', offersHead: 'offers.hpp', stuck: 'It builds, but neither file can be used or tested without the other.' },
    },
  },
  syntax: {
    import: [
      ['#include', 'paste another file in here before compiling'],
      ' ',
      ['"prices.hpp"', 'the header: what prices.cpp offers; quotes mean your own'],
      '\n\n',
      ['prices::', 'look inside the namespace prices'],
      ['total(40, 3)', 'the function; its code is in prices.cpp'],
    ],
    public: [
      ['int prices::total(int amount) {', 'promised in the header: every file may use it'],
      '\n    return amount + tax(amount);\n}\n\n',
      ['static', 'outside a class: only this file can see it'],
      ' int tax(int amount) {\n    return amount * 5 / 100;\n}',
    ],
    tie: [
      ['#pragma once', 'take this header once, however often it is included'],
      '\n\n',
      ['namespace prices {', 'a family name, so two totals do not clash'],
      '\n',
      ['int total(int price, int quantity);', 'a promise: name, inputs, result, no code'],
      '\n}',
    ],
    folder: [
      '#include ',
      ['"shop/', 'go into the folder shop, from this file'],
      ['prices.hpp"', 'the header in that folder'],
      '\n\n',
      ['// g++ main.cpp shop/prices.cpp', 'the .cpp file still goes to the compiler'],
    ],
  },
  bridge: {
    import: {
      code: '#include "prices.hpp"\n#include <cmath>\n\nstd::cout << prices::total(40, 3);',
      rows: {
        one: { code: '#include "prices.hpp"', look: '#include', note: 'C++20 also has `import prices;`. Many projects still use headers.' },
        ready: { code: '#include <cmath>', look: '#include' },
        call: { code: 'prices::total(40, 3)', look: '::' },
        unused: { code: 'nothing is said', look: 'quiet' },
      },
    },
    public: {
      code: 'int prices::total(int amount) {\n    return amount + tax(amount);\n}\n\nstatic int tax(int amount) {\n    return amount * 5 / 100;\n}',
      rows: {
        open: { code: 'int total(…)', look: 'int' },
        closed: { code: 'static int tax(…)', look: 'static', note: 'An unnamed `namespace { … }` does the same for a whole group.' },
        nothing: { code: 'open', look: 'open' },
        breach: { code: 'refused', look: 'refused' },
      },
    },
    build: {
      code: 'g++ main.cpp prices.cpp -o shop\n./shop',
      rows: {
        run: { code: 'g++ main.cpp prices.cpp -o shop', look: 'cc', note: 'Then `./shop`. Larger projects use CMake.' },
        unit: { code: 'one .cpp file', look: 'file' },
        late: { code: 'when linking', look: 'link', note: 'If no header even mentions it: when compiling.' },
      },
    },
    outside: {
      code: '// vcpkg.json\n{\n  "dependencies": ["fmt"]\n}',
      rows: {
        list: { code: 'vcpkg.json', look: 'vcpkg.json', note: 'Only if the project uses vcpkg. Others use Conan. Neither is part of C++.' },
        get: { code: 'vcpkg install', look: 'vcpkg' },
        shelf: { code: 'the vcpkg registry', look: 'vcpkg registry' },
        tests: { code: 'tests/', look: 'tests/' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
#include <cmath>       // a ready-made module
#include <iostream>

int main() {
    double far = std::hypot(3, 4);
    std::cout << "distance " << far << "\n";
}
`,
      out: 'distance 5\n',
    },
    ids: {
      code: prog`
#include <iostream>

// ---- the module: one counter, one function ----
namespace ids {
static int last = 0;

int next() {
    last++;
    return last;
}
}

// ---- main ----
int main() {
    std::cout << "order " << ids::next() << "\n";
    std::cout << "user " << ids::next() << "\n";
    std::cout << "order " << ids::next() << "\n";
}
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
#include <iostream>

bool set_up() {
    std::cout << "ready\n";
    return true;
}

bool done = set_up();     // a variable outside every function

int main() {
    std::cout << "main starts\n";
}
`,
      out: 'ready\nmain starts\n',
      ask: { why: 'Variables outside functions get their values before main begins, so set_up runs first.' },
    },
    users: {
      code: prog`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<std::string, std::string>> uses = {
        {"main", "cart"},
        {"cart", "offers"},
        {"cart", "prices"},
        {"offers", "prices"},
    };
    std::string changed = "prices";
    for (const auto& [user, used] : uses) {
        if (used == changed) std::cout << user << "\n";
    }
}
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
#include <iostream>

int main() {
    std::vector<int> marks = {72, 35, 90};
    std::cout << marks.size() << "\n";
}
`,
      line: [4, 1],
      kind: 'compile',
      shows: "main.cpp: In function 'int main()':\nmain.cpp:4:10: error: 'vector' is not a member of 'std'\n    4 |     std::vector<int> marks = {72, 35, 90};\n      |          ^~~~~~\n",
      match: 'is not a member of',
      why: 'vector lives in a header of its own, and this file never includes it. The compiler knows only what was pasted in.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {72, 35, 90};
    std::cout << marks.size() << "\n";
}
`,
      out: '3\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'main.cpp',
          code: prog`
#include <iostream>
#include "prices.hpp"

int main() {
    std::cout << "to pay: " << prices::total(40, 3) << "\n";
}
`,
        },
        { name: 'prices.hpp', code: HEADER },
        { name: 'prices.cpp', code: PRICES },
      ],
      run: [
        { cmd: 'g++ main.cpp prices.cpp -o shop', out: '' },
        { cmd: './shop', out: 'to pay: 126\n' },
      ],
    },
    closed: {
      files: [
        {
          name: 'main.cpp',
          code: prog`
#include <iostream>

int tax(int amount);    // promising it exists somewhere

int main() {
    std::cout << tax(200) << "\n";
}
`,
        },
        { name: 'prices.hpp', code: HEADER },
        { name: 'prices.cpp', code: PRICES },
      ],
      run: [{ cmd: 'g++ main.cpp prices.cpp -o shop', fails: true, out: "…\n…main.cpp:… undefined reference to `tax(int)'\ncollect2: error: ld returned 1 exit status\n" }],
    },
    twice: {
      files: [
        {
          name: 'main.cpp',
          code: prog`
#include <iostream>
#include "prices.hpp"
#include "report.hpp"

int main() {
    std::cout << "one: " << prices::total(40, 1) << "\n";
    report::show(40, 3);
}
`,
        },
        { name: 'report.hpp', code: REPORT_H.replace('#pragma once\n', '#pragma once\n#include "prices.hpp"    // main.cpp now gets prices.hpp twice\n') },
        {
          name: 'report.cpp',
          code: prog`
#include <iostream>
#include "report.hpp"

void report::show(int price, int quantity) {
    std::cout << "all: " << prices::total(price, quantity) << "\n";
}
`,
        },
        { name: 'prices.hpp', code: HEADER },
        { name: 'prices.cpp', code: PRICES },
      ],
      run: [
        { cmd: 'g++ main.cpp report.cpp prices.cpp -o shop', out: '' },
        { cmd: './shop', out: 'one: 42\nall: 126\n' },
      ],
    },
    circle: {
      files: [
        { name: 'main.cpp', code: '#include <iostream>\n#include "cart.hpp"\n\nint main() {\n    std::cout << pay() << "\\n";\n}\n' },
        { name: 'cart.hpp', code: '#pragma once\n\nint price();\nint pay();\n' },
        {
          name: 'cart.cpp',
          code: prog`
#include "cart.hpp"
#include "offers.hpp"

int price() { return 200; }

int pay() { return price() - offer(); }
`,
        },
        { name: 'offers.hpp', code: '#pragma once\n\nint offer();\n' },
        {
          name: 'offers.cpp',
          code: prog`
#include "cart.hpp"
#include "offers.hpp"

int offer() { return price() / 10; }
`,
        },
      ],
      run: [
        { cmd: 'g++ main.cpp cart.cpp offers.cpp -o shop', out: '' },
        { cmd: './shop', out: '180\n' },
        { cmd: 'g++ main.cpp cart.cpp -o shop', fails: true, out: "…\n…cart.cpp:… undefined reference to `offer()'\ncollect2: error: ld returned 1 exit status\n" },
      ],
    },
    folders: {
      files: [
        { name: 'main.cpp', code: '#include "shop/report.hpp"\n\nint main() {\n    report::show(40, 3);\n}\n' },
        { name: 'shop/prices.hpp', code: HEADER },
        { name: 'shop/prices.cpp', code: PRICES },
        { name: 'shop/report.hpp', code: REPORT_H },
        {
          name: 'shop/report.cpp',
          code: prog`
#include <iostream>
#include "prices.hpp"
#include "report.hpp"

void report::show(int price, int quantity) {
    std::cout << "to pay: " << prices::total(price, quantity) << "\n";
}
`,
        },
      ],
      run: [
        { cmd: 'g++ main.cpp shop/prices.cpp shop/report.cpp -o app', out: '' },
        { cmd: './app', out: 'to pay: 126\n' },
      ],
    },
  },
  arrange: {
    first: {
      before: '#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::vector<std::string> files = {"cart", "main", "prices"};\n    std::vector<std::string> used = {"cart", "prices", "prices"};',
      lines: ['    for (const auto& f : files) {', '        bool found = {{false|true}};', '        for (const auto& u : used) {', '            if (u == f) found = true;', '        }', '        if ({{!found|found}}) std::cout << f << "\\n";'],
      after: '    }\n}',
      out: 'main\n',
    },
    rebuild: {
      before: '#include <iostream>\n\nint main() {\n    int times[] = {5, 9, 8, 7};\n    int built[] = {6, 8, 4, 7};',
      lines: ['    int count = {{0|1}};', '    for (int i = 0; i < 4; i++) {', '        if (times[i] {{>|>=|<}} built[i]) {', '            count++;', '        }'],
      after: '    }\n    std::cout << count << "\\n";\n}',
      out: '2\n',
    },
  },
  makes: {
    bulk: { starter: '#include <iostream>\n\n// ---- prices ----\nnamespace prices {\nint total(int price, int quantity) {\n    return 0 * price * quantity;    // your code here\n}\n}\n\n// ---- main ----\nint main() {\n    int price, quantity;\n    std::cin >> price >> quantity;\n    std::cout << prices::total(price, quantity) << "\\n";\n}\n', idiom: 'A named constant such as `constexpr int discount = 10;` says what the bare 10 means.' },
    wallet: { starter: '#include <iostream>\n\n// ---- the module ----\nnamespace wallet {\nstatic int balance = 100;\n\nint take(int amount) {\n    return balance + 0 * amount;    // your code here\n}\n}\n\n// ---- main ----\nint main() {\n    int amount;\n    while (std::cin >> amount) {\n        std::cout << wallet::take(amount) << "\\n";\n    }\n}\n', idiom: 'Inside a .cpp file, an unnamed namespace hides `balance`; many write that instead of `static`.' },
    once: { starter: '#include <iostream>\n#include <set>\n#include <string>\n\nint main() {\n    std::set<std::string> loaded;\n    std::string name;\n    while (std::cin >> name) {\n        // your code here\n    }\n}\n', idiom: '`loaded.insert(name).second` is true for a new name, so one line can ask and remember.' },
    pairs: { starter: '#include <iostream>\n#include <string>\n#include <utility>\n#include <vector>\n\nint main() {\n    std::vector<std::pair<std::string, std::string>> pairs;\n    std::string user, used;\n    while (std::cin >> user >> used) pairs.push_back({user, used});\n\n    // your code here\n}\n', idiom: 'A `std::set` of pairs can answer "is the reverse here?" with one `contains`.' },
  },
  questions: {
    'md-names-default': { explain: 'C++ is open unless you say otherwise: `static`, or a namespace without a name. Another file only has to declare the function first.' },
    'md-build-late': { explain: 'The compiler checks every name in the file, used or not. No program is made.' },
    'md-build-once': { explain: 'prices.cpp is one part of the program however many files include its header. Its set-up runs once, before main.' },
    'md-build-link': { code: 'undefined reference to `total(int, int)\'', explain: 'The compiler knew what `total` looks like. The linker then looked for its code in the files it was given. prices.cpp was not one of them.' },
    'md-lay-list': { prompt: 'You open a C++ project that uses vcpkg. Which file tells you which outside packages it uses?', options: ['vcpkg.json', 'main.cpp', 'README.md', '.gitignore'], explain: 'vcpkg.json names the packages. A project with Conan has conanfile.txt or conanfile.py instead.' },
  },
}
export default pack
