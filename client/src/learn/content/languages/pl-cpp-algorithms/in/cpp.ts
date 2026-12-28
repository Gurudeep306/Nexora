import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The algorithms. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-alg-sort': prog`
// std::sort(v.begin(), v.end());
void sort(It lo, It hi) {        // @start
  if (hi - lo < 2) return;       // @one
  auto pivot = *lo;              // @pivot
  auto m = std::partition(       // @compare
      lo + 1, hi, less(pivot));
  std::iter_swap(lo, m - 1);     // @place
  sort(lo, m - 1);
  sort(m, hi);
}                                // @after
`,
    'pl-cpp-alg-order': prog`
using S = const std::string&;
bool shorter(S a, S b) {
  return a.size() < b.size();  // @ask
}
std::stable_sort(              // @start
    words.begin(),
    words.end(), shorter);     // @placed
// shortest first   @after
`,
    'pl-cpp-alg-bound': prog`
// how lower_bound works   @start
while (lo < hi) {
  auto mid = lo + (hi - lo) / 2;
  if (*mid < x)                  // @look
    lo = mid + 1;                // @right
  else
    hi = mid;                    // @left
}
return lo;                       // @after
`,
    'pl-cpp-alg-remove': prog`
auto to = v.begin();             // @start
for (int x : v)
  if (!odd(x))                   // @look
    *to++ = x;                   // @keep
auto first = to;                 // @returned
v.erase(first, v.end());         // @erase
`,
    'pl-cpp-alg-whole': prog`
int sum = std::accumulate(
    v.begin(), v.end(),          // @add
    start);                      // @start
