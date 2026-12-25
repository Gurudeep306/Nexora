import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Dynamic memory in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-dyn-block': prog`
int n = {=n};              // @start
int* a = new int[n];       // @ask
for (int i = 0; i < n; i++)
    a[i] = i * i;          // @fill
delete[] a;                // @free
a = nullptr;               // @null
// the block is back       @after
`,
    'pl-dyn-grow': prog`
int cap = 2, count = 0;
int* a = new int[cap];     // @start
for (int x = 1; x <= {=n}; x++) {
    if (count == cap) {
        cap *= 2;
        int* b = new int[cap];
        std::copy(a, a + count,
                  b);
        delete[] a;        // @grow
        a = b;
    }
    a[count++] = x;        // @add
}
// delete[] a at the end   @after
`,
    'pl-dyn-own': prog`
Point* make(int x, int y) {
    Point* p = new Point{x, y};
    return p;              // @make
}
void show(const Point* q) {
    std::cout << q->x << " "
              << q->y;     // @show
}
Point* a = make({=x}, {=y}); // @back
show(a);                   // @after1
delete a;                  // @free
// main was the owner      @after
`,
    'pl-dyn-dangle': prog`
int* p = new int({=v});
int* q = p;                // @two
delete p;                  // @free
int* r = new int;          // @reuse
*r = 99;                   // @write
std::cout << *q;           // @read
// q must not be used here @after
`,
    'pl-dyn-leak': prog`
bool tidy = {=first};
int* p = new int[3];       // @one
if (tidy) delete[] p;      // @give
p = new int[3];            // @two
delete[] p;                // @free
// what is still taken?    @after
`,
  },
  syntax: {
    malloc: [
      'int* a = ',
      ['new int[n]', 'room for n ints, contents unknown'],
      ';\na[0] = 5;\n',
      ['delete[] a;', 'give it back, once'],
      '\n',
      ['a = nullptr;', 'so nobody follows it by mistake'],
      '\n\nint* z = ',
      ['new int[n]()', 'the same, filled with zeros'],
      ';\n\n',
      ['std::vector<int> v(n);', 'what you write every day instead'],
    ],
    grow: [
      'if (',
      ['count == cap', 'no place left'],
      ') {\n    int* b = ',
      ['new int[2 * cap]', 'a larger block'],
      ';\n    ',
      ['std::copy(a, a + count, b);', 'all items move over'],
      '\n    ',
      ['delete[] a;', 'the old block goes back'],
      '\n    a = b;\n    cap *= 2;\n}\na[count++] = x;\n\n',
      ['v.push_back(x);', 'a vector does all of that'],
    ],
    objects: [
      'struct Point { int x, y; };\n\nPoint* p = ',
      ['new Point{3, 4}', 'asks for room and fills it'],
      ';\nstd::cout << ',
      ['p->x', 'follow the pointer'],
      ';\n',
      ['delete p;', 'only the owner says this'],
      '\n\nauto q = ',
      ['std::make_unique<Point>(3, 4)', 'an owner that deletes by itself'],
      ';',
    ],
    bugs: [
      ['delete p; p = nullptr;', 'against use after free, and against twice'],
      '\n\nchar* t = new char[',
      ['std::strlen(s) + 1', 'one more, for the end sign'],
      '];\n\n',
      ['delete p;', 'first the old block'],
      '\np = new int(8);\n\n',
      ['auto u = std::make_unique<int>(5);', 'cannot be given back twice, or never'],
    ],
    tools: [
      '// g++ ',
      ['-Wall -Wextra', 'warnings, always on'],
      ' main.cpp\n// g++ ',
      ['-g', 'keeps the line numbers'],
      ' ',
      ['-fsanitize=address', 'checks every access while it runs'],
      ' main.cpp\n// ',
      ['valgrind ./a.out', 'watches a program as it is'],
    ],
  },
  bridge: {},
  projects: {
    asan: {
      files: [
        {
          name: 'main.cpp',
          code: prog`
#include <iostream>

int main() {
    int* p = new int(5);
    delete p;
    if (*p == 7) std::cout << "seven\n";
}
`,
        },
      ],
      run: [
        { cmd: 'g++ main.cpp -o app', out: '' },
        { cmd: './app', out: '' },
        { cmd: 'g++ -g -fsanitize=address main.cpp -o app', out: '' },
        { cmd: './app', fails: true, out: '…\n…ERROR: AddressSanitizer: heap-use-after-free on address …\nREAD of size 4 at …\n    #0 … in main …main.cpp:6\n…\nfreed by thread T0 here:\n…\n    #1 … in main …main.cpp:5\n…\npreviously allocated by thread T0 here:\n…\n    #1 … in main …main.cpp:4\n…\n' },
      ],
    },
  },
  labs: {
    size: {
      code: prog`
