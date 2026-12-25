import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* unordered_map, map and set in C++. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main, with the headers it uses. */
export const main = (body: string, ...use: string[]) =>
  `${['iostream', ...use].sort().map((h) => `#include <${h}>\n`).join('')}\nint main() {\n${body}}\n`
/** The same program up to where the lines to arrange go. */
const open = (body = '', ...use: string[]) => main(body, ...use).slice(0, -'\n}\n'.length)

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-map-put': prog`
std::unordered_map<std::string,
                   int> m;    // @start
for (const auto& key : keys) {
    // hash(key) → bucket        @hash
    m[key] = value;           // @put
}
std::cout << m.size() << "\n"; // @after
`,
    'pl-set-add': prog`
std::unordered_set<int> seen; // @start
for (int x : xs) {
    seen.insert(x);           // @add
}
std::cout << seen.size();     // @after
`,
    'pl-map-count': prog`
std::unordered_map<char, int>
    count;                    // @start
for (char c : word) {
    count[c]++;               // @count
}
// count is ready                @after
`,
    'pl-map-tree': prog`
std::map<std::string, int> m; // @start
m[name] = mark;               // @put
for (const auto& [k, v] : m) {
    std::cout << k << "\n";   // @walk
}
// a to z, without a sort        @after
`,
    'pl-map-get': prog`
// hash(key) → bucket   @start,hash
// then == inside it    @equal,found
if (m.contains(key)) {
    std::cout << "yes\n";
} else {
    std::cout << "no\n"; // @missing
}
`,
  },
  syntax: {
    maps: [
      ['std::unordered_map', 'a hash map: fast, in no order'],
      '<',
      ['std::string', 'the type of the keys'],
      ', ',
      ['int', 'the type of the values'],
      '> marks;\n',
      ['marks["asha"] = 91', 'put, or replace what was there'],
      ';\nstd::cout << ',
      ['marks.at("asha")', 'get; a missing key is an error'],
      ' << "\\n";\nif (',
      ['marks.contains("asha")', 'is this key there?'],
      ') {\n    ',
      ['marks.erase("asha")', 'take the key out'],
      ';\n}',
    ],
    sets: [
      ['std::unordered_set<int>', 'a set of whole numbers'],
      ' seen = ',
      ['{3, 1, 3}', 'it holds 3 and 1'],
      ';\n',
      ['seen.insert(2)', 'put it in, if it is new'],
      ';\nif (',
      ['seen.contains(2)', 'one step, however big the set'],
      ') {\n    std::cout << ',
      ['seen.size()', 'how many different ones'],
      ' << "\\n";\n}',
    ],
    count: [
      'std::unordered_map<char, int> count;\nfor (char c : word) {\n    ',
      ['count[c]++', 'one more; a new key starts at 0'],
      ';\n}\nfor (const auto& ',
      ['[c, n]', 'the key and its value'],
      ' : ',
      ['count', 'all pairs, in no order'],
      ') {\n    std::cout << c << " " << n << "\\n";\n}',
    ],
    ordered: [
      ['std::map', 'a map that keeps its keys sorted'],
      '<std::string, int> marks;\nmarks["ravi"] = 2;\nmarks["asha"] = 5;\nfor (const auto& [name, mark] : ',
      ['marks', 'by key: asha comes first'],
      ') {\n    std::cout << name << " " << mark << "\\n";\n}\nstd::cout << ',
      ['marks.begin()->first', 'the smallest key'],
      ' << "\\n";',
    ],
    keys: [
      'std::map<',
      ['std::pair<int, int>', 'the key: two numbers together'],
      ', char> board;\nboard[',
      ['{0, 1}', 'the pair 0, 1'],
      "] = 'X';\nif (!board.contains(",
      ['{1, 0}', 'another pair, so another key'],
      ')) {\n    std::cout << "empty\\n";\n}',
    ],
  },
  bridge: {
    maps: {
      code: 'std::unordered_map<std::string, int> marks;\nmarks["asha"] = 91;\nstd::cout << marks["asha"] << "\\n";',
      rows: {
        empty: { code: 'std::unordered_map<K, V> m;', look: 'unordered_map' },
        put: { code: 'm[k] = v', look: 'm[k] = v' },
        get: { code: 'm[k]', look: 'm[k]', means: 'creates' },
        missing: { code: 'm["john"]', look: 'm[k]', means: 'creates', note: 'Gives 0 **and adds john**. `m.at("john")` throws instead.' },
        has: { code: 'm.contains(k)', look: 'contains' },
        remove: { code: 'm.erase(k)', look: 'erase' },
      },
    },
    sets: {
      code: 'std::unordered_set<int> s = {1, 2, 3};\ns.insert(4);\nstd::cout << s.contains(4) << "\\n";',
      rows: {
        make: { code: 'std::unordered_set<int> s = {1, 2, 3};', look: '= {1, 2, 3}' },
        add: { code: 's.insert(x)', look: 'insert' },
        has: { code: 's.contains(x)', look: 'contains' },
        size: { code: 's.size()', look: 'size()' },
        both: { none: true, instead: 'Walk over a and keep what is also in b.' },
      },
    },
    count: {
      code: 'for (char c : word) {\n    count[c]++;\n}',
      rows: {
        more: { code: 'count[c]++', look: '[c]++' },
        each: { code: 'for (const auto& [c, n] : count)', look: 'auto [c, n]' },
        order: { code: 'for (const auto& [c, n] : count)', look: 'auto [c, n]', means: 'none', note: 'No order you can count on. With `std::map`, sorted.' },
        group: { code: 'groups[k].push_back(x)', look: '[k].push_back' },
      },
    },
    ordered: {
      code: 'std::map<std::string, int> marks;\nfor (const auto& [name, mark] : marks) {\n    std::cout << name << "\\n";\n}',
      rows: {
        sorted: { code: 'std::map<K, V> m;', look: 'std::map' },
        walk: { code: 'for (const auto& [k, v] : m)', look: 'auto [c, n]', means: 'sorted' },
        smallest: { code: 'm.begin()->first', look: 'begin first' },
        plain: { code: 'std::unordered_map<K, V> m;', look: 'unordered_map', means: 'none', note: 'No order.' },
      },
    },
    keys: {
      code: 'std::set<std::pair<int, int>> seen;\nseen.insert({1, 2});\nstd::cout << seen.contains({1, 2}) << "\\n";',
      rows: {
        pair: { code: 'std::pair<int, int>', look: 'pair', note: 'In `std::set` and `std::map`. The unordered kind has no hash for it.' },
        list: { code: 'std::set<std::vector<int>>', look: 'set vector', means: 'content', note: 'Works, and keeps its own copy.' },
        equal: { code: 'a == b', look: '==', means: 'content', note: 'Vectors compare what is inside.' },
      },
    },
  },
  labs: {
    marks: {
      code: main(prog`
    std::unordered_map<std::string, int> marks;
    marks["asha"] = 91;
    marks["ravi"] = 78;
    marks["ravi"] = 80;
    std::cout << "keys " << marks.size() << "\n";
    std::cout << "ravi " << marks["ravi"] << "\n";
    marks.erase("asha");
    std::cout << "asha " << (marks.contains("asha") ? "yes" : "no") << "\n";
