import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Templates. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-tem-make': prog`
template <typename T>     // @new
T larger(T a, T b) {      // @new
  return a > b ? a : b;
}
// larger(…) is called with
// {=s}   @start,again
// that was all   @after
`,
    'pl-cpp-tem-last': prog`
template <typename T, int N>
struct Last {
  T data[N];              // @start
  int next = 0;           // @start
  void push(T x) {
    data[next] = x;       // @push
    next = (next + 1) % N; // @push
  }
};
Last<int, {=n}> r;            // @start
for (int x : {{=a}})
  r.push(x);              // @push
// r is full of the newest   @after
`,
    'pl-cpp-tem-check': prog`
template <typename T>
concept Summable =
  requires(T a, T b) {
    a + b;                // @plus
    a < b;                // @less
  };
template <Summable T>     // @start,yes,no
T sum_above(
    const std::vector<T>& v,
    T limit);
// tried with {=s}   @after
`,
    'pl-cpp-tem-power': prog`
constexpr
int power(int b, int e) {
  if (e == 0) return 1;       // @base
  return b * power(b, e - 1); // @call,back
}
constexpr int x =
  power({=b}, {=e});              // @start
int places[x];                // @after
std::cout << x;               // @after
`,
  },
  syntax: {
    function: [
      ['template <typename T>', 'what follows is a pattern; T is any type'],
      '\n',
      ['T larger(T a, T b)', 'takes two of a type, returns one of it'],
      ' { return a > b ? a : b; }\n\n',
      ['larger(3, 7)', 'the compiler sees two ints: T is int'],
      ';\n',
      ['larger<double>(3, 2.5)', 'here you say what T is'],
      ';',
    ],
    class: [
      'template <',
      ['typename T', 'any type'],
      ', ',
      ['int N', 'a number, known while compiling'],
      '>\nstruct Last {\n    ',
      ['T data[N];', 'N places for T, inside the object'],
      '\n    void push(const T& x);\n};\n\n',
      ['Last<int, 3>', 'a type; Last<int, 4> is another one'],
      ' r;',
    ],
    concept: [
      'template <typename T>\nconcept ',
      ['Summable', 'a name for a requirement'],
      ' = requires(T a, T b) {\n    ',
      ['a + b;', 'this has to compile; it is never run'],
      '\n    a < b;\n};\n\ntemplate <',
      ['Summable T', 'only types that pass'],
      '>\nT total(const std::vector<T>& v);\n\nvoid show(',
      ['std::integral auto x', 'the short form, with a concept from the library'],
      ');',
    ],
    constexpr: [
      ['constexpr', 'may be worked out while compiling'],
      ' int square(int x) { return x * x; }\n',
      ['constexpr int n = square(5);', 'must be worked out while compiling'],
      '\n',
      ['static_assert(n == 25);', 'if this is false, there is no program'],
      '\n\n',
      ['if constexpr (sizeof(T) == 1)', 'only the branch that fits is compiled'],
      ' { }',
    ],
  },
  bridge: {},
  labs: {
    static: {
      code: prog`
#include <iostream>

template <typename T>
int count() {
    static int n = 0;
    return ++n;
}

int main() {
    std::cout << count<int>() << " ";
    std::cout << count<int>() << " ";
    std::cout << count<double>() << "\n";
}
`,
      out: '1 2 1\n',
    },
    sizes: {
      code: prog`
#include <iostream>

template <typename T, int N>
struct Block {
    T data[N];
};

int main() {
    std::cout << sizeof(Block<int, 4>) << " and "
              << sizeof(Block<char, 4>) << "\n";
}
`,
      out: '16 and 4\n',
    },
    pick: {
      code: prog`
#include <concepts>
#include <iostream>

void show(std::integral auto) { std::cout << "whole "; }
void show(std::floating_point auto) { std::cout << "fraction "; }
void show(auto) { std::cout << "other "; }

int main() {
    show(3);
    show('a');
    show(2.5);
    std::cout << "\n";
}
`,
      out: 'whole whole fraction \n',
    },
    'early-late': {
      code: prog`
