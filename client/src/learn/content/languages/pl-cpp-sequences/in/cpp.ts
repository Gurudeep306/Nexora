import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The sequence containers. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-seq-grow': prog`
std::vector<int> v;             // @start
for (int i = 1; i <= n; i++)
    v.push_back(i * 10);        // @push
std::cout << v.size() << " "    // @after
          << v.capacity();
`,
    'pl-cpp-seq-shift': prog`
std::vector<int> v = // @start
  {{=a}}; // @start
v.insert(v.begin() + k, 99);    // @insert
// one more item in v   @after
`,
    'pl-cpp-seq-deque': prog`
std::deque d = {10, 20, 30};    // @start
d.push_back(40);                // @back
d.push_back(50);                // @back
d.push_front(5);                // @front
d.push_front(1);                // @front
std::cout << d[i];              // @read
`,
    'pl-cpp-seq-list': prog`
std::list<int> l = // @start
  {{=a}}; // @start
auto it =             // @walk
  std::prev(l.end()); // @walk
l.insert(it, x);      // @insert
// one more box   @after
`,
    'pl-cpp-seq-cost': prog`
// c has n items   @start
c.push_back(x);                 // @back
c.insert(c.begin(), x);         // @front
*std::next(c.begin(), n / 2);   // @read
c.insert(                       // @insert
    std::next(c.begin(), n / 2),
    x);
// count what was touched   @after
`,
  },
  syntax: {
    vector: [
      ['std::vector<int>', 'a vector that holds ints'],
      ' v;\n',
      ['v.push_back(7);', 'add at the back'],
      '\n',
      ['v.back()', 'the last item'],
      ';\n',
      ['v.pop_back();', 'remove the last item; returns nothing'],
      '\n',
      ['v.size()', 'how many items there are'],
      ';\n',
      ['v.reserve(100);', 'make room for 100; the size stays'],
    ],
    insert: [
      'v.insert(',
      ['v.begin() + 1', 'the place: before the item that is there'],
      ', ',
      ['99', 'the new item'],
      ');\nv.erase(',
      ['v.begin()', 'the one item to remove'],
      ');\nv.erase(',
      ['v.begin(), v.begin() + 2', 'a range: remove the first two'],
      ');',
    ],
    deque: [
      ['d.push_front(5);', 'add at the front, without a shift'],
      '\n',
      ['d.push_back(9);', 'add at the back'],
      '\n',
      ['d.pop_front();', 'remove the first item'],
      '\n',
      ['d.pop_back();', 'remove the last item'],
      '\n',
      ['d[2]', 'read by position, as with a vector'],
      ';',
    ],
    list: [
      'auto it = ',
      ['std::next(l.begin(), 2)', 'walk two steps from the start'],
      ';\n',
      ['l.insert(it, 30);', 'a new box before it'],
      '\n',
      ['l.erase(it);', 'take this box out; the others stay'],
      '\n',
      ['l.sort();', 'its own sort: it changes the arrows'],
    ],
    array: [
      ['std::array', 'a fixed row of items, with no heap'],
      '<',
      ['int', 'what it holds'],
      ', ',
      ['7', 'how many: part of the type'],
      '> days',
      ['{}', 'start with every item at 0'],
      ';\n',
      ['days.size()', 'always 7'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    moves: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    size_t room = v.capacity();
    int changes = 0;
    for (int i = 0; i < 1000; i++) {
        v.push_back(i);
        if (v.capacity() != room) {
            room = v.capacity();
            changes++;
        }
    }
    std::cout << changes << "\n";
}
`,
      out: '11\n',
    },
    'insert-erase': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30};
    v.insert(v.begin() + 1, 99);
    v.erase(v.begin());
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '99 20 30 \n',
    },
    'swap-pop': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30, 40};
    v[1] = v.back();
    v.pop_back();
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '10 40 30 \n',
    },
    'both-ends': {
      code: prog`
#include <deque>
#include <iostream>

int main() {
    std::deque<int> d;
    d.push_back(2);
    d.push_back(3);
    d.push_front(1);
    d.push_front(0);
    d.pop_front();
    for (int x : d) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '1 2 3 \n',
    },
    splice: {
      code: prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> a = {1, 2};
    std::list<int> b = {8, 9};
    a.splice(std::next(a.begin()), b);
    for (int x : a) std::cout << x << " ";
    std::cout << "\nb has " << b.size() << "\n";
}
`,
      out: '1 8 9 2 \nb has 0\n',
    },
    'array-copy': {
      code: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 3> a = {1, 2, 3};
    std::array<int, 3> b = a;
    b[0] = 9;
    std::cout << a[0] << "\n";
}
`,
      out: '1\n',
    },
  },
  breaks: {
    'reserve-size': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(3);
    for (int i = 0; i < 3; i++) v[i] = i * i;
    std::cout << "items: " << v.size() << "\n";
}
`,
      line: [6, 7],
      kind: 'wrong',
      shows: 'items: 0\n',
      why: 'There is room, but no item was ever made, so size is still 0. Writing to v[0] was a bug that nothing reported.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(3);
    for (int i = 0; i < 3; i++) v.push_back(i * i);
    std::cout << "items: " << v.size() << "\n";
}
`,
      out: 'items: 3\n',
    },
    'insert-index': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30};
    v.insert(1, 99);
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:13: error: no matching function for call to ‘std::vector<int>::insert(int, int)’',
      match: 'no matching function for call to ‘std::vector<int>::insert(int, int)’',
      why: 'insert wants a place, not a number. Count from the first place: `v.begin() + 1`.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30};
    v.insert(v.begin() + 1, 99);
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}
`,
      out: '10 99 20 30 \n',
    },
    'vector-front': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20};
    v.push_front(5);
    std::cout << v[0] << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:7: error: ‘class std::vector<int>’ has no member named ‘push_front’; did you mean ‘push_back’?',
      match: 'has no member named ‘push_front’',
      why: 'It is left out on purpose, because it would shift every item. `insert` works, slowly. A deque has push_front.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20};
    v.insert(v.begin(), 5);
    std::cout << v[0] << "\n";
}
`,
      out: '5\n',
    },
    'list-index': {
      code: prog`
