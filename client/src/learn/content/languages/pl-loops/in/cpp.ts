import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Loops in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-loop-ring': {
      code: prog`
int n = {=n};                    // @start
while (n > 0) {               // @test,stop
    std::cout << n << "\n";   // @body
    n--;                      // @step
}
std::cout << "go!\n";         // @after
`,
      words: { before: 'int n = {n};', test: 'n > 0', body: 'cout << n;', step: 'n--;', after: 'cout << "go!"' },
    },
    'pl-loop-do': {
      code: prog`
int count = 0;                // @start
do {
    count++;                  // @body
    n /= 10;               // @step
} while (n > 0);              // @test
std::cout << count << "\n";   // @after
`,
      words: { before: 'int count = 0;', body: 'count++;', step: 'n /= 10;', test: 'n > 0', after: 'cout << count;' },
    },
    'pl-loop-for': {
      code: prog`
for (int i = 0;               // @start
     i < n;                   // @test,exit
     i++) {                   // @step
    std::cout << i << "\n";   // @body
}
// the next line   @after
`,
      words: { before: 'int i = 0', test: 'i < {n}', body: 'cout << i;', step: 'i++', after: 'the next line' },
    },
    'pl-loop-each': prog`
int total = 0;                // @start
for (int m : marks) {         // @next
    total += m;               // @add
}
std::cout << total << "\n";   // @after
`,
    'pl-loop-jump': {
      code: prog`
int total = 0;                // @start
for (int v : values) {        // @next
    if (v == 0) continue;     // @look,skip
    if (v < 0) break;         // @stop
    total += v;               // @add
}
std::cout << total << "\n";   // @after
`,
      words: { before: 'int total = 0;', next: 'int v : values', look: 'if (v …)', add: 'total += v;', after: 'cout << total;' },
    },
    'pl-loop-grid': prog`
for (int r = 0; r < 3; r++) {     // @start,row
  for (int c = 0; c < 3; c++) {   // @look
    if (grid[r][c] == x) {
      std::cout << r << "\n";     // @hit
      break;
    }
  }
}                                 // @after
`,
    'pl-loop-max': prog`
int best = a[0];             // @start
for (int x : a) {
    if (x > best) {          // @cmp,hold
        best = x;            // @new
    }
}
std::cout << best << "\n";   // @done
`,
  },
  syntax: {
    while: [
      ['while', 'go round again as long as the test is true'],
      ' (',
      ['n > 0', 'the test: asked before every pass'],
      ') ',
      ['{', 'the body starts'],
      '\n    ',
      ['std::cout << n << "\\n";', 'the body: what repeats'],
      '\n    ',
      ['n--;', 'the update: one less'],
      '\n',
      ['}', 'the body ends: back to the test'],
    ],
    for: [
      ['for', 'three parts, with a semicolon between them'],
      ' (',
      ['int i = 0', 'the start: runs once, before everything'],
      '; ',
      ['i < 5', 'the test: asked before every pass'],
      '; ',
      ['i++', 'the step: runs after every pass'],
      ') {\n    ',
      ['std::cout << i << "\\n";', 'the body: runs five times, for 0 to 4'],
      '\n}',
    ],
    list: [
      ['std::vector<int> marks = {72, 35, 90};', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['marks.size()', 'how many there are: 3'],
    ],
    each: [
      ['for', 'once for every item'],
      ' (',
      ['int m', 'the item of this pass: a copy'],
      ' ',
      [':', 'take them from here'],
      ' ',
      ['marks', 'the vector to walk'],
      ') {\n    ',
      ['total += m;', 'the body uses the item, no position needed'],
      '\n}',
    ],
    jumps: [
      'for (int v : values) {\n    if (v == 0) ',
      ['continue;', 'skip the rest of this pass; take the next item'],
      '\n    if (v < 0) ',
      ['break;', 'leave the loop now'],
      '\n    ',
      ['total += v;', 'reached only when neither happened'],
      '\n}',
    ],
    largest: [
      ['int best = a[0];', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for (int x : a) {', 'look at one more item each pass'],
      '\n    ',
      ['if (x > best) {', 'would the sentence be false now?'],
      '\n        ',
      ['best = x;', 'make it true again'],
      '\n    }\n',
      ['}', 'every item was looked at, so it is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'while (n > 0) {\n    std::cout << n << "\\n";\n    n--;\n}',
      rows: {
        test: { code: 'while (n > 0)', look: 'while()' },
        block: { code: '{ … }', look: 'braces' },
        step: { code: 'n--', look: '--' },
        tenth: { code: 'n / 10', look: '/', means: 'whole' },
        forever: { code: 'while (true)', look: 'while(true)' },
      },
    },
    for: {
      code: 'for (int i = 0; i < 5; i++) {\n    std::cout << i << "\\n";\n}',
      rows: {
        up: { code: 'int i = 0; i < 5; i++', look: ';int' },
        both: { code: 'int i = 1; i <= 5; i++', look: ';int' },
        down: { code: 'int i = 5; i > 0; i--', look: ';int' },
        twos: { code: 'int i = 0; i < 10; i += 2', look: ';int' },
        inside: { code: 'i += 2', look: '+=', means: 'jumps', note: 'It works, and it jumps ahead. It also hides how the loop counts.' },
      },
    },
    each: {
      code: 'for (int m : marks) {\n    total += m;\n}',
      rows: {
        item: { code: 'for (int m : marks)', look: 'for:' },
        index: { code: 'for (size_t i = 0; i < marks.size(); i++)', look: 'count', note: 'Count the positions. The item is `marks[i]`.' },
        letters: { code: 'for (char ch : word)', look: 'for:char' },
        change: { code: 'm = 0', look: 'assign', means: 'copy', note: 'm is a copy, so the vector stays as it was. With `int &m`, m is the item itself.' },
      },
    },
    jumps: {
      code: 'for (int v : values) {\n    if (v == 0) continue;\n    if (v < 0) break;\n    total += v;\n}',
      rows: {
        break: { code: 'break;', look: 'break' },
        continue: { code: 'continue;', look: 'continue' },
        label: { none: true, instead: 'Put the loops in a function and `return`.' },
        else: { none: true, instead: 'Set a flag before `break` and test it after the loop.' },
        value: { none: true, instead: 'Keep the value in a variable, then `break`.' },
      },
    },
    largest: {
      code: 'int best = a[0];\nfor (int x : a) {\n    if (x > best) best = x;\n}',
      rows: {
        built: { code: '*std::max_element(a.begin(), a.end())', look: 'max_element', note: 'It gives the place; `*` takes the value there. From `<algorithm>`.' },
        lowest: { code: 'INT_MIN', look: 'INT_MIN', note: 'From `<climits>`.' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int digits = 0;
    while (n > 0) {
        digits++;
        n /= 10;
    }
    std::cout << "digits: " << digits << "\n";
}
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int digits = 0;
    do {
        digits++;
        n /= 10;
    } while (n > 0);
    std::cout << "digits: " << digits << "\n";
}
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
#include <iostream>

int main() {
    for (int i = 0; i < 10; i += 2) {
        std::cout << i << "\n";
    }
}
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {72, 35, 90, 58};
    int passed = 0;
    for (int m : marks) {
        if (m >= 40) passed++;
    }
    std::cout << "passed " << passed << " of " << marks.size() << "\n";
}
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> values = {4, 0, 7, -2, 5};
    int sum = 0;
    for (int v : values) {
        if (v == 0) continue;
        if (v < 0) break;
        sum += v;
    }
    std::cout << "sum " << sum << "\n";
}
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
#include <iostream>

int main() {
    int grid[3][3] = {{1, 2, 3}, {4, 8, 6}, {7, 8, 9}};
    bool found = false;
    for (int r = 0; r < 3 && !found; r++) {   // the outer loop asks too
        for (int c = 0; c < 3; c++) {
            if (grid[r][c] == 8) {
                std::cout << "row " << r << ", column " << c << "\n";
                found = true;
                break;                        // leaves the inner loop
            }
        }
    }
}
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {5, 9, 2, 9};
    size_t first = 0, last = 0;
    for (size_t i = 1; i < a.size(); i++) {
        if (a[i] > a[first]) first = i;
        if (a[i] >= a[last]) last = i;
    }
    std::cout << "first " << first << "\n";
    std::cout << "last " << last << "\n";
}
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int passes = 0;
    while (n != 1) {
        if (n % 2 == 0) n = n / 2;
        else n = 3 * n + 1;
        passes++;
    }
    std::cout << "passes: " << passes << "\n";
}
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
#include <iostream>

int main() {
    int n = 3;
    while (n > 0) {
        std::cout << n << "\n";
    }
    std::cout << "go!\n";
}
`,
      line: 6,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
#include <iostream>

int main() {
    int n = 3;
    while (n > 0) {
        std::cout << n << "\n";
        n--;
    }
    std::cout << "go!\n";
}
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i < 5; i++) {
        total += i;
    }
    std::cout << total << "\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: '10\n',
      why: 'i < 5 is false when i is 5, so the 5 was never added.',
      fix: prog`
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 5; i++) {
        total += i;
    }
    std::cout << total << "\n";
}
`,
      out: '15\n',
    },
    position: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {72, 35, 90};
    for (size_t i = 0; i < marks.size(); i++) {
        std::cout << i << "\n";
    }
}
`,
      line: 7,
      kind: 'wrong',
      shows: '0\n1\n2\n',
      why: 'Those are the positions, 0 to 2. The loop counts places; the item is what stands there.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {72, 35, 90};
    for (size_t i = 0; i < marks.size(); i++) {
        std::cout << marks[i] << "\n";
    }
}
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
#include <iostream>

