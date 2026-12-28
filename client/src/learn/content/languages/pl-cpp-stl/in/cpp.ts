import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The STL in one picture. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-stl-find': prog`
std::vector<int> v = // @start
  {{=a}}; // @start
auto it = std::find(            // @look
    v.begin(), v.end(), x);     // @look
if (it != v.end())
    std::cout << "found at "    // @hit
              << it - v.begin();
else
    std::cout << "not there";   // @miss
`,
    'pl-cpp-stl-walk': prog`
int sum = 0;              // @start
for (auto it = c.begin();
     it != c.end();       // @test,exit
     ++it) {
    sum += *it;           // @body
}
std::cout << sum;         // @after
`,
    'pl-cpp-stl-count': prog`
auto passed = [=](int m) {  // @start
    return m >= pass;       // @ask
};
int n = std::count_if(
    marks.begin(),
    marks.end(), passed);
std::cout << n;             // @after
`,
    'pl-cpp-stl-stale': prog`
std::vector v = {10, 20, 30};   // @start
auto it = v.begin();            // @it
v.push_back(x);                 // @push
it = v.begin();                 // @again
std::cout << *it;               // @use
`,
  },
  syntax: {
    find: [
      ['auto', 'let the compiler write the long iterator type'],
      ' ',
      ['it', 'the answer: a place, not a number'],
      ' = ',
      ['std::find', 'the algorithm: it does the looking'],
      '(',
      ['v.begin()', 'the place to start: the first item'],
      ', ',
      ['v.end()', 'the place to stop: just after the last item'],
      ', ',
      ['9', 'what to look for'],
      ');',
    ],
    loop: [
      'for (',
      ['auto it = c.begin();', 'start at the first item'],
      '\n     ',
      ['it != c.end();', 'as long as there is an item here'],
      '\n     ',
      ['++it', 'go to the next item'],
      ') {\n    sum += ',
      ['*it', 'the item at this place'],
      ';\n}\n\n',
      ['c.rbegin(), c.rend()', 'the same from the back: ++ steps to the front'],
    ],
    'count-if': [
      'std::count_if(',
      ['v.begin(), v.end()', 'the range: which items to ask about'],
      ',\n    ',
      ['[limit]', 'what the function may use from outside'],
      ['(int x)', 'one item, handed in by the algorithm'],
      ' { ',
      ['return x > limit;', 'the answer for this item: yes or no'],
      ' });',
    ],
    erase: [
      'for (auto it = v.begin(); it != v.end(); ',
      [')', 'no ++it up here: the body decides'],
      ' {\n    if (*it == 0)\n        ',
      ['it =', 'take the fresh place, the old one is stale'],
      ' ',
      ['v.erase(it);', 'remove it; returns the place of the next item'],
      '\n    else\n        ',
      ['++it;', 'nothing removed: step as usual'],
      '\n}',
    ],
  },
  bridge: {},
  labs: {
    'swap-container': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <list>
#include <set>
#include <vector>

int main() {
    std::vector<int> v = {7, 3, 9};
    std::list<int> l = {7, 3, 9};
    std::set<int> s = {7, 3, 9};

    if (std::find(v.begin(), v.end(), 9) != v.end())
        std::cout << "vector\n";
    if (std::find(l.begin(), l.end(), 9) != l.end())
        std::cout << "list\n";
    if (std::find(s.begin(), s.end(), 9) != s.end())
        std::cout << "set\n";
}
`,
      out: 'vector\nlist\nset\n',
    },
    'half-open': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {9, 5, 3, 1, 2};
    std::sort(v.begin() + 1, v.begin() + 4);
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '9 1 3 5 2 \n',
    },
    capture: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {20, 90, 35, 70};
    int limit = 50;
    auto above = [limit](int x) { return x > limit; };
    limit = 0;
    std::cout << std::count_if(v.begin(), v.end(), above) << "\n";
}
`,
      out: '2\n',
    },
    ranges: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks = {72, 35, 90, 58};
    auto passed = [](int m) { return m >= 40; };
    std::cout << std::ranges::count_if(marks, passed) << "\n";
}
`,
      out: '3\n',
    },
    'list-stays': {
      code: prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> l = {10, 20, 30};
    auto it = std::next(l.begin());
    for (int i = 0; i < 1000; i++) {
        l.push_front(i);
        l.push_back(i);
    }
    std::cout << *it << "\n";
}
`,
      out: '20\n',
    },
  },
  breaks: {
    'member-find': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {7, 3, 9, 4};
    if (v.find(9) != v.end()) std::cout << "found\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:11: error: ‘class std::vector<int>’ has no member named ‘find’',
      match: 'has no member named ‘find’',
      why: 'A vector only holds. Looking is the job of an algorithm, which lives outside, in `<algorithm>`.',
      fix: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {7, 3, 9, 4};
    if (std::find(v.begin(), v.end(), 9) != v.end())
        std::cout << "found\n";
}
`,
      out: 'found\n',
    },
    'sort-list': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <list>

