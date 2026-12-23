import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* pair, tuple, optional and ranges. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-uti-pair': prog`
std::pair<int, int>
ends(const std::vector<int>& v) {
  int lo = v[0], hi = v[0];     // @init
  for (int x : v) {
    lo = std::min(lo, x);       // @look
    hi = std::max(hi, x);
  }
  return {lo, hi};              // @return
}
int main() {
  std::vector<int> v = // @start
    {{=a}}; // @start
  auto [a, b] = ends(v);        // @unpack
  std::cout << a << " " << b;   // @after
}
`,
    'pl-cpp-uti-tuple': prog`
using Date =
    std::tuple<int, int, int>;
Date a = {{=a}};                 // @start
Date b = {{=b}};                 // @start
bool earlier = a < b;            // @compare
std::cout << std::boolalpha
          << earlier;            // @after
`,
    'pl-cpp-uti-optional': prog`
std::optional<int> first(
    const std::vector<int>& v,
    int above) {
  for (int x : v)
    if (x > above)               // @look
      return x;                  // @some
  return std::nullopt;           // @none
}
auto r = first(v, limit);        // @start
if (r)                           // @test
  std::cout << *r;               // @use
else
  std::cout << "none";           // @empty
`,
    'pl-cpp-uti-ranges': prog`
auto pipe = v                    // @build
    | std::views::filter(even)   // @filter
    | std::views::transform(sq);
int seen = 0;
for (int x : pipe) {
    std::cout << x << "\n";      // @body
    if (++seen == n) break;
}
// v is unchanged   @after
`,
  },
  syntax: {
    pair: [
      ['std::pair<int, std::string>', 'two values, each with its own type'],
      ' p = ',
      ['{3, "tea"}', 'the first part, then the second'],
      ';\n',
      ['p.first', 'the 3'],
      ';  ',
      ['p.second', 'the "tea"'],
      ';\n',
      ['auto [n, word]', 'two new names, one for each part'],
      ' = p;',
    ],
    tuple: [
      ['std::tuple', 'like a pair, with any number of parts'],
      '<std::string, int, double> t = {"Asha", 17, 9.5};\n',
      ['std::get<0>(t)', 'the part at place 0; the number must be a constant'],
      ';\nauto [name, age, points] = t;\n\n',
      ['std::tie(a.year, a.month)', 'a tuple of references, made only to compare'],
      ' < std::tie(b.year, b.month);',
    ],
    optional: [
      ['std::optional<int>', 'an int, or nothing'],
      ' r;            // empty\nr = 7;\n',
      ['if (r)', 'is there a value?'],
      ' std::cout << ',
      ['*r', 'open the box; only after you asked'],
      ';\n',
      ['r.value_or(0)', 'the value, or 0 if there is none'],
      ';\n',
      ['return std::nullopt;', 'hand back an empty box'],
    ],
    views: [
      'auto pipe = v\n    ',
      ['|', 'hand the items on to the next step'],
      ' ',
      ['std::views::filter(even)', 'let only those through that pass the test'],
      '\n    | ',
      ['std::views::transform(sq)', 'change each one on its way'],
      '\n    | ',
      ['std::views::take(3)', 'stop after three'],
      ';\nfor (int x : pipe) std::cout << x;',
    ],
  },
  bridge: {},
  labs: {
    order: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<int, char>> v = {{2, 'b'}, {1, 'z'}, {2, 'a'}};
    std::sort(v.begin(), v.end());
    for (auto [n, c] : v) std::cout << n << " " << c << "\n";
}
`,
      out: '1 z\n2 a\n2 b\n',
    },
    tie: {
      code: prog`
#include <iostream>
#include <tuple>

struct Version { int major, minor, patch; };

bool older(const Version& a, const Version& b) {
    return std::tie(a.major, a.minor, a.patch)
         < std::tie(b.major, b.minor, b.patch);
}

int main() {
    Version a = {2, 9, 1}, b = {2, 10, 0};
    std::cout << (older(a, b) ? "2.10.0" : "2.9.1") << " is newer\n";
}
`,
      out: '2.10.0 is newer\n',
    },
    or: {
      code: prog`
#include <iostream>
#include <optional>

int main() {
    std::optional<int> full = 0;
    std::optional<int> empty;
    std::cout << full.value_or(5) << "\n";
    std::cout << empty.value_or(5) << "\n";
}
`,
      out: '0\n5\n',
    },
    lazy: {
      code: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3, 4};
    auto pipe = v | std::views::filter([](int x) {
        std::cout << "looking at " << x << "\n";
        return x % 2 == 0;
    });
    std::cout << "pipe built\n";
    for (int x : pipe) {
        std::cout << "got " << x << "\n";
        break;
    }
}
`,
      out: 'pipe built\nlooking at 1\nlooking at 2\ngot 2\n',
    },
  },
  breaks: {
    copy: {
      code: prog`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<std::string, int>> stock = {{"pen", 3}, {"cup", 5}};
    for (auto [name, n] : stock) n += 10;
    for (const auto& [name, n] : stock) std::cout << name << " " << n << "\n";
}
`,
      line: 8,
      kind: 'wrong',
      shows: 'pen 3\ncup 5\n',
      why: 'auto takes a copy of each pair, and only the copy grew. `auto&` gives names to the parts of the real pair.',
      fix: prog`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<std::string, int>> stock = {{"pen", 3}, {"cup", 5}};
    for (auto& [name, n] : stock) n += 10;
    for (const auto& [name, n] : stock) std::cout << name << " " << n << "\n";
}
`,
      out: 'pen 13\ncup 15\n',
    },
    index: {
      code: prog`
#include <iostream>
#include <string>
#include <tuple>