#include <array>
#include <iostream>

constexpr int seats(int rows) { return rows * 4; }

int main() {
    std::array<int, seats(3)> bus{};
    static_assert(seats(3) == 12);
    int rows = 5;
    rows++;
    std::cout << bus.size() << " " << seats(rows) << "\n";
}
`,
      out: '12 24\n',
    },
    special: {
      code: prog`
#include <iostream>
#include <string>

template <typename T>
std::string name() { return "something"; }

template <>
std::string name<int>() { return "int"; }

int main() {
    std::cout << name<int>() << " " << name<long>() << "\n";
}
`,
      out: 'int something\n',
    },
  },
  breaks: {
    'two-types': {
      code: prog`
#include <iostream>

template <typename T>
T larger(T a, T b) {
    return a > b ? a : b;
}

int main() {
    std::cout << larger(3, 2.5) << "\n";
}
`,
      line: 9,
      kind: 'compile',
      shows: 'main.cpp:9:24: error: no matching function for call to ‘larger(int, double)’',
      match: 'no matching function for call to ‘larger(int, double)’',
      why: 'The first argument says T is int, the second says T is double. The compiler does not choose for you: say it.',
      fix: prog`
#include <iostream>

template <typename T>
T larger(T a, T b) {
    return a > b ? a : b;
}

int main() {
    std::cout << larger<double>(3, 2.5) << "\n";
}
`,
      out: '3\n',
    },
    'other-size': {
      code: prog`
#include <iostream>

template <typename T, int N>
struct Block {
    T data[N];
};

int main() {
    Block<int, 3> a = {{7, 8, 9}};
    Block<int, 4> b;
    b = a;
    std::cout << b.data[0] << "\n";
}
`,
      line: [10, 9, 11],
      kind: 'compile',
      shows: 'main.cpp:11:9: error: no match for ‘operator=’ (operand types are ‘Block<int, 4>’ and ‘Block<int, 3>’)',
      match: 'no match for ‘operator=’',
      why: 'N is part of the type. A block of 3 and a block of 4 are as different as an int and a string.',
      fix: prog`
#include <iostream>

template <typename T, int N>
struct Block {
    T data[N];
};

int main() {
    Block<int, 3> a = {{7, 8, 9}};
    Block<int, 3> b;
    b = a;
    std::cout << b.data[0] << "\n";
}
`,
      out: '7\n',
    },
    half: {
      code: prog`
#include <concepts>
#include <iostream>

template <typename T>
concept Number = std::integral<T>;

template <Number T>
T half(T x) { return x / 2; }

int main() {
    std::cout << half(6) << "\n";
    std::cout << half(5.0) << "\n";
}
`,
      line: [5, 7],
      kind: 'compile',
      shows: 'main.cpp:12:22: error: no matching function for call to ‘half(double)’',
      match: 'no matching function for call to ‘half(double)’',
      why: 'The concept lets only whole numbers in, and 5.0 is a double. The word Number promised more than the line below it.',
      fix: prog`
#include <concepts>
#include <iostream>

template <typename T>
concept Number = std::integral<T> || std::floating_point<T>;

template <Number T>
T half(T x) { return x / 2; }

int main() {
    std::cout << half(6) << "\n";
    std::cout << half(5.0) << "\n";
}
`,
      out: '3\n2.5\n',
    },
    late: {
      code: prog`
#include <iostream>

constexpr int square(int x) { return x * x; }

int main() {
    int n = 5;
    constexpr int s = square(n);
    std::cout << s << "\n";
}
`,
      line: [6, 7],
      kind: 'compile',
      shows: 'main.cpp:7:30: error: the value of ‘n’ is not usable in a constant expression',
      match: 'the value of ‘n’ is not usable in a constant expression',
      why: 's must be known while compiling, and n is an ordinary variable that could change. Promise that it does not.',
      fix: prog`
#include <iostream>

constexpr int square(int x) { return x * x; }

