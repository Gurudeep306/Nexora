import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-mem-stack': prog`
int square(int n) {              // @squareIn
    int s = n * n;               // @squareRun
    return s;                    // @squareOut
}
int cube(int n) {                // @cubeIn
    int c = n * n * n;           // @cubeRun
    return c;                    // @cubeOut
}
// in main
int x = square(a);               // @start
int y = cube(a);
std::cout << x + y << "\n";      // @done`,
    'pl-mem-heap': prog`
std::vector<int> squares(int n) { // @call
    std::vector<int> xs;         // @alloc
    for (int i = 0; i < n; i++)
        xs.push_back(i * i);     // @fill
    return xs;                   // @ret
}
int main() {
    auto s = squares(n);         // @start
    std::cout << s.back() << "\n"; // @use
}                                // @free`,
    'pl-mem-copy': prog`
std::vector<int> a = {1, 2, 3};  // @start
std::vector<int> b = a;          // @copy
b[0] = x;                        // @change
std::cout << a[0] << " " << b[0]; // @read`,
    'pl-mem-free': prog`
void work(int r) {
    std::vector<int> xs = {r, r}; // @make
}                                // @end
// in main
for (int r = 1; r <= rounds; r++) // @start
    work(r);
// the program goes on           // @done`,
    'pl-mem-depth': prog`
int sum(int n) {                 // @call,full
    if (n == 0) return 0;        // @base
    return n + sum(n - 1);       // @ret
}
// in main
std::cout << sum(n) << "\n";     // @start,done`,
  },
  syntax: {
    stack: [
      'int square(',
      ['int n', 'one slot in this call’s frame'],
      ') {\n    ',
      ['int s', 'one more slot in the frame'],
      ' = n * n;\n    ',
      ['return s;', 'hands the value back; the frame ends'],
      '\n}',
    ],
    heap: [
      ['std::vector', 'keeps its numbers on the heap for you'],
      ['<int>', 'what each place holds'],
      ' ',
      ['xs', 'in the frame: an arrow and two sizes'],
      '(',
      ['n', 'how many numbers, all 0 at first'],
      ');',
    ],
    objects: [
      'std::vector<int> c = ',
      ['a', 'every number is copied: a second list'],
      ';\n',
      ['std::vector<int>&', 'the & makes another name, not a copy'],
      ' b = a;',
    ],
    cleanup: [
      ['{', 'a room opens'],
      '\n    std::vector<int> ',
      ['xs', 'the owner of the block'],
      '(1000);\n',
      ['}', 'xs ends here, and its block is freed'],
    ],
    depth: [
      'if (n == 0) ',
      ['return 0;', 'the stop: no further call'],
      '\nreturn ',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['sum(n - 1)', 'one more frame'],
      ';',
    ],
  },
  bridge: {
    stack: {
      code: prog`
int total;
total = 0;
std::cout << total << "\n";`,
      rows: {
        make: { code: 'int total;', look: 'int name' },
        read: { code: 'std::cout << total', look: 'read', means: 'garbage', note: 'Whatever the slot held before. No error.' },
      },
    },
    heap: {
      code: prog`
int n = 3;
std::vector<int> xs(n);
xs[0] = 5;
std::cout << xs[0] << "\n";`,
      rows: {
        make: { code: 'std::vector<int> xs(n);', look: 'vector' },
        fresh: { code: '0', look: 'zeros' },
        back: { code: 'nothing to write', look: 'nothing', note: 'xs frees its block when its room closes.' },
      },
    },
    objects: {
      code: prog`
std::vector<int> a = {1, 2, 3};
std::vector<int>& b = a;
std::vector<int> c = a;
b[0] = 9;`,
      rows: {
        assign: { code: 'b = a', look: 'b = a', means: 'copies', note: 'Every number is copied. Write & to share.' },
        copy: { code: 'c = a', look: 'plain =' },
        same: { code: '&a == &b', look: '&a == &b', note: 'a == b compares the numbers.' },
      },
    },
    cleanup: {
      code: prog`
void work() {
    std::vector<int> xs = {1, 2, 3};
    std::cout << xs[0] << "\n";
}`,
      rows: {
        who: { code: 'its owner, xs', look: 'the owner' },
        when: { code: 'at the closing brace', look: 'closing brace' },
        early: { code: 'xs = {};', look: 'empty it', note: 'Or open a smaller room for it.' },
      },
    },
    depth: {
      code: prog`
int sum(int n) {
    if (n == 0) return 0;
    return n + sum(n - 1);
}`,
      rows: {
        says: { code: 'Segmentation fault', look: 'Segmentation fault' },
        room: { code: '8 MB', look: '8 MB', note: 'On Linux. 1 MB on Windows.' },
        catch: { none: true, instead: 'The program is ended. Prevent it with a loop.' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
#include <iostream>

int half(int n) {
    std::cout << "half in\n";
    int r = n / 2;
    std::cout << "half out\n";
    return r;
}

int quarter(int n) {
    std::cout << "quarter in\n";
    int r = half(half(n));
    std::cout << "quarter out\n";
    return r;
}

int main() {
    std::cout << quarter(12) << "\n";
}
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
#include <iostream>
#include <vector>

std::vector<int> squares(int n) {
    std::vector<int> xs;
    for (int i = 0; i < n; i++) xs.push_back(i * i);
    return xs;
}

int main() {
    std::vector<int> s = squares(4);
    std::vector<int> t = squares(3);
    s[0] = 100;
    std::cout << s[0] << " " << s[1] << " " << s[2] << " " << s[3] << "\n";
    std::cout << t[0] << " " << t[1] << " " << t[2] << "\n";
}
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
#include <iostream>
#include <vector>

void show(const std::vector<int>& xs) {
    std::cout << xs[0] << " " << xs[1] << " " << xs[2] << "\n";
}

int main() {
    std::vector<int> a = {1, 2, 3};
    std::vector<int>& b = a;   // &: another name for a
    std::vector<int> c = a;    // no &: a copy
    b[0] = 9;
    c[1] = 7;
    show(a);
    show(b);
    show(c);
}
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
      ask: { q: 'b is made with &, c without. b[0] becomes 9, c[1] becomes 7. What does the first line, a, print?', why: 'The & makes b another name for a, so the 9 shows in both. c is a copy, so the 7 stays there.' },
    },
    cleanup: {
      code: prog`
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<std::vector<int>> kept;
    for (int round = 1; round <= 4; round++) {
        std::vector<int> block(1000, round);
        if (round % 2 == 0) kept.push_back(std::move(block));  // a new owner
    }   // block ends here; if it still owns its numbers, they are freed
    std::cout << kept.size() << "\n";
}
`,
      out: '2\n',
      ask: { why: 'kept took over the blocks of rounds 2 and 4. The other two were freed at the closing brace.' },
    },
    depth: {
      code: prog`
#include <iostream>

int steps(int n) {
    if (n == 1) return 1;
    return 1 + steps(n / 2);
}

int main() {
    std::cout << steps(1000000) << "\n";
}
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
#include <iostream>

int& make() {
    int n = 42;
    return n;
}

int main() {
    std::cout << make() << "\n";
}
`,
      kind: 'runtime',
      line: [5, 3],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'n is gone when make returns, so the reference leads nowhere. The compiler warned: "reference to local variable \'n\' returned".',
      fix: prog`
#include <iostream>

int make() {
    int n = 42;
    return n;           // the value itself
}

int main() {
    std::cout << make() << "\n";
}
`,
      out: '42\n',
    },
    heap: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    xs[0] = 5;
    std::cout << xs[0] << "\n";
}
`,
      kind: 'runtime',
      line: [5, 6],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'xs is empty, so it has no block yet. xs[0] writes through an arrow to nothing.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs(3);
    xs[0] = 5;
    std::cout << xs[0] << "\n";
}
`,
      out: '5\n',
    },
    objects: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {70, 80, 90};
    for (auto m : marks) m += 10;
    for (auto m : marks) std::cout << m << " ";
    std::cout << "\n";
}
`,
      kind: 'wrong',
      line: 6,
      shows: '70 80 90 \n',
      why: 'm is a copy of each number. The copies grow, and the vector never hears of it.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {70, 80, 90};
    for (auto& m : marks) m += 10;
    for (auto m : marks) std::cout << m << " ";
    std::cout << "\n";
}
`,
      out: '80 90 100 \n',
    },
    cleanup: {
      code: prog`
#include <iostream>

int main() {
    char* a = new char[3]{'h', 'i', '\0'};
    char* b = a;
    std::cout << b << "\n";
    delete[] a;
    delete[] b;
}
`,
      kind: 'runtime',
      line: [8, 7],
      shows: 'hi\nfree(): double free detected in tcache 2\nAborted (core dumped)',
      match: 'Aborted',
      why: 'a and b are one block, and it was given back twice. A string or vector owns its block and frees it once.',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    std::string a = "hi";
    std::string& b = a;
    std::cout << b << "\n";
}
`,
      out: 'hi\n',
    },
    depth: {
      code: prog`