int main() {
    int i = 0;
    while (i < 5) {
        if (i == 2) continue;
        std::cout << i << "\n";
        i++;
    }
}
`,
      line: [6, 8],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over `i++` too. i stays 2, and the loop goes round in silence.',
      fix: prog`
#include <iostream>

int main() {
    for (int i = 0; i < 5; i++) {
        if (i == 2) continue;
        std::cout << i << "\n";
    }
}
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {-8, -3, -5};
    int best = 0;
    for (int x : a) {
        if (x > best) best = x;
    }
    std::cout << best << "\n";
}
`,
      line: 6,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the list. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {-8, -3, -5};
    int best = a[0];
    for (int x : a) {
        if (x > best) best = x;
    }
    std::cout << best << "\n";
}
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: {
      before: '#include <iostream>\n\nint main() {',
      lines: ['    int n = 100;', '    while ({{n > 0|n < 0}}) {', '        std::cout << n << "\\n";', '        n = {{n / 2|n - 2}};', '    }'],
      after: '}',
      out: '100\n50\n25\n12\n6\n3\n1\n',
    },
    countdown: {
      before: '#include <iostream>\n\nint main() {',
      lines: ['    for (int i = {{5|1}}; {{i > 0|i > 1}}; i--) {', '        std::cout << i << "\\n";', '    }', '    std::cout << "go!\\n";'],
      after: '}',
      out: '5\n4\n3\n2\n1\ngo!\n',
    },
    total: {
      before: '#include <iostream>\n\nint main() {\n    int marks[] = {72, 35, 90, 58};',
      lines: ['    int total = {{0|1}};', '    for (int m : marks) {', '        total {{+=|=}} m;', '    }', '    std::cout << total << "\\n";'],
      after: '}',
      out: '255\n',
    },
    search: {
      before: '#include <iostream>\n\nint main() {\n    int a[] = {3, 8, 5, 9};',
      lines: ['    for (int v : a) {', '        if (v {{>|<}} 5) {', '            std::cout << v << "\\n";', '            {{break|continue}};', '        }'],
      after: '    }\n}',
      out: '8\n',
    },
    smallest: {
      before: '#include <iostream>\n\nint main() {\n    int a[] = {31, 12, 74, 55};',
      lines: ['    int best = {{a[0]|0}};', '    for (int x : a) {', '        if (x {{<|>}} best) best = x;', '    }', '    std::cout << best << "\\n";'],
      after: '}',
      out: '12\n',
    },
  },
  makes: {
    doubling: { starter: '#include <iostream>\n\nint main() {\n    int goal;\n    std::cin >> goal;\n\n    // your code here\n}\n', idiom: '`money *= 2` and `++days`: many style guides put the `++` in front.' },
    table: { starter: '#include <iostream>\n\nint main() {\n    int n;\n    std::cin >> n;\n\n    // your code here\n}\n', idiom: '`i <= 5` when the end counts, `i < n` when you count from 0.' },
    above: { starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> temps;\n    for (int x; std::cin >> x; ) temps.push_back(x);\n\n    // your code here\n}\n', idiom: '`for (int t : temps)`: no positions when you only need the items.' },
    'first-negative': { starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> xs;\n    for (int x; std::cin >> x; ) xs.push_back(x);\n\n    // your code here\n}\n', idiom: 'The library has this search ready: `std::find_if`. You meet it in the C++ track.' },
    streak: { starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> days;\n    for (int x; std::cin >> x; ) days.push_back(x);\n\n    // your code here\n}\n', idiom: '`best = std::max(best, now);` says it in one line.' },
  },
  questions: {
    'lp-while-count': { code: 'int n = 50;\nwhile (n > 1) {\n    n = n / 2;\n}' },
    'lp-while-forever': { code: 'int i = 1;\nwhile (i != 10) {\n    i += 2;\n}' },
    'lp-for-range': { code: 'for (int i = 2; i < 10; i += 3) {\n    std::cout << i << "\\n";\n}' },
    'lp-each-index': { options: ['for (size_t i = 0; i < marks.size(); i++)', 'for (int m : marks)', 'for (int m : marks.size())'], miss: ['', 'This gives the items and never says where they are.', 'size() is one number, not something to walk.'], explain: 'Count the positions; the item is marks[i]. The second form gives the items and never says where they are.' },
    'lp-each-js': { code: 'for (int x : {10, 20}) {\n    std::cout << x << "\\n";\n}' },
    'lp-brk-trace': { code: 'int s = 0;\nfor (int v : {3, -1, 4, 0, 6, 2}) {\n    if (v < 0) continue;\n    if (v == 0) break;\n    s += v;\n}\nstd::cout << s << "\\n";' },
    'lp-brk-inner': { code: 'for (int r = 0; r < 3; r++) {\n    for (int c = 0; c < 3; c++) {\n        if (c == 1) break;\n        std::cout << r << " " << c << "\\n";\n    }\n}' },
  },
}
export default pack