#include <iostream>

int main() {
    int* a = new int[10];
    std::cout << "the block: " << 10 * sizeof *a << "\n";
    std::cout << "a itself: " << sizeof a << "\n";
    delete[] a;
}
`,
      out: 'the block: 40\na itself: 8\n',
    },
    copies: {
      code: prog`
#include <iostream>

int copies(int n, int cap, bool doubling) {
    int all = 0;
    for (int count = 0; count < n; count++) {
        if (count == cap) {
            all += count;    // every number moves
            cap = doubling ? cap * 2 : cap + 10;
        }
    }
    return all;
}

int main() {
    std::cout << "ten more: " << copies(1000, 10, false) << "\n";
    std::cout << "doubling: " << copies(1000, 1, true) << "\n";
}
`,
      out: 'ten more: 49500\ndoubling: 1023\n',
    },
    copy: {
      code: prog`
#include <iostream>

struct Point { int x, y; };

int main() {
    Point* a = new Point{1, 2};
    Point* b = new Point;
    *b = *a;
    delete a;
    std::cout << b->x << " " << b->y << "\n";
    delete b;
}
`,
      out: '1 2\n',
    },
    again: {
      code: prog`
#include <cstdint>
#include <iostream>

int main() {
    int* p = new int[4];
    auto before = reinterpret_cast<std::uintptr_t>(p);    // the address, as a number
    delete[] p;
    int* q = new int[4];
    bool same = reinterpret_cast<std::uintptr_t>(q) == before;
    std::cout << (same ? "the same place" : "another place") << "\n";
    delete[] q;
}
`,
      out: 'the same place\n',
    },
    quiet: {
      code: prog`
#include <iostream>

int main() {
    int total = 0;
    for (int i = 0; i < 1000; i++) {
        char* p = new char[100];
        p[0] = 'x';
        total += 100;
    }
    std::cout << total << " bytes taken, none given back\n";
}
`,
      out: '100000 bytes taken, none given back\n',
    },
  },
  breaks: {
    copy: {
      code: prog`
#include <cstring>
#include <iostream>