int main() {
    std::list<int> l = {3, 1, 2};
    std::sort(l.begin(), l.end());
    for (int x : l) std::cout << x << " ";
    std::cout << "\n";
}
`,
      line: 7,
      kind: 'compile',
      shows: 'error: no match for ‘operator-’ (operand types are ‘std::_List_iterator<int>’ and ‘std::_List_iterator<int>’)',
      match: 'no match for ‘operator-’',
      why: 'sort jumps to the middle, so it needs `it2 - it1`. A list iterator can only take single steps. The list brings a sort of its own.',
      fix: prog`
#include <iostream>
#include <list>

int main() {
    std::list<int> l = {3, 1, 2};
    l.sort();
    for (int x : l) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '1 2 3 \n',
    },
    'no-capture': {
      code: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {20, 90, 35, 70};
    int limit = 50;
    auto above = [](int x) { return x > limit; };
    std::cout << std::count_if(v.begin(), v.end(), above) << "\n";
}
`,
      line: 8,
      kind: 'compile',
      shows: 'main.cpp:8:41: error: ‘limit’ is not captured',
      match: '‘limit’ is not captured',
      why: 'A lambda sees only what its brackets take in. `[limit]` gives it a copy.',
      fix: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {20, 90, 35, 70};
    int limit = 50;
    auto above = [limit](int x) { return x > limit; };
    std::cout << std::count_if(v.begin(), v.end(), above) << "\n";
}
`,
      out: '2\n',
    },
    moved: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    int& first = v[0];
    v.push_back(4);
    first = 99;
    std::cout << v[0] << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: '1\n',
      why: 'push_back moved the items. first still means the old block, so the 99 went into memory that was given back. Here it printed 1; it may do anything.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    v.push_back(4);
    int& first = v[0];           // after the change
    first = 99;
    std::cout << v[0] << "\n";
}
`,
      out: '99\n',
    },
  },
  arrange: {
    'by-hand': {
      before: '#include <iostream>\n#include <list>\n#include <string>\n\nint main() {',
      lines: [
        '    std::list<std::string> names = {"Asha", "Ravi", "Zoya"};',
        '    auto it = names.{{begin|end}}();',
        '    while (it != names.{{end|begin}}()) {',
        '        std::cout << {{*it|it}} << "\\n";',
        '        ++it;',
        '    }',
      ],
      after: '}',
      out: 'Asha\nRavi\nZoya\n',
    },
    'three-lines': {
      before: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {',
      lines: [
        '    std::vector<int> v = {8, 3, 6, 2, 9};',
        '    std::sort(v.begin(), v.{{end()|begin()}});',
        '    std::cout << {{v[0]|v[1]}} << "\\n";',
        '    std::cout << std::count_if(v.begin(), v.end(), [](int x) {',
        '        return x % 2 {{==|!=}} 0;',
        '    }) << "\\n";',
      ],
      after: '}',
      out: '2\n3\n',
    },
    'erase-odd': {
      before: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v = {1, 3, 4, 7, 8};',
      lines: [
        '    for (auto it = v.begin(); it != v.end(); ) {',
        '        if (*it % 2 != 0)',
        '            {{it = v.erase(it)|++it}};',
        '        else',
        '            {{++it|it = v.erase(it)}};',
        '    }',
      ],
      after: '    for (int x : v) std::cout << x << " ";\n    std::cout << "\\n";\n}',
      out: '4 8 \n',
    },
  },
  makes: {
    where: { starter: '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int x;\n    std::cin >> x;\n    std::vector<int> v;\n    for (int n; std::cin >> n; ) v.push_back(n);\n\n    // your code here\n}\n', idiom: '`auto it` keeps the type short, and the test against `end()` comes before any use of `*it`.' },
    backwards: { starter: '#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::vector<std::string> words;\n    for (std::string w; std::cin >> w; ) words.push_back(w);\n\n    // your code here\n}\n', idiom: 'In C++20 many would write `for (auto& w : words | std::views::reverse)`.' },
    'long-words': { starter: '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::vector<std::string> words;\n    for (std::string w; std::cin >> w; ) words.push_back(w);\n\n    // your code here\n}\n', idiom: 'The lambda takes `const std::string&`, so no word is copied just to look at its length.' },
    'no-doubles': { starter: '#include <iostream>\n#include <iterator>\n#include <list>\n\nint main() {\n    std::list<int> xs;\n    for (int n; std::cin >> n; ) xs.push_back(n);\n\n    // your code here\n\n    for (int x : xs) std::cout << x << " ";\n    std::cout << "\\n";\n}\n', idiom: 'The library has this ready: `xs.unique();` does the same in one call.' },
  },
}
export default pack