int main() {
    constexpr int n = 5;
    constexpr int s = square(n);
    std::cout << s << "\n";
}
`,
      out: '25\n',
    },
  },
  arrange: {
    show: {
      before: '#include <iostream>\n#include <string>\n#include <vector>\n',
      lines: ['template <typename {{T|int}}>', 'void show(const std::vector<T>& v) {', '    for (const {{T|int}}& x : v) std::cout << x << " ";', '    std::cout << "\\n";', '}'],
      after: '\nint main() {\n    show(std::vector<int>{4, 2});\n    show(std::vector<std::string>{"tea", "milk"});\n}',
      out: '4 2 \ntea milk \n',
    },
    gcd: {
      before: '#include <iostream>\n',
      lines: ['constexpr int gcd(int a, int b) {', '    if (b == 0) return {{a|b}};', '    return gcd(b, a {{%|/}} b);', '}', 'static_assert(gcd(18, 12) == 6);'],
      after: '\nint main() {\n    std::cout << gcd(18, 12) << "\\n";\n}',
      out: '6\n',
    },
  },
  makes: {
    largest: {
      starter: '#include <iostream>\n#include <string>\n#include <vector>\n\n// make this a template that works for every type\nint largest(const std::vector<int>& v) {\n    return v[0];\n}\n\ntemplate <typename T>\nstd::vector<T> read_all() {\n    std::vector<T> v;\n    for (T x; std::cin >> x; ) v.push_back(x);\n    return v;\n}\n\nint main() {\n    std::string kind;\n    std::cin >> kind;\n    if (kind == "int") std::cout << largest(read_all<int>()) << "\\n";\n    // add these two when largest is a template:\n    // if (kind == "double") std::cout << largest(read_all<double>()) << "\\n";\n    // if (kind == "word") std::cout << largest(read_all<std::string>()) << "\\n";\n}\n',
      idiom: 'The library has it: `*std::max_element(v.begin(), v.end())`, or `std::ranges::max(v)`.',
    },
    recent: {
      starter: '#include <iostream>\n#include <string>\n#include <vector>\n\ntemplate <typename T, int N>\nclass Last {\n    T data[N];\n    int count = 0;\npublic:\n    void push(const T& x) {\n        data[0] = x;    // only one place is used so far\n        count = 1;\n    }\n    std::vector<T> items() const {\n        std::vector<T> out;\n        if (count > 0) out.push_back(data[0]);\n        return out;\n    }\n};\n\nint main() {\n    Last<std::string, 3> last;\n    for (std::string s; std::cin >> s; ) last.push(s);\n    std::string gap;\n    for (const auto& s : last.items()) {\n        std::cout << gap << s;\n        gap = " ";\n    }\n    std::cout << "\\n";\n}\n',
      idiom: 'Use `std::array<T, N>` for the places: it can be copied, and `at` checks the position.',
    },
    twice: {
      starter: '#include <concepts>\n#include <iostream>\n#include <string>\n\ntemplate <typename T>\nvoid twice(const T& x) {\n    // a number is doubled, anything else is written two times\n    std::cout << x << "\\n";\n}\n\nint main() {\n    std::string kind;\n    std::cin >> kind;\n    if (kind == "int") { int x; std::cin >> x; twice(x); }\n    if (kind == "double") { double x; std::cin >> x; twice(x); }\n    if (kind == "word") { std::string x; std::cin >> x; twice(x); }\n}\n',
      idiom: 'Few types: plain overloads. A whole family of types: a concept. A small difference inside: `if constexpr`.',
    },
    prime: {
      starter: '#include <iostream>\n#include <string>\n\nconstexpr bool prime(int n) {\n    // your code here\n    return n > 1000;\n}\nstatic_assert(prime(1009));   // run by the compiler\n\nint main() {\n    std::string gap;\n    for (int n; std::cin >> n; ) {\n        std::cout << gap << (prime(n) ? "yes" : "no");\n        gap = " ";\n    }\n    std::cout << "\\n";\n}\n',
      idiom: 'Add the edges to the test: `static_assert(prime(7) && !prime(9) && !prime(1));`. It runs on every build, for free.',
    },
  },
}
export default pack