int main() {
    char name[] = "asha";
    char* copy = new char[std::strlen(name) + 1];
    copy = name;
    copy[0] = 'x';
    std::cout << name << " " << copy << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: 'xsha xsha\n',
      why: 'copy = name copies the address, and the new block is lost. Copy the letters into the block.',
      fix: prog`
#include <cstring>
#include <iostream>

int main() {
    char name[] = "asha";
    char* copy = new char[std::strlen(name) + 1];
    std::strcpy(copy, name);
    copy[0] = 'x';
    std::cout << name << " " << copy << "\n";
    delete[] copy;
}
`,
      out: 'asha xsha\n',
    },
    push: {
      code: prog`
#include <algorithm>
#include <iostream>

int main() {
    int cap = 2, count = 0;
    int* a = new int[cap];
    for (int x = 1; x <= 3; x++) {
        if (count == cap) {
            int* b = new int[2 * cap];
            std::copy(a, a + count, b);
            delete[] a;
            a = b;
        }
        a[count++] = x;
    }
    std::cout << count << " of " << cap << "\n";
    delete[] a;
}
`,
      line: [8, 9, 10, 11, 12],
      kind: 'wrong',
      shows: '3 of 2\n',
      why: 'The block has 4 places, but cap still says 2. count == cap never comes true again, so number 5 is written behind the block.',
      fix: prog`
#include <algorithm>
#include <iostream>

int main() {
    int cap = 2, count = 0;
    int* a = new int[cap];
    for (int x = 1; x <= 3; x++) {
        if (count == cap) {
            int* b = new int[2 * cap];
            std::copy(a, a + count, b);
            delete[] a;
            a = b;
            cap *= 2;
        }
        a[count++] = x;
    }
    std::cout << count << " of " << cap << "\n";
    delete[] a;
}
`,
      out: '3 of 4\n',
    },
    make: {
      code: prog`
#include <iostream>

struct Point { int x; };

Point* make(int x) {
    static Point p;
    p.x = x;
    return &p;
}

int main() {
    Point* a = make(1);
    Point* b = make(2);
    std::cout << a->x << " " << b->x << "\n";
}
`,
      line: [6, 7, 8],
      kind: 'wrong',
      shows: '2 2\n',
      why: 'There is only one static p, and both pointers lead to it. Ask for a new Point in each call.',
      fix: prog`
#include <iostream>

struct Point { int x; };

Point* make(int x) {
    return new Point{x};
}

int main() {
    Point* a = make(1);
    Point* b = make(2);
    std::cout << a->x << " " << b->x << "\n";
    delete a;
    delete b;
}
`,
      out: '1 2\n',
    },
    twice: {
      code: prog`
#include <cstring>
#include <iostream>

int main() {
    char* p = new char[5];
    std::strcpy(p, "chai");
    char* q = p;
    std::cout << q << std::endl;
    delete[] p;
    delete[] q;
    std::cout << "done\n";
}
`,
      line: [9, 10],
      kind: 'runtime',
      shows: 'chai\nfree(): double free detected in tcache 2\nAborted (core dumped)',
      match: 'double free',
      why: 'p and q are two names for one block, and it can go back only once.',
      fix: prog`
#include <cstring>
#include <iostream>

int main() {
    char* p = new char[5];
    std::strcpy(p, "chai");
    char* q = p;
    std::cout << q << std::endl;
    delete[] p;
    std::cout << "done\n";
}
`,
      out: 'chai\ndone\n',
    },
    back: {
      code: prog`
#include <cstring>
#include <iostream>

int main() {
    int left = 0;
    for (const char* word : {"tea", "of", "chai"}) {
        char* copy = new char[std::strlen(word) + 1];
        left++;
        std::strcpy(copy, word);
        if (std::strlen(copy) < 3) continue;
        std::cout << copy << "\n";
        delete[] copy;
        left--;
    }
    std::cout << left << " left\n";
}
`,
      line: 10,
      kind: 'wrong',
      shows: 'tea\nchai\n1 left\n',
      why: 'For "of", continue jumps over the delete. Only the printing should be left out.',
      fix: prog`
#include <cstring>
#include <iostream>

int main() {
    int left = 0;
    for (const char* word : {"tea", "of", "chai"}) {
        char* copy = new char[std::strlen(word) + 1];
        left++;
        std::strcpy(copy, word);
        if (std::strlen(copy) >= 3) std::cout << copy << "\n";
        delete[] copy;
        left--;
    }
    std::cout << left << " left\n";
}
`,
      out: 'tea\nchai\n0 left\n',
    },
  },
  arrange: {
    squares: {
      before: '#include <iostream>\n\nint main() {\n    int n = 4;',
      lines: ['    int* a = new int[n];', '    for (int i = 0; i < n; i++) a[i] = {{i * i|i + i}};', '    for (int i = 0; i < n; i++) std::cout << {{a[i]|a}} << " ";', '    delete[] a;'],
      after: '}',
      out: '0 1 4 9 ',
    },
    life: {
      before: '#include <iostream>\n\nstruct Point { int x, y; };\n\nPoint* make(int x, int y) {\n    return new Point{x, y};\n}\n\nint main() {',
      lines: ['    Point* a = make({{1, 2|2, 1}});', '    a->x = 5;', '    std::cout << a->x << " " << a->y << "\\n";', '    delete {{a|a->x}};'],
      after: '}',
      out: '5 2\n',
    },
    change: {
      before: '#include <iostream>\n\nint main() {\n    int* p = new int(1);',
      lines: ['    std::cout << *p << "\\n";', '    delete p;', '    p = new int(2);', '    std::cout << {{*p|p}} << "\\n";'],
      after: '    delete p;\n}',
      out: '1\n2\n',
    },
  },
  makes: {
    evens: {
      starter: prog`
#include <iostream>

int* evens(const int* a, int n, int* count) {
    int* out = new int[n + 1];
    // your code here
    if (n > 0 && a[0] == 0) *count = 0;
    return out;
}

int main() {
    int a[100], n = 0, count = 0;
    while (n < 100 && std::cin >> a[n]) n++;
    int* e = evens(a, n, &count);
    std::cout << count << ":";
    for (int i = 0; i < count; i++) std::cout << " " << e[i];
    std::cout << "\n";
    delete[] e;
}
`,
      idiom: 'In real C++ you hand back a `std::vector<int>`. It knows its count and frees itself.',
    },
    push: {
      starter: prog`
#include <algorithm>
#include <iostream>

struct List { int* items; int count, cap; };

void push(List& l, int x) {
    // your code here
    if (x < -1000000) l.count = 0;
}

int main() {
    List l{new int[2], 0, 2};
    int x;
    while (std::cin >> x) push(l, x);
    std::cout << l.count << " of " << l.cap << ":";
    for (int i = 0; i < l.count; i++) std::cout << " " << l.items[i];
    std::cout << "\n";
    delete[] l.items;
}
`,
      idiom: 'This is `push_back`. With `size()` and `capacity()` you can watch a vector do it.',
    },
    mirror: {
      starter: prog`
#include <iostream>

struct Point { int x, y; };

Point* mirror(Point* p) {
    // your code here
    return p;
}

int main() {
    Point* a = new Point{};
    if (!(std::cin >> a->x >> a->y)) return 1;
    Point* b = mirror(a);
    std::cout << a->x << " " << a->y << "\n" << b->x << " " << b->y << "\n";
    if (b != a) delete b;
    delete a;
}
`,
      idiom: 'For two ints you need no heap at all: hand back the Point itself, `Point mirror(Point p)`.',
    },
    join: {
      starter: prog`
#include <cstring>
#include <iostream>
#include <string>

char* join(const char* a, const char* b) {
    // your code here
    return new char[a == b ? 2 : 1]();
}

int main() {
    std::string a, b;
    if (!(std::cin >> a >> b)) return 1;
    char* both = join(a.c_str(), b.c_str());
    std::cout << both << "\n";
    delete[] both;
}
`,
      idiom: 'With `std::string` it is `a + b`, and the block goes back by itself.',
    },
    release: {
      starter: prog`
#include <iostream>

int taken = 0, back = 0;

template <typename T>
T* take(int n) {
    taken++;
    return new T[n]();
}

template <typename T>
void give(T* p) {
    back++;
    delete[] p;
}

void release(int** rows, int n) {
    // your code here
    if (rows == nullptr && n > 0) give(rows);
}

int main() {
    int n;
    if (!(std::cin >> n)) return 1;
    int** rows = take<int*>(n + 1);
    for (int i = 0; i < n; i++) rows[i] = take<int>(4);
    release(rows, n);
    std::cout << taken << " taken, " << back << " back\n";
}
`,
      idiom: 'A `std::vector<std::vector<int>>` takes itself down, rows first.',
    },
  },
  questions: {
    'dyn-mal-zero': { options: ['`new int[10]`', '`new int[10]()`', '`new int(10)`'], miss: ['Often zeros in a fresh program, but nobody promises it.', '', 'That is a single int with the value 10.'], explain: 'The two empty brackets fill the block with zeros.' },
    'dyn-mal-size': { prompt: '`double* d = new double[20];` How many bytes does the block have? A double has 8.', explain: 'You count in items, and new works out the bytes: 20 times 8. sizeof d would be the size of the address.' },
    'dyn-mal-pair': { options: ['`int* p = nullptr; delete p;`', '`int* p = new int[2]; delete[] p;`', '`int* p = new int[2]; delete p;`', '`int x; delete &x;`'], explain: 'What came from `new …[n]` goes back with `delete[]`, and x never came from new. Giving back a null pointer does nothing.' },
    'dyn-grw-fail': { prompt: 'A list is full. What is wrong with `delete[] a; a = new int[bigger];`?', options: ['The numbers are gone before they were copied', 'new[] needs the old block', 'It copies everything twice'], miss: ['', 'It asks for a new one, and knows nothing about the old.', 'It copies nothing at all.'], explain: 'First the new block, then copy, then delete the old one.' },
    'dyn-obj-back': { prompt: '`Point* p = new Point[3];` How is it given back?', options: ['`delete p;`', '`delete[] p;`', '`delete p;` three times'], miss: ['That is for a single `new Point`. Here it is undefined.', '', 'There is one block, so it goes back once.'], explain: 'What came from new with [ ] goes back with delete[ ].' },
    'dyn-obj-who': { prompt: '`Point* read_point();` The comment says: “The caller deletes the result.” You call it in main. Who deletes it?', options: ['read_point, at its end', 'main, when it is done with it', 'The system, when main gets it'] },
    'dyn-bug-leak': { prompt: '```cpp\nint* buf = new int[100];\nif (!fill(buf)) return -2;\ndelete[] buf;\nreturn 0;\n```', options: ['When new finds no room', 'When fill fails', 'Never'], miss: ['Then it throws, and there is no block to lose.', '', 'Look at each way out of the function.'], explain: 'The early return jumps over delete. Every way out needs it.' },
    'dyn-bug-string': { prompt: 'You ask for `new char[…]` to hold a copy of "namaste". How many places does it need?' },
    'dyn-tool-seems': { options: ['The old bytes were still there, this time', 'The mistake is harmless', 'delete did nothing'] },
  },
}
export default pack