std::cout << sum;                // @after
`,
  },
  syntax: {
    sort: [
      'std::sort(',
      ['v.begin()', 'the first item to sort'],
      ', ',
      ['v.end()', 'the place after the last one'],
      ');\nstd::sort(v.begin(), ',
      ['v.begin() + 3', 'stop before place 3'],
      ');\n',
      ['std::ranges::sort(v)', 'all of v, since C++20'],
      ';',
    ],
    lambda: [
      'std::sort(v.begin(), v.end(),\n    ',
      ['[]', 'a small function starts here'],
      '(',
      ['const Student& a, const Student& b', 'the two items sort asks about'],
      ') {\n        return ',
      ['a.marks > b.marks', 'does a come before b?'],
      ';\n    });\n',
      ['std::stable_sort', 'the same, but equal items keep their old order'],
      '(…);',
    ],
    bounds: [
      ['std::lower_bound', 'the first item that is not less than 30'],
      '(v.begin(), v.end(), 30);\n',
      ['std::upper_bound', 'the first item that is greater than 30'],
      '(v.begin(), v.end(), 30);\n',
      ['std::binary_search', 'is it there? only true or false'],
      '(v.begin(), v.end(), 30);',
    ],
    erase: [
      'v.',
      ['erase', 'the vector cuts off everything from there to the end'],
      '(',
      ['std::remove(v.begin(), v.end(), 0)', 'keeps the rest in front, hands back where the leftovers begin'],
      ', v.end());\n\n',
      ['std::erase(v, 0)', 'both steps in one, since C++20'],
      ';\n',
      ['std::erase_if(v, odd)', 'every item for which odd says yes'],
      ';',
    ],
    whole: [
      ['std::accumulate', 'adds up; it is in the header numeric'],
      '(v.begin(), v.end(), ',
      ['0', 'the start value; its type is the type of the sum'],
      ');\n',
      ['std::count_if', 'how many pass the test'],
      '(v.begin(), v.end(), passed);\n',
      ['*std::max_element', 'a place, so the star reads the item'],
      '(v.begin(), v.end());\n',
      ['std::transform', 'writes f(item) for every item'],
      '(v.begin(), v.end(), ',
      ['v.begin()', 'where to write: here, over the old ones'],
      ', f);',
    ],
  },
  bridge: {},
  labs: {
    part: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {9, 5, 8, 2, 1};
    std::sort(v.begin(), v.begin() + 3);
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '5 8 9 2 1 \n',
    },
    marks: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int marks;
};

int main() {
    std::vector<Student> v = {{"Ravi", 80}, {"Asha", 95}, {"Meera", 80}};
    std::stable_sort(v.begin(), v.end(),
        [](const Student& a, const Student& b) { return a.marks > b.marks; });
    for (const Student& s : v) std::cout << s.name << " ";
    std::cout << "\n";
}
`,
      out: 'Asha Ravi Meera \n',
    },
    'count-equal': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 2, 2, 5};
    auto lo = std::lower_bound(v.begin(), v.end(), 2);
    auto hi = std::upper_bound(v.begin(), v.end(), 2);
    std::cout << lo - v.begin() << " and " << hi - v.begin()
              << ", so " << hi - lo << " of them\n";
}
`,
      out: '1 and 4, so 3 of them\n',
    },
    leftovers: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 0, 8, 0, 2};
    auto first = std::remove(v.begin(), v.end(), 0);
    std::cout << v.size() << ", and";
    for (auto it = v.begin(); it != first; ++it) std::cout << " " << *it;
    std::cout << "\n";
}
`,
      out: '5, and 5 8 2\n',
    },
    report: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v = {72, 35, 90, 58};
    auto passed = [](int m) { return m >= 40; };
    std::cout << std::count_if(v.begin(), v.end(), passed)
              << " passed, best "
              << *std::max_element(v.begin(), v.end())
              << ", sum "
              << std::accumulate(v.begin(), v.end(), 0) << "\n";
}
`,
      out: '3 passed, best 90, sum 255\n',
    },
  },
  breaks: {
    dedupe: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, 1, 3, 2, 1};

    v.erase(std::unique(v.begin(), v.end()), v.end());
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      line: [6, 8],
      kind: 'wrong',
      shows: '3 1 3 2 1 \n',
      why: 'unique compares neighbours only, and no two equal ones stand side by side. After sorting they do.',
      fix: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, 1, 3, 2, 1};
    std::sort(v.begin(), v.end());
    v.erase(std::unique(v.begin(), v.end()), v.end());
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '1 2 3 \n',
    },
    whole: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Person { std::string name; int age; };

int main() {
    std::vector<Person> v = {{"Ravi", 20}, {"Zoya", 17}};
    std::sort(v.begin(), v.end(),
        [](const Person& a, const Person& b) { return a < b; });
    std::cout << v[0].name << "\n";
}
`,
      line: 11,
      kind: 'compile',
      shows: 'main.cpp:11:57: error: no match for ‘operator<’ (operand types are ‘const Person’ and ‘const Person’)',
      match: 'no match for ‘operator<’',
      why: 'C++ does not know which person is less. Say what to compare: the ages.',
      fix: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Person { std::string name; int age; };

