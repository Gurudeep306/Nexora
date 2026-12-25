import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Pointers in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-ptr-deref': prog`
int x = {=x}, y = {=y};    // @start
int* p = &x;               // @take
std::cout << *p << "\n";   // @read
*p = 20;                   // @write
p = &y;                    // @move
*p = *p + 1;               // @add
// x is 20 now             @after
`,
    'pl-ptr-arith': prog`
int* p = a;
int* end = a + n;          // @start
int sum = 0;
while (p != end) {
    sum += *p;             // @add
    p++;                   // @step
}
std::cout << sum << "\n";  // @after
`,
    'pl-ptr-null': prog`
int* find(int* a, int n,
          int want) {
    for (int* p = a;
         p != a + n; p++)
        if (*p == want)    // @look
            return p;      // @found
    return nullptr;        // @none
}
int* hit = find(a, n, {=want}); // @start
if (hit != nullptr)        // @check
    std::cout << *hit << "\n";
else
    std::cout << "not there\n";
// nothing was followed blindly @after
`,
    'pl-ptr-arrow': prog`
struct Person {
    std::string name;
    Person* boss;
};
Person* p = &{=who};       // @start
while (p->boss != nullptr) // @look,stop
    p = p->boss;           // @up
std::cout << p->name;      // @after
`,
    'pl-ptr-twice': prog`
void one(int* q) {         // @call1
    q = nullptr;           // @set1
}
void two(int** q) {        // @call2
    *q = nullptr;          // @set2
}
int x = {=x};
int* p = &x;               // @start
one(p);                    // @back1
two(&p);                   // @after
`,
  },
  syntax: {
    address: [
      'int x = 5;\n',
      ['int* p', 'p can hold the address of an int'],
      ' = ',
      ['&x', 'the address of x'],
      ';\nstd::cout << ',
      ['*p', 'follow it, and read'],
      ';\n',
      ['*p = 20;', 'follow it, and write: x is 20'],
      '\n',
      ['p = &y;', 'no star: now p itself changes'],
    ],
    arithmetic: [
      'int a[5] = {10, 20, 30, 40, 50};\nint* p = ',
      ['a', 'the address of a[0]'],
      ';\nint* end = ',
      ['a + 5', 'one past the last: never read it'],
      ';\n',
      ['p++;', 'on to the next int'],
      '\nstd::cout << ',
      ['*(a + 2)', 'the same as a[2]'],
      ';\nstd::cout << ',
      ['end - p', 'how many items lie between'],
      ';',
    ],
    null: [
      'int* hit = find(a, n, 30);\nif (',
      ['hit != nullptr', 'does it lead anywhere?'],
      ') {\n    ',
      ['*hit = 33;', 'safe here'],
      '\n}\n\nint* p = ',
      ['nullptr', 'leads nowhere, on purpose'],
      ';\nif (',
      ['p', 'short for p != nullptr'],
      ') std::cout << *p;',
    ],
    structs: [
      'struct Point { int x, y; };\nPoint a{1, 2};\nPoint* p = &a;\n\n',
      ['p->x', 'the x of the struct p leads to'],
      ' = 10;\n',
      ['(*p).x', 'the same, the long way'],
      ' = 10;\n',
      ['a.x', 'a dot, when you have the struct itself'],
      ' = 10;',
    ],
    const: [
      ['const int* look', 'the int is protected, look may move'],
      ' = &x;\n',
      ['int* const fixed', 'fixed may not move, the int may change'],
      ' = &x;\n\nvoid clear(',
      ['int*& p', 'the pointer of the caller, by reference'],
      ') { p = nullptr; }\nvoid clear2(',
      ['int** pp', 'the address of a pointer: the C way'],
      ') { ',
      ['*pp = nullptr;', 'changes the pointer of the caller'],
      ' }',
    ],
  },
  bridge: {},
  labs: {
    two: {
      code: prog`
#include <iostream>

int main() {
    int a = 1, b = 2;
    int* p = &a;
    int* q = &b;
    *p = *q;
    *q = 5;
    std::cout << a << " " << b << "\n";
}
`,
      out: '2 5\n',
    },
    between: {
      code: prog`
#include <iostream>

int main() {
    int a[] = {10, 20, 30, 40, 50};
    int* p = a + 1;
    int* q = &a[4];
    std::cout << q - p << "\n";
    std::cout << *(p + 2) << "\n";
}
`,
      out: '3\n40\n',
    },
    dot: {
      code: prog`
#include <cstring>
#include <iostream>

int main() {
    const char* name = "photo.jpg";
    const char* dot = std::strchr(name, '.');
    const char* x = std::strchr(name, 'x');
    if (dot != nullptr) std::cout << dot << " at " << dot - name << "\n";
    if (x == nullptr) std::cout << "no x: nullptr\n";
}
`,
      out: '.jpg at 5\nno x: nullptr\n',
    },
    both: {
      code: prog`