int main() {
    std::tuple<std::string, int> t = {"Asha", 17};
    std::cout << t[0] << "\n";
}
`,
      line: 7,
      kind: 'compile',
      shows: 'main.cpp:7:19: error: no match for ‘operator[]’ (operand types are ‘std::tuple<std::__cxx11::basic_string<char, std::char_traits<char>, std::allocator<char> >, int>’ and ‘int’)',
      match: 'no match for ‘operator[]’',
      why: 'The parts have different types, so the compiler must know the place itself. It goes into the angle brackets of get.',
      fix: prog`
#include <iostream>
#include <string>
#include <tuple>

int main() {
    std::tuple<std::string, int> t = {"Asha", 17};
    std::cout << std::get<0>(t) << "\n";
}
`,
      out: 'Asha\n',
    },
    'empty-value': {
      code: prog`
#include <iostream>
#include <map>
#include <optional>
#include <string>

std::optional<int> mark(const std::string& name) {
    static const std::map<std::string, int> all = {{"Asha", 90}, {"Ravi", 70}};
    auto it = all.find(name);
    if (it == all.end()) return std::nullopt;
    return it->second;
}

int main() {
    std::cout << mark("Asha").value() << "\n";
    std::cout << mark("Zoya").value() << "\n";
}
`,
      line: 15,
      kind: 'runtime',
      shows: "90\nterminate called after throwing an instance of 'std::bad_optional_access'\n  what():  bad optional access",
      match: 'std::bad_optional_access',
      why: 'There is nothing in the box, so value throws. value_or brings a spare value.',
      fix: prog`
#include <iostream>
#include <map>
#include <optional>
#include <string>

std::optional<int> mark(const std::string& name) {
    static const std::map<std::string, int> all = {{"Asha", 90}, {"Ravi", 70}};
    auto it = all.find(name);
    if (it == all.end()) return std::nullopt;
    return it->second;
}

int main() {
    std::cout << mark("Asha").value() << "\n";
    std::cout << mark("Zoya").value_or(0) << "\n";
}
`,
      out: '90\n0\n',
    },
    'into-vector': {
      code: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3, 4};
    auto even = v | std::views::filter([](int x) { return x % 2 == 0; });
    std::vector<int> e = even;
    std::cout << e.size() << "\n";
}
`,
      line: 8,
      kind: 'compile',
      shows: 'main.cpp:8:26: error: conversion from ‘std::ranges::filter_view<std::ranges::ref_view<std::vector<int> >, main()::<lambda(int)> >’ to non-scalar type ‘std::vector<int>’ requested',
      match: 'to non-scalar type ‘std::vector<int>’ requested',
      why: 'A view is not a vector, and nothing turns one into the other by itself. Give the vector the two ends of the view.',
      fix: prog`
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3, 4};
    auto even = v | std::views::filter([](int x) { return x % 2 == 0; });
    std::vector<int> e(even.begin(), even.end());
    std::cout << e.size() << "\n";
}
`,
      out: '2\n',
    },
  },
  arrange: {
    most: {
      before: '#include <algorithm>\n#include <iostream>\n#include <map>\n#include <string>\n#include <vector>\n\nint main() {\n    std::map<std::string, int> freq = {{"milk", 1}, {"tea", 3}, {"water", 2}};',
      lines: [
        '    std::vector<std::pair<int, std::string>> v;',
        '    for (const auto& [word, n] : freq) v.emplace_back({{n|word}}, {{word|n}});',
        '    std::sort(v.begin(), v.end());',
        '    auto [n, word] = v.{{back()|front()}};',
        '    std::cout << word << " " << n << "\\n";',
      ],
      after: '}',
      out: 'tea 3\n',
    },
    digits: {
      before: '#include <iostream>\n#include <optional>\n#include <string>\n\nstd::optional<int> digit(char c) {\n    if (c < \'0\' || c > \'9\') return std::nullopt;\n    return c - \'0\';\n}\n\nint main() {\n    std::string text = "a4-0b56";',
      lines: [
        '    int sum = 0;',
        '    for (char c : text) {',
        '        std::optional<int> d = digit(c);',
        '        if ({{d|!d}}) sum += {{*d|c}};',
        '    }',
        '    std::cout << sum << "\\n";',
      ],
      after: '}',
      out: '15\n',
    },
  },
  makes: {
    results: {
      starter: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <utility>\n#include <vector>\n\nint main() {\n    std::string name;\n    int mark;\n    while (std::cin >> name >> mark) {\n        // your code here\n    }\n}\n',
      idiom: 'The minus trick is for quick code. In larger programs, write a struct and say the order in a lambda.',
    },
    earliest: {
      starter: '#include <iostream>\n#include <tuple>\n#include <vector>\n\nint main() {\n    int h, m, s;\n    while (std::cin >> h >> m >> s) {\n        // your code here\n    }\n}\n',
      idiom: 'Let `<` of a tuple do the work. Nested ifs for hours, minutes and seconds are a classic place for bugs.',
    },
    repeat: {
      starter: '#include <iostream>\n#include <optional>\n#include <set>\n#include <vector>\n\nstd::optional<int> first_repeat(const std::vector<int>& v) {\n    // your code here\n    return v.empty() ? 0 : v[0];\n}\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n    if (auto r = first_repeat(v)) std::cout << *r << "\\n";\n    else std::cout << "none\\n";\n}\n',
      idiom: '`if (!seen.insert(x).second) return x;` puts it in and asks whether it was new, in one step.',
    },
    'even-squares': {
      starter: '#include <iostream>\n#include <ranges>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n\n    // your code here\n}\n',
      idiom: 'Give long lambdas a name first, such as `even` and `square`. Then the pipe reads like a sentence.',
    },
  },
}
export default pack
