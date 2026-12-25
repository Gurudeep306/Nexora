import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* map, set and the unordered ones. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-map-find': prog`
std::map<int, std::string> m;  // @start
// … fill it …
auto it = m.find(x);           // @find
if (it != m.end())
    std::cout << "found";      // @hit
else
    std::cout << "not there";  // @miss
`,
    'pl-cpp-map-count': prog`
std::map<std::string, int>
    freq;                        // @start
for (const auto& w : words)
    freq[w]++;                   // @add
for (const auto& [k, n] : freq)  // @after
    std::cout << k << " " << n
              << "\n";
`,
    'pl-cpp-map-bound': prog`
std::set<int> buses = // @start
  {{=a}}; // @start
auto it =
    buses.lower_bound(now);      // @bound
if (it != buses.end())           // @after
    std::cout << *it;
else
    std::cout << "no bus";
`,
    'pl-cpp-map-hash': prog`
std::unordered_set<int> s;   // @start
for (int k : keys)
    s.insert(k);             // @insert
if (s.contains(x))           // @find
    std::cout << "yes";
else
    std::cout << "no";
// no order in s   @after
`,
    'pl-cpp-map-same': prog`
struct Shorter {               // @start
  bool operator()(
      const std::string& a,
      const std::string& b)
      const {
    return a.size() < b.size();
  }
};
std::set<std::string, Shorter>
    s;
for (const auto& w : words)
  s.insert(w);                 // @insert