#include <iostream>

struct Point { int x, y; };

int main() {
    Point a{1, 2};
    Point* p = &a;
    Point b = *p;
    p->x = 10;
    b.y = 20;
    std::cout << "a: " << a.x << " " << a.y << "\n";
    std::cout << "b: " << b.x << " " << b.y << "\n";
}
`,
      out: 'a: 10 2\nb: 1 20\n',
    },
    look: {
      code: prog`
#include <iostream>

int main() {
    int x = 1, y = 2;
    const int* look = &x;
    int* const fixed = &x;
    look = &y;       // *look = 5; is refused
    *fixed = 7;      // fixed = &y; is refused
    std::cout << *look << " " << x << "\n";
}
`,
      out: '2 7\n',
    },
  },
  breaks: {
    copy: {
      code: prog`
#include <iostream>

int main() {
    int a = 1, b = 2;
    int* p = &a;
    int* q = &b;
    p = q;
    std::cout << "a is " << a << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: 'a is 1\n',
      why: 'p = q copies the address: now both point to b. To copy the number, follow both.',
      fix: prog`
#include <iostream>

int main() {
    int a = 1, b = 2;
    int* p = &a;
    int* q = &b;
    *p = *q;
    std::cout << "a is " << a << "\n";
}
`,
      out: 'a is 2\n',
    },
    'first-three': {
      code: prog`
#include <iostream>

int main() {
    int a[] = {10, 20, 30, 99};
    int n = 3, sum = 0;
    for (int* p = a; p <= a + n; p++) {
        sum += *p;
    }
    std::cout << sum << "\n";
}
`,
      line: 6,
      kind: 'wrong',
      shows: '159\n',
      why: 'a + n is one past the last one you want. Stop when p gets there.',
      fix: prog`
#include <iostream>

int main() {
    int a[] = {10, 20, 30, 99};
    int n = 3, sum = 0;
    for (int* p = a; p != a + n; p++) {
        sum += *p;
    }
    std::cout << sum << "\n";
}
`,
      out: '60\n',
    },
    seven: {
      code: prog`
#include <iostream>

int* seven() {
    int x = 7;
    return &x;
}

int main() {
    int* p = seven();
    std::cout << *p << "\n";
}
`,
      line: [3, 5, 9, 10],
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'x is gone when seven ends. g++ saw it, warned, and hands back a null pointer here. In a longer program the address would look fine. Hand back the number itself.',
      fix: prog`
#include <iostream>

int seven() {
    int x = 7;
    return x;
}

int main() {
    int n = seven();
    std::cout << n << "\n";
}
`,
      out: '7\n',
    },
    dot: {
      code: prog`
#include <iostream>

struct Point { int x, y; };

void move_right(Point* p) {
    p.x += 10;
}

int main() {
    Point a{1, 2};
    move_right(&a);
    std::cout << a.x << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'error: request for member ‘x’ in ‘p’, which is of pointer type ‘Point*’ (maybe you meant to use ‘->’ ?)',
      match: 'request for member ‘x’ in ‘p’, which is of pointer type ‘Point*’',
      why: 'p is only an address. Follow it to the struct first: p->x.',
      fix: prog`
#include <iostream>

struct Point { int x, y; };

void move_right(Point* p) {
    p->x += 10;
}

int main() {
    Point a{1, 2};
    move_right(&a);
    std::cout << a.x << "\n";
}
`,
      out: '11\n',
    },
    skip: {
      code: prog`
#include <iostream>

void skip(const char* s) {
    while (*s == ' ') s++;
}

int main() {
    const char* s = "  chai";
    skip(s);
    std::cout << "[" << s << "]\n";
}
`,
      line: 3,
      kind: 'wrong',
      shows: '[  chai]\n',
      why: 'skip moved its own copy. With const char*& it works on the s of main.',
      fix: prog`
#include <iostream>

void skip(const char*& s) {
    while (*s == ' ') s++;
}

int main() {
    const char* s = "  chai";
    skip(s);
    std::cout << "[" << s << "]\n";
}
`,
      out: '[chai]\n',
    },
  },
  arrange: {
    larger: {
      before: '#include <iostream>\n\nint main() {\n    int a = 3, b = 8;',
      lines: ['    int* p = &a;', '    if (b > a) p = {{&b|b}};', '    {{*p|p}} = 0;', '    std::cout << a << " " << b << "\\n";'],
      after: '}',
      out: '3 0\n',
    },
    turn: {
      before: '#include <iostream>\n\nint main() {\n    int a[] = {1, 2, 3, 4};\n    int* l = a;\n    int* r = a + 3;',
      lines: ['    while ({{l < r|l != a}}) {', '        int t = *l;', '        *l = {{*r|r}};', '        *r = t;', '        l++;\n        r--;', '    }'],
      after: '    std::cout << a[0] << " " << a[1] << " " << a[2] << " " << a[3] << "\\n";\n}',
      out: '4 3 2 1\n',
    },
    every: {
      before: '#include <cstring>\n#include <iostream>\n\nint main() {',
      lines: ['    const char* p = std::strchr("banana", \'a\');', '    while (p != {{nullptr|\'a\'}}) {', '        std::cout << p << "\\n";', '        p = std::strchr({{p + 1|p}}, \'a\');', '    }'],
      after: '}',
      out: 'anana\nana\na\n',
    },
    chain: {
      before: '#include <iostream>\n\nstruct Person { int age; Person* knows; };\n\nint main() {\n    Person meena{30, nullptr}, ravi{25, &meena}, asha{20, &ravi};',
      lines: ['    Person* p = {{&asha|asha}};', '    p = p->knows->knows;', '    {{p->age|p.age}}++;', '    std::cout << p->age << "\\n";'],
      after: '}',
      out: '31\n',
    },
    swap: {
      before: '#include <iostream>\n\nvoid swap_texts(const char** p, const char** q) {',
      lines: ['    const char* old = {{*p|p}};', '    *p = *q;', '    *q = old;', '}'],
      after: '\nint main() {\n    const char* a = "chai";\n    const char* b = "tea";\n    swap_texts(&a, &b);\n    std::cout << a << " " << b << "\\n";\n}',
      out: 'tea chai\n',
    },
  },
  makes: {
    split: {
      starter: prog`
#include <iostream>

void split(int total, int* hours, int* minutes) {
    // your code here
    if (total < 0) *hours = *minutes = 0;
}

int main() {
    int total, h = 0, m = 0;
    if (!(std::cin >> total)) return 1;
    split(total, &h, &m);
    std::cout << h << " " << m << "\n";
}
`,
      idiom: 'In C++ you would take `int& hours`, or hand back a small struct with both.',
    },
    largest: {
      starter: prog`
#include <iostream>

int* largest(int* a, int n) {
    // your code here
    return n > 0 ? a : nullptr;
}

int main() {
    int a[100], n = 0;
    while (n < 100 && std::cin >> a[n]) n++;
    if (n == 0) return 1;
    int* p = largest(a, n);
    std::cout << *p << " at " << p - a << "\n";
}
`,
      idiom: 'The library has it: `std::max_element(a, a + n)` hands back the same pointer.',
    },
    negative: {
      starter: prog`
#include <iostream>

int* first_negative(int* a, int n) {
    // your code here
    return n < 0 ? a : nullptr;
}

int main() {
    int a[100], n = 0;
    while (n < 100 && std::cin >> a[n]) n++;
    int* p = first_negative(a, n);
    if (p == nullptr) std::cout << "none\n";
    else std::cout << *p << " at " << p - a << "\n";
}
`,
      idiom: '`std::find_if` does this for any container, and says "none" with its end.',
    },
    later: {
      starter: prog`
#include <iomanip>
#include <iostream>

struct Time { int h, m; };

void add_minutes(Time* t, int add) {
    // your code here
    if (add < 0) t->h = t->m = 0;
}

int main() {
    Time t{};
    int add;
    if (!(std::cin >> t.h >> t.m >> add)) return 1;
    add_minutes(&t, add);
    std::cout << std::setfill('0') << std::setw(2) << t.h << ":" << std::setw(2) << t.m << "\n";
}
`,
      idiom: 'In C++ this would be `void add_minutes(Time& t, int add)`: it can never be null.',
    },
    take: {
      starter: prog`
#include <cctype>
#include <iostream>
#include <string>

int take(const char** s) {
    int n = 0;
    // your code here: std::isdigit((unsigned char)**s) helps
    return std::isdigit((unsigned char)**s) ? n : -1;
}

int main() {
    std::string text;
    if (!(std::cin >> text)) return 1;
    const char* s = text.c_str();
    int sum = 0;
    for (int i = 0; i < 100 && *s != '\0'; i++) {
        sum += take(&s);
        if (*s == '+') s++;
    }
    std::cout << sum << "\n";
}
`,
      idiom: '`std::from_chars` does it in the library: it hands back a pointer behind the number.',
    },
  },
  questions: {
    'ptr-nul-check': { options: ['`if (*hit != 0) use(*hit);`', '`if (hit != nullptr) use(*hit);`', '`use(*hit); if (hit == nullptr) return;`'] },
    'ptr-nul-dangle': { options: ['`&x`, handed back by a function whose local is x', 'p, after its block was deleted', 'p, set to nullptr', '`&g`, where g is a global variable'], explain: 'Both still hold an address that looks fine, and no if can find that out. nullptr leads nowhere and says so, and a global lives as long as the program.' },
  },
}
export default pack