#include <iostream>
#include <string>

std::string countdown(int n) {
    if (n == 0) return "go";
    return std::to_string(n) + " " + countdown(n - 2);
}

int main() {
    std::cout << countdown(5) << "\n";
}
`,
      kind: 'runtime',
      line: [5, 6],
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
#include <iostream>
#include <string>

std::string countdown(int n) {
    if (n <= 0) return "go";
    return std::to_string(n) + " " + countdown(n - 2);
}

int main() {
    std::cout << countdown(5) << "\n";
}
`,
      out: '5 3 1 go\n',
    },
  },
  arrange: {
    own: {
      before: prog`
#include <iostream>
#include <vector>

void show(const std::vector<int>& xs) {
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}

int main() {`,
      lines: [
        '    std::vector<int> a = {1, 2, 3};',
        '    {{std::vector<int>|auto&}} b = a;',
        '    b[0] = 9;',
        '    show(a);',
        '    show(b);',
      ],
      after: prog`
}
`,
      free: [[2, 3]],
      out: '1 2 3 \n9 2 3 \n',
    },
    doubles: {
      before: prog`
#include <iostream>
#include <vector>

std::vector<int> doubles(int n) {`,
      lines: [
        '    std::vector<int> xs;',
        '    for (int i = 1; i {{<=|<}} n; i++) {',
        '        xs.push_back({{i * 2|i|n}});',
        '    }',
        '    return {{xs|n}};',
        '}',
      ],
      after: prog`

int main() {
    for (int x : doubles(3)) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '2 4 6 \n',
    },
  },
  makes: {
    digits: {
      idiom: 'Declare `total` inside the function, as late as you can.',
      starter: prog`
#include <iostream>

int digit_sum(int n) {
    // add the digits of n
    return n;
}

int main() {
    int count, n;
    std::cin >> count;
    while (count-- > 0 && std::cin >> n) std::cout << digit_sum(n) << "\n";
}
`,
    },
    remember: {
      idiom: '`std::deque` has `pop_front()`, so nothing has to move up.',
      starter: prog`
#include <iostream>
#include <vector>

std::vector<std::vector<int>> held;

void remember(int number) {
    std::vector<int> page(1000, number);
    held.push_back(page);
    // more than three? let the oldest go
}

int main() {
    int n, number;
    std::cin >> n;
    while (n-- > 0 && std::cin >> number) remember(number);
    for (const auto& page : held) std::cout << page[0] << " ";
    std::cout << "\n";
}
`,
    },
    countdown: {
      idiom: 'Return the vector by value. It is moved out, not copied.',
      starter: prog`
#include <iostream>
#include <vector>

std::vector<int> countdown(int n) {
    std::vector<int> xs(n);
    // fill xs with n, n - 1, ..., 1
    return xs;
}

int main() {
    int n;
    std::cin >> n;
    for (int x : countdown(n)) std::cout << x << " ";
    std::cout << "\n";
}
`,
    },
    raised: {
      idiom: '`const std::vector<int>&` lends the marks without a copy, and without changes.',
      starter: prog`
#include <iostream>
#include <vector>

std::vector<int> raised(std::vector<int>& marks) {
    // this changes the old list; make a new one instead
    for (int& m : marks) m += 10;
    return marks;
}

void show(const std::vector<int>& xs) {
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}

int main() {
    int n;
    std::cin >> n;
    std::vector<int> marks(n);
    for (int& m : marks) std::cin >> m;
    std::vector<int> fresh = raised(marks);
    show(marks);
    show(fresh);
}
`,
    },
    fits: {
      idiom: '`/` between two ints drops the rest, and that is just what you need here.',
      starter: prog`
#include <iostream>

int main() {
    int stack, frame, calls;
    std::cin >> stack >> frame >> calls;
    int fit = 0;  // how many frames fit?
    std::cout << fit << "\n" << "fits" << "\n";  // or too deep?
}
`,
    },
  },
  questions: {
    'mem-dep-catch': { answer: 2, miss: ['There is no error to catch. The system ends the program.', 'No call is ever skipped quietly.', ''], explain: 'The program is ended on the spot. So the depth has to be right from the start, or you write a loop.' },
    'mem-cln-after': { title: 'Using it too late', prompt: 'A program deletes a block and then reads from it. What happens?', options: ['The compiler always refuses it', 'It always stops with an error', 'It always reads 0', 'Anything: old numbers, wrong numbers or a crash'], answer: 3, miss: ['Some compilers warn, but this may be compiled.', 'Sometimes it does. You can’t count on it.', 'Nobody clears a block when it is freed.', ''], explain: 'The block may already hold something else. C++ calls this undefined behaviour. With an owner such as a vector you rarely get there.' },
    'mem-cln-match': { prompt: 'A vector is a local variable. When is its block freed?', options: ['When you call delete', 'At the closing brace of the vector’s room', 'When a collector next runs', 'Only when the program ends'], miss: ['The vector does that for you.', '', 'C++ has no collector.', 'Then every call would leave a block behind.'], explain: 'The room ends, the owner goes, and it takes its block along.' },
    'mem-obj-which': { prompt: 'a is a vector of three numbers. What does `auto b = a;` copy?', options: ['Every number in the vector', 'Only the address of the numbers', 'Nothing. b is empty', 'Only the first number'], answer: 0, miss: ['', 'That is what a pointer does. A vector copies its numbers.', 'b has the same three numbers.', 'A vector is copied as a whole.'], explain: 'b gets a block of its own. A change in b is not seen in a.' },
    'mem-heap-who': { answer: 1, options: ['You, by calling delete each time', 'Its owner, when the owner’s room ends', 'A collector, some time later', 'A count of the arrows, when it reaches 0'], miss: ['With an owner such as a vector you never write that.', '', 'Nothing runs beside your program to look for old blocks.', 'Only a shared_ptr counts. A vector or a unique_ptr is the only owner.'], explain: 'A vector or a unique_ptr owns its block and frees it at the closing brace.' },
    'mem-stk-local': { code: prog`
int tick() {
    int n = 10;
    n++;
    return n;
}

// in main
std::cout << tick() << " " << tick() << " " << tick() << "\n";` },
    'mem-obj-out': { code: prog`
std::vector<int> a = {1, 2, 3};
std::vector<int> b = a;
b[0] = 8;
std::cout << a[0] << "\n";`, answer: 1, explain: 'Without an & the whole list is copied. The 8 goes into the copy, and a keeps its 1.' },
    'mem-obj-copy': { miss: ['The & makes b another name for a.', '', 'That is the address of a.'], options: ['`auto& b = a;`', '`auto b = a;`', '`auto* b = &a;`'], answer: 1, explain: 'A plain variable gets its own copy. & and * both lead back to a.' },
  },
}
export default pack