std::cout << s.size();         // @after
`,
  },
  syntax: {
    map: [
      'std::map<',
      ['std::string', 'the key: what you look up'],
      ', ',
      ['int', 'the value: what you find there'],
      '> ages;\n',
      ['ages["Asha"] = 19;', 'store 19 under Asha'],
      '\nauto it = ',
      ['ages.find("Ravi")', 'look, without changing anything'],
      ';\nif (it != ages.end())\n    std::cout << ',
      ['it->second', 'the value at this place; first is the key'],
      ';',
    ],
    count: [
      'std::map<std::string, int> freq;\nfor (',
      ['const auto& w', 'each word in turn, not copied'],
      ' : words)\n    ',
      ['freq[w]', 'the count of this word, made if missing'],
      ['++', 'one more'],
      ';\nfor (const auto& ',
      ['[word, n]', 'names for the key and the value'],
      ' : freq)\n    std::cout << word << " " << n << "\\n";',
    ],
    set: [
      ['s.insert(5);', 'put it in, unless it is there'],
      '\n',
      ['s.contains(5)', 'is it there? true or false'],
      ';\n',
      ['s.lower_bound(25)', 'the place of the first item not below 25'],
      ';\n',
      ['*s.begin()', 'the smallest item'],
      ';\n',
      ['s.erase(5);', 'take it out, if it is there'],
    ],
    unordered: [
      ['std::unordered_map', 'the same idea as map, with buckets inside'],
      '<std::string, int> stock;\n',
      ['stock["tea"] = 3;', 'hash the key, go to its bucket, store 3'],
      '\n',
      ['stock.contains("tea")', 'look in one bucket only'],
      ';\n',
      ['stock.reserve(1000);', 'take enough buckets for 1000 keys now'],
    ],
    less: [
      'struct Point {\n    int x, y;\n    ',
      ['bool operator<', 'answers: does this one come before other?'],
      '(const Point& other) ',
      ['const', 'comparing changes neither point'],
      ' {\n        ',
      ['if (x != other.x) return x < other.x;', 'x decides when it can'],
      '\n        ',
      ['return y < other.y;', 'the same x: y decides'],
      '\n    }\n};\n\nstruct Shorter {\n    bool ',
      ['operator()', 'an order kept outside the type, called like a function'],
      '(const std::string& a, const std::string& b) const;\n};\n',
      ['std::set<std::string, Shorter>', 'a set that uses that order'],
      ' words;',
    ],
  },
  bridge: {},
  labs: {
    order: {
      code: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> ages;
    ages["Zoya"] = 21;
    ages["Asha"] = 19;
    ages["Ravi"] = 20;
    for (const auto& [name, age] : ages) std::cout << name << " ";
    std::cout << "\n" << ages["Asha"] << "\n";
}
`,
      out: 'Asha Ravi Zoya \n19\n',
    },
    group: {
      code: prog`
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words = {"fig", "pear", "egg", "milk"};
    std::map<size_t, std::vector<std::string>> groups;
    for (const auto& w : words) groups[w.size()].push_back(w);
    std::cout << groups[3].size() << "\n";
}
`,
      out: '2\n',
    },
    twice: {
      code: prog`
#include <iostream>
#include <set>

int main() {
    std::set<int> s;
    std::cout << s.insert(5).second << " ";
    std::cout << s.insert(5).second << " ";
    std::cout << s.size() << "\n";
}
`,
      out: '1 0 1\n',
    },
    multi: {
      code: prog`
#include <iostream>
#include <set>

int main() {
    std::multiset<int> s = {7, 9, 7, 7};
    s.erase(7);
    for (int x : s) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '9 \n',
    },
    'pair-sum': {
      code: prog`
#include <iostream>
#include <unordered_set>
#include <vector>

int main() {
    std::vector<int> v = {4, 3, 9, 7, 6};
    std::unordered_set<int> seen;
    for (int x : v) {
        if (seen.contains(10 - x)) {
            std::cout << 10 - x << " + " << x << "\n";
            return 0;
        }
        seen.insert(x);
    }
    std::cout << "none\n";
}
`,
      out: '3 + 7\n',
    },
    descending: {
      code: prog`
#include <functional>
#include <iostream>
#include <set>

int main() {
    std::set<int, std::greater<int>> s = {5, 1, 9, 5};
    for (int x : s) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '9 5 1 \n',
    },
    hash: {
      code: prog`
#include <iostream>
#include <unordered_set>

struct Point {
    int x, y;
    bool operator==(const Point& other) const = default;
};

struct PointHash {
    size_t operator()(const Point& p) const { return p.x * 31 + p.y; }
};

int main() {
    std::unordered_set<Point, PointHash> seen;
    seen.insert({2, 3});
    std::cout << seen.count({2, 3}) << "\n";
}
`,
      out: '1\n',
    },
  },
  breaks: {
    'at-missing': {
      code: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> ages = {{"Asha", 19}, {"Ravi", 20}};
    std::string name = "Meera";
    int age = ages.at(name);
    std::cout << name << " is " << age << "\n";
}
`,
      line: 8,
      kind: 'runtime',
      shows: "terminate called after throwing an instance of 'std::out_of_range'\n  what():  map::at",
      match: 'map::at',
      why: 'at promises a value. There is none for Meera, so it throws an exception, and nobody catches it. Ask with find or contains when a key may be missing.',
      fix: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> ages = {{"Asha", 19}, {"Ravi", 20}};
    std::string name = "Meera";
    if (auto it = ages.find(name); it != ages.end())
        std::cout << name << " is " << it->second << "\n";
    else
        std::cout << "no age for " << name << "\n";
}
`,
      out: 'no age for Meera\n',
    },
    'look-creates': {
      code: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock;
    stock["tea"] = 3;
    if (stock["rice"] > 0) std::cout << "rice in stock\n";
    std::cout << stock.size() << "\n";
}
`,
      line: 8,
      kind: 'wrong',
      shows: '2\n',
      why: 'The question itself put rice into the map, with 0. Square brackets are for writing and counting, not for asking.',
      fix: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock;
    stock["tea"] = 3;
    if (stock.contains("rice")) std::cout << "rice in stock\n";
    std::cout << stock.size() << "\n";
}
`,
      out: '1\n',
    },
    'change-key': {
      code: prog`
#include <iostream>
#include <set>

int main() {
    std::set<int> s = {10, 20, 30};
    auto it = s.begin();
    *it = 50;
    for (int x : s) std::cout << x << " ";
    std::cout << "\n";
}
`,
      line: 7,
      kind: 'compile',
      shows: 'main.cpp:7:9: error: assignment of read-only location ‘it.std::_Rb_tree_const_iterator<int>::operator*()’',
      match: 'assignment of read-only location',
      why: 'The item sits at its place in the tree because it is 10. Changing it there would break the order. Take it out and put the new one in.',
      fix: prog`
#include <iostream>
#include <set>

int main() {
    std::set<int> s = {10, 20, 30};
    auto it = s.begin();
    s.erase(it);
    s.insert(50);
    for (int x : s) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '20 30 50 \n',
    },
    'no-bound': {
      code: prog`
#include <iostream>
#include <unordered_set>

int main() {
    std::unordered_set<int> s = {41, 8, 30, 55};
    auto it = s.lower_bound(25);
    std::cout << *it << "\n";
}
`,
      line: [2, 5, 6],
      kind: 'compile',
      shows: 'main.cpp:6:17: error: ‘class std::unordered_set<int>’ has no member named ‘lower_bound’',
      match: 'has no member named ‘lower_bound’',
      why: '"The next one" needs an order, and buckets have none. This is a job for the sorted set.',
      fix: prog`
#include <iostream>
#include <set>

int main() {
    std::set<int> s = {41, 8, 30, 55};
    auto it = s.lower_bound(25);
    std::cout << *it << "\n";
}
`,
      out: '30\n',
    },
    'no-less': {
      code: prog`
#include <iostream>
#include <set>

struct Point {
    int x, y;
};

int main() {
    std::set<Point> s;
    s.insert({1, 5});
    s.insert({1, 3});
    std::cout << s.size() << "\n";
}
`,
      line: [5, 4],
      missing: true,
      kind: 'compile',
      shows: 'error: no match for ‘operator<’ (operand types are ‘const Point’ and ‘const Point’)',
      match: 'no match for ‘operator<’',
      why: 'The set has to know which point comes first, and Point does not say. The long message starts deep in the library; look for the words "no match for operator<".',
      fix: prog`
#include <iostream>
#include <set>

struct Point {
    int x, y;
    bool operator<(const Point& other) const {
        if (x != other.x) return x < other.x;
        return y < other.y;
    }
};

int main() {
    std::set<Point> s;
    s.insert({1, 5});
    s.insert({1, 3});
    std::cout << s.size() << "\n";
}
`,
      out: '2\n',
    },
  },
  arrange: {
    walk: {
      before: '#include <iostream>\n#include <map>\n#include <string>\n\nint main() {\n    std::map<std::string, int> price = {{"tea", 10}, {"egg", 7}};',
      lines: [
        '    int total = 0;',
        '    for (const auto& [item, cost] : price) {',
        '        std::cout << {{item|cost}} << ": " << cost << "\\n";',
        '        total += {{cost|item}};',
        '    }',
        '    std::cout << total << "\\n";',
      ],
      after: '}',
      out: 'egg: 7\ntea: 10\n17\n',
      free: [[2, 3]],
    },
    letters: {
      before: '#include <iostream>\n#include <map>\n#include <string>\n\nint main() {\n    std::string word = "banana";',
      lines: [
        '    std::map<{{char, int|int, char}}> freq;',
        '    for (char c : word)',
        '        {{freq[c]++|freq[c] = 1}};',
        '    for (const auto& [c, n] : {{freq|word}})',
        '        std::cout << c << n << "\\n";',
      ],
      after: '}',
      out: 'a3\nb1\nn2\n',
    },
  },
  makes: {
    phone: {
      starter: '#include <iostream>\n#include <map>\n#include <string>\n\nint main() {\n    int n;\n    std::cin >> n;\n\n    // read n pairs into a map\n\n    for (std::string name; std::cin >> name; ) {\n        // your answer for this name\n    }\n}\n',
      idiom: 'With C++17 the place can be made inside the test: `if (auto it = book.find(name); it != book.end())`.',
    },
    votes: {
      starter: '#include <iostream>\n#include <map>\n#include <string>\n\nint main() {\n    std::map<std::string, int> votes;\n    for (std::string name; std::cin >> name; ) {\n        // your code here\n    }\n    // print the winner\n}\n',
      idiom: 'Walk with `for (const auto& [name, n] : votes)`: no copies, and no `first` and `second` to mix up.',
    },
    'next-bus': {
      starter: '#include <iostream>\n#include <set>\n\nint main() {\n    int now;\n    std::cin >> now;\n    std::set<int> buses;\n    for (int t; std::cin >> t; ) buses.insert(t);\n\n    // your code here\n}\n',
      idiom: 'Always the member `buses.lower_bound(now)`, never `std::lower_bound` on a set.',
    },
    'first-repeat': {
      starter: '#include <iostream>\n#include <unordered_set>\n\nint main() {\n    // your code here\n}\n',
      idiom: '`insert(x).second` looks and stores in one step. Asking `contains` first would search twice.',
    },
    'by-length': {
      starter: '#include <iostream>\n#include <set>\n#include <string>\n\nstruct Shorter {\n    bool operator()(const std::string& a, const std::string& b) const {\n        return a < b;   // change the order here\n    }\n};\n\nint main() {\n    std::set<std::string, Shorter> words;\n    for (std::string w; std::cin >> w; ) words.insert(w);\n    for (const auto& w : words) std::cout << w << "\\n";\n}\n',
      idiom: 'Two rules in one line: `std::pair(a.size(), a) < std::pair(b.size(), b)` compares the parts from left to right.',
    },
  },
}
export default pack