`, 'string', 'unordered_map'),
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: main(prog`
    std::vector<int> xs = {3, 1, 3, 2, 1};
    std::unordered_set<int> seen;
    for (int x : xs) {
        seen.insert(x);
    }
    std::cout << "different " << seen.size() << "\n";
    std::cout << "2 " << (seen.contains(2) ? "yes" : "no") << "\n";
    std::cout << "9 " << (seen.contains(9) ? "yes" : "no") << "\n";
`, 'unordered_set', 'vector'),
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: main(prog`
    std::unordered_set<int> a = {1, 2, 3};
    std::unordered_set<int> b = {2, 3, 4};
    int both = 0;
    for (int x : a) {
        if (b.contains(x)) both++;
    }
    std::unordered_set<int> any = a;
    any.insert(b.begin(), b.end());
    std::cout << "both " << both << "\n";
    std::cout << "any " << any.size() << "\n";
`, 'unordered_set'),
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: main(prog`
    std::string word = "mississippi";
    std::unordered_map<char, int> count;
    for (char c : word) {
        count[c]++;
    }
    for (char c : {'m', 'i', 's', 'p'}) {
        std::cout << c << " " << count[c] << "\n";
    }
`, 'string', 'unordered_map'),
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: main(prog`
    std::vector<std::string> words = {"ant", "bee", "ape", "bat", "cow"};
    std::unordered_map<char, std::vector<std::string>> groups;
    for (const std::string& w : words) {
        groups[w[0]].push_back(w);      // a new key starts with an empty list
    }
    std::string gap;
    for (const std::string& w : groups['a']) {
        std::cout << gap << w;
        gap = " ";
    }
    std::cout << "\n";
`, 'string', 'unordered_map', 'vector'),
      out: 'ant ape\n',
    },
    names: {
      code: main(prog`
    std::map<std::string, int> marks = {{"ravi", 2}, {"asha", 5}, {"meena", 1}};
    for (const auto& [name, mark] : marks) {
        std::cout << name << " " << mark << "\n";
    }