#include <iostream>
#include <list>

int main() {
    std::list<int> l = {10, 20, 30};
    std::cout << l[1] << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:19: error: no match for ‘operator[]’ (operand types are ‘std::__cxx11::list<int>’ and ‘int’)',
      match: 'no match for ‘operator[]’',
      why: 'A list cannot jump, so it does not pretend to. Walk there with an iterator.',
      fix: prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> l = {10, 20, 30};
    std::cout << *std::next(l.begin()) << "\n";
}
`,
      out: '20\n',
    },
    at: {
      code: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 3> a = {1, 2, 3};
    int sum = 0;
    for (size_t i = 0; i <= a.size(); i++) sum += a.at(i);
    std::cout << sum << "\n";
}
`,
      line: 7,
      kind: 'runtime',
      shows: "terminate called after throwing an instance of 'std::out_of_range'\n  what():  array::at: __n (which is 3) >= _Nm (which is 3)",
      match: 'array::at: __n (which is 3) >= _Nm (which is 3)',
      why: 'You asked for position 3, and the size is 3. The last position is 2, so `<=` should be `<`.',
      fix: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 3> a = {1, 2, 3};
    int sum = 0;
    for (int x : a) sum += x;
    std::cout << sum << "\n";
}
`,
      out: '6\n',
    },
  },
  arrange: {
    rotate: {
      before: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v = {1, 2, 3, 4};',
      lines: ['    int last = v.{{back()|front()}};', '    v.insert(v.{{begin()|end()}}, last);', '    v.{{pop_back()|clear()}};', '    for (int x : v) std::cout << x << " ";'],
      after: '    std::cout << "\\n";\n}',
      out: '4 1 2 3 \n',
      free: [[1, 2]],
    },
    'count-days': {
      before: '#include <array>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> visits = {2, 0, 6, 2, 2, 5};',
      lines: ['    std::array<int, {{7|2}}> count{};', '    for (int day : visits) {', '        count[{{day|0}}]++;', '    }', '    std::cout << count[2] << "\\n";'],
      after: '}',
      out: '3\n',
    },
  },
  makes: {
    undo: { starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) {\n        // your code here\n    }\n    for (int x : v) std::cout << x << " ";\n    std::cout << "\\n";\n}\n', idiom: 'A vector used only at its back is a stack. The library has `std::stack` for it.' },
    'sorted-insert': { starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    int x;\n    std::cin >> x;\n    std::vector<int> v;\n    for (int n; std::cin >> n; ) v.push_back(n);\n\n    // your code here\n\n    for (int n : v) std::cout << n << " ";\n    std::cout << "\\n";\n}\n', idiom: '`v.insert(std::upper_bound(v.begin(), v.end(), x), x);` finds the place by halving.' },
    'last-k': { starter: '#include <deque>\n#include <iostream>\n\nint main() {\n    size_t k;\n    std::cin >> k;\n    std::deque<int> d;\n\n    // your code here\n\n    for (int x : d) std::cout << x << " ";\n    std::cout << "\\n";\n}\n', idiom: 'Compare `d.size()` with a `size_t`, so that no signed number meets an unsigned one.' },
    pads: { starter: '#include <iostream>\n#include <iterator>\n#include <list>\n\nint main() {\n    std::list<int> xs;\n    for (int n; std::cin >> n; ) xs.push_back(n);\n\n    // your code here\n\n    for (int x : xs) std::cout << x << " ";\n    std::cout << "\\n";\n}\n', idiom: 'insert returns the place of the new item, so `it = xs.insert(std::next(it), 0);` is common too.' },
    dice: { starter: '#include <array>\n#include <iostream>\n\nint main() {\n    // your code here\n}\n', idiom: '`count{}` with braces sets every counter to 0. Without them the counters would start with rubbish.' },
  },
}
export default pack