int main() {
    std::vector<Person> v = {{"Ravi", 20}, {"Zoya", 17}};
    std::sort(v.begin(), v.end(),
        [](const Person& a, const Person& b) { return a.age < b.age; });
    std::cout << v[0].name << "\n";
}
`,
      out: 'Zoya\n',
    },
    'not-sorted': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {9, 3, 7, 1, 5};

    bool there = std::binary_search(v.begin(), v.end(), 9);
    std::cout << (there ? "yes" : "no") << "\n";
}
`,
      line: [6, 8],
      kind: 'wrong',
      shows: 'no\n',
      why: 'It looks at 7, the middle, and throws the left half away: 9 must be on the right, if v is sorted. It is not.',
      fix: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {9, 3, 7, 1, 5};
    std::sort(v.begin(), v.end());
    bool there = std::binary_search(v.begin(), v.end(), 9);
    std::cout << (there ? "yes" : "no") << "\n";
}
`,
      out: 'yes\n',
    },
    'only-remove': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 0, 8, 0, 2};
    auto first = std::remove(v.begin(), v.end(), 0);
    std::cout << "removed " << v.end() - first << ": ";
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      line: 8,
      missing: true,
      kind: 'wrong',
      shows: 'removed 2: 5 8 2 0 2 \n',
      why: 'The zeros are gone, but the vector is as long as before. The last two are leftovers. erase cuts them off.',
      fix: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, 0, 8, 0, 2};
    auto first = std::remove(v.begin(), v.end(), 0);
    std::cout << "removed " << v.end() - first << ": ";
    v.erase(first, v.end());
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: 'removed 2: 5 8 2 \n',
    },
    cut: {
      code: prog`
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<double> prices = {2.5, 3.5, 0.75};
    double sum = std::accumulate(prices.begin(), prices.end(), 0);
    std::cout << sum << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: '5\n',
      why: 'The start value 0 is an int, so every step is cut to an int: 2, then 5, then 5. Start with 0.0.',
      fix: prog`
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<double> prices = {2.5, 3.5, 0.75};
    double sum = std::accumulate(prices.begin(), prices.end(), 0.0);
    std::cout << sum << "\n";
}
`,
      out: '6.75\n',
    },
  },
  arrange: {
    median: {
      before: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {',
      lines: [
        '    std::vector<int> v = {95, 60, 40, 75, 10};',
        '    std::sort(v.begin(), {{v.end()|v.begin()}});',
        '    std::cout << v[{{v.size() / 2|v.size() - 2}}] << "\\n";',
        '    std::cout << v.{{back()|front()}} << "\\n";',
      ],
      after: '}',
      out: '60\n95\n',
    },
    'two-keys': {
      before: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\n\nstruct Player { std::string name; int points; };\n\nint main() {\n    std::vector<Player> v = {{"Zoya", 7}, {"Ravi", 5}, {"Asha", 7}};',
      lines: [
        '    std::sort(v.begin(), v.end(), [](const Player& a, const Player& b) {',
        '        if (a.points {{!=|==}} b.points)',
        '            return a.points {{>|<}} b.points;',
        '        return a.name {{<|>}} b.name;',
        '    });',
      ],
      after: '    for (const Player& p : v) std::cout << p.name << "\\n";\n}',
      out: 'Asha\nZoya\nRavi\n',
    },
    unique: {
      before: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v = {7, 1, 3, 1, 7, 7};',
      lines: [
        '    std::sort(v.begin(), v.end());',
        '    auto last = std::unique(v.begin(), v.end());',
        '    v.erase({{last|v.begin()}}, {{v.end()|last}});',
        '    for (int x : v) std::cout << x << " ";',
      ],
      after: '    std::cout << "\\n";\n}',
      out: '1 3 7 \n',
    },
  },
  makes: {
    closest: {
      starter: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n\n    // your code here\n}\n',
      idiom: 'Sorting first turns "compare all pairs" into "compare neighbours". Look for this trick often.',
    },
    'last-digit': {
      starter: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n\n    // sort v here\n\n    for (int x : v) std::cout << x << " ";\n    std::cout << "\\n";\n}\n',
      idiom: 'With several rules, `std::tie` or pairs compare part by part: `std::pair(a % 10, -a) < std::pair(b % 10, -b)`.',
    },
    rank: {
      starter: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> v(n);\n    for (int& x : v) std::cin >> x;\n\n    for (int x; std::cin >> x; ) {\n        // print the rank of x\n    }\n}\n',
      idiom: 'Sort once, search often. The sort pays for itself after a few searches.',
    },
    clean: {
      starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n\n    // your code here\n}\n',
      idiom: '`std::erase_if` replaced the erase-remove pair in C++20. You will still meet the pair in older code.',
    },
    below: {
      starter: '#include <algorithm>\n#include <iostream>\n#include <numeric>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n\n    // your code here\n}\n',
      idiom: 'Named algorithms read like the task: add up, then count if. A raw loop hides which one it is.',
    },
  },
}
export default pack