`, 'map', 'string'),
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: main(prog`
    std::map<std::pair<int, int>, std::string> board;
    board[{0, 1}] = "X";
    for (std::pair<int, int> at : {std::pair(0, 1), std::pair(1, 0)}) {
        std::cout << at.first << " " << at.second << " ";
        std::cout << (board.contains(at) ? board[at] : "empty") << "\n";
    }
`, 'map', 'string', 'utility'),
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': { none: true, instead: '`std::unordered_map` is a hash table already.' },
  },
  breaks: {
    missing: {
      code: main(prog`
    std::unordered_map<std::string, int> marks = {{"asha", 91}};
    std::cout << "john " << marks["john"] << "\n";
    std::cout << "keys " << marks.size() << "\n";
`, 'string', 'unordered_map'),
      line: 7,
      kind: 'wrong',
      shows: 'john 0\nkeys 2\n',
      why: 'Only looking has **added** John, with the value 0. The brackets make a key that is missing.',
      fix: main(prog`
    std::unordered_map<std::string, int> marks = {{"asha", 91}};
    if (marks.contains("john")) {
        std::cout << "john " << marks["john"] << "\n";
    } else {
        std::cout << "john is not here\n";
    }
`, 'string', 'unordered_map'),
      out: 'john is not here\n',
    },
    'first-set': {
      code: main(prog`
    std::unordered_set<int> seen;
    seen.push_back(3);
    seen.push_back(3);
    std::cout << seen.size() << "\n";
`, 'unordered_set'),
      line: 7,
      kind: 'compile',
      shows: 'main.cpp:6:10: error: ‘class std::unordered_set<int>’ has no member named ‘push_back’\n    6 |     seen.push_back(3);\n      |          ^~~~~~~~~\n',
      match: 'has no member named ‘push_back’',
      why: 'A set has no back: its values stand in no order. So you don’t push, you `insert`.',
      fix: main(prog`
    std::unordered_set<int> seen;
    seen.insert(3);
    seen.insert(3);
    std::cout << seen.size() << "\n";
`, 'unordered_set'),
      out: '1\n',
    },
    'first-time': {
      code: main(prog`
    std::string word = "banana";
    std::unordered_map<char, int> count;
    for (char c : word) {
        count.insert({c, count[c] + 1});
    }
    std::cout << "a " << count['a'] << "\n";
`, 'string', 'unordered_map'),
      line: 9,
      kind: 'wrong',
      shows: 'a 0\n',
      why: '`insert` never replaces. `count[c]` has just made the key with 0, so the insert after it does nothing.',
      fix: main(prog`
    std::string word = "banana";
    std::unordered_map<char, int> count;
    for (char c : word) {
        count[c]++;
    }
    std::cout << "a " << count['a'] << "\n";
`, 'string', 'unordered_map'),
      out: 'a 3\n',
    },
    'ten-nine': {
      code: main(prog`
    std::map<std::string, std::string> floors = {{"9", "roof"}, {"10", "sky"}};
    for (const auto& [f, name] : floors) {
        std::cout << f << "\n";
    }
`, 'map', 'string'),
      line: 6,
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'The keys are texts, and texts are compared letter by letter. “1” comes before “9”.',
      fix: main(prog`
    std::map<int, std::string> floors = {{9, "roof"}, {10, "sky"}};
    for (const auto& [f, name] : floors) {
        std::cout << f << "\n";
    }
`, 'map', 'string'),
      out: '9\n10\n',
    },
    'same-place': {
      code: main(prog`
    int first[] = {1, 2};
    int second[] = {1, 2};
    std::set<int*> seen;
    seen.insert(first);
    seen.insert(second);
    std::cout << seen.size() << "\n";
`, 'set'),
      line: 7,
      kind: 'wrong',
      shows: '2\n',
      why: 'The set holds **addresses**, and the two arrays live in two places. A pair is compared by its numbers.',
      fix: main(prog`
    std::set<std::pair<int, int>> seen;
    seen.insert({1, 2});
    seen.insert({1, 2});
    std::cout << seen.size() << "\n";
`, 'set', 'utility'),
      out: '1\n',
    },
  },
  arrange: {
    stock: {
      before: open('', 'string', 'unordered_map'),
      lines: ['    std::unordered_map<std::string, int> stock;', '    stock["apple"] = 5;', '    stock["apple"] = {{stock["apple"] + 3|3}};', '    std::cout << stock["apple"] << "\\n";'],
      after: '}',
      out: '8\n',
    },
    'first-repeat': {
      before: open('    int xs[] = {3, 1, 2, 1, 3};\n    std::unordered_set<int> seen;\n', 'unordered_set'),
      lines: ['    for (int x : xs) {', '        if ({{seen.contains(x)|!seen.contains(x)}}) {', '            std::cout << x << "\\n";', '            break;', '        }', '        seen.insert(x);'],
      after: '    }\n}',
      out: '1\n',
    },
    most: {
      before: open("    std::unordered_map<char, int> count = {{'b', 1}, {'a', 3}, {'n', 2}};\n", 'unordered_map'),
      lines: ["    char best = 'b';", '    for (const auto& [c, n] : count) {', '        if (n {{>|<}} count[best]) {', '            best = c;'],
      after: '        }\n    }\n    std::cout << best << "\\n";\n}',
      out: 'a\n',
    },
    'in-order': {
      before: open('', 'map', 'string', 'unordered_map'),
      lines: ['    std::{{map|unordered_map}}<std::string, int> stock;', '    stock["pear"] = 3;', '    stock["fig"] = 5;', '    stock["apple"] = 7;', '    for (const auto& [name, n] : stock) {', '        std::cout << name << "\\n";'],
      after: '    }\n}',
      free: [[1, 2, 3]],
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: open('    int xs[] = {1, 2, 1};\n    int ys[] = {2, 1, 2};\n', 'set', 'utility'),
      lines: ['    std::set<std::pair<int, int>> seen;', '    for (int i = 0; i < 3; i++) {', '        std::pair<int, int> place({{xs[i], ys[i]|0, xs[i] + ys[i]}});', '        seen.insert(place);', '    }', '    std::cout << seen.size() << "\\n";'],
      after: '}',
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: '`book.find(name)` gives the place and the value with one search instead of two.', starter: main('    int n;\n    std::cin >> n;\n\n    // your code here: std::cin >> name >> number; reads one line\n', 'string', 'unordered_map') },
    'no-repeats': { idiom: '`if (seen.insert(x).second)` asks and puts in with one call.', starter: main('    std::unordered_set<int> seen;\n    int x;\n    while (std::cin >> x) {\n        // your code here\n    }\n', 'unordered_set') },
    anagram: { idiom: 'Sorting both words and comparing them with `==` is shorter, and slower for long words.', starter: main('    std::string a, b;\n    std::cin >> a >> b;\n\n    // your code here\n', 'string', 'unordered_map') },
    'word-count': { idiom: '`std::map` keeps its keys sorted. `std::unordered_map` is faster, without any order.', starter: main('    std::string w;\n    while (std::cin >> w) {\n        // your code here\n    }\n', 'map', 'string') },
    walk: { idiom: '`std::set` takes a pair at once. `std::unordered_set` needs a hash for it first.', starter: main('    std::string moves;\n    std::cin >> moves;\n\n    // your code here\n', 'set', 'string', 'utility') },
  },
  questions: {
    'ms-ord-cost': { prompt: 'A search tree holds about 1,000,000 keys, and it isn’t lopsided: left and right are about equally large everywhere. About how many comparisons does it take to find one?' },
    'ms-map-none': { code: 'm["john"]', prompt: 'john is not in `m`, a map from names to `int`. What does this do?', options: ['It gives 0, and the map stays as it was', 'It throws an exception', 'It puts john into the map, with 0'], answer: 2, miss: ['You do get 0. But afterwards the map has one key more.', 'That is what `m.at("john")` does.', ''], explain: 'Reading with [ ] makes the key. To only ask, use `m.contains("john")`.' },
    'ms-set-ask': { options: ['s.has(7)', 's[7]', 's.contains(7)'], answer: 2, miss: ['A C++ set has no has.', 'A set has no values to look up. That is for maps.', ''], explain: 'Since C++20. Before that, people wrote `s.count(7) > 0`.' },
    'ms-cnt-walk': { prompt: 'A `std::unordered_map` counts the words of “the cat and the dog”. Then a loop walks over it. In which order do the words come?', explain: 'The keys lie in their buckets, and the hash decides which. A `std::map` keeps them sorted.' },
    'ms-cnt-more': { options: ['count[w]++', 'count.at(w)++', 'count.insert(w)'], answer: 0, miss: ['', 'The first time there is no such key, and at throws.', 'A map needs a key and a value.'], explain: '`count[w]` makes the key with 0 if it is not there. Here that is just right.' },
    'ms-ord-way': { options: ['A std::unordered_map', 'A std::map', 'm.sort()'], answer: 1, miss: ['Its name says it: no order.', '', 'A map has no sort. One of the two kinds does not need it.'], explain: '`std::map` is a search tree, and its keys are always sorted.' },
    'ms-key-twice': { code: 'std::set<std::pair<int, int>> s;\ns.insert({1, 2});\ns.insert({1, 2});\nstd::cout << s.size();', explain: 'Pairs are compared by what is in them. The two are equal, so one stays.' },
  },
}
export default pack
