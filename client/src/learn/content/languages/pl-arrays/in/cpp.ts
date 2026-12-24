import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* std::array and std::vector. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-arr-index': prog`
// a: the numbers in the picture   @start
std::cout << a[i] << "\n";              // @where,read
// the next line                           @after
`,
    'pl-arr-bounds': prog`
std::array a = {3, 1, 4, 1, 5};         // @start
std::cout << a[i] << "\n";              // @where,read
`,
    'pl-arr-insert': prog`
// xs: the list in the picture   @start
xs.insert(xs.begin() + at, 15);         // @shift,put
std::cout << xs.size() << "\n";         // @after
`,
    'pl-arr-grow': prog`
std::vector<int> xs;                    // @start
xs.reserve(4);
for (int x = 1; x <= n; x++) {
    // full? a bigger block                @full,bigger,copy,free
    xs.push_back(x);                    // @push
}
std::cout << xs.size() << "\n";         // @after
`,
  },
  syntax: {
    fixed: [
      ['std::array', 'a row whose length never changes'],
      '<',
      ['int', 'what every item is'],
      ', ',
      ['5', 'how many'],
      '> a = ',
      ['{3, 1, 4, 1, 5}', 'the values, in order'],
      ';\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      ';\nstd::cout << ',
      ['a.size()', 'how many items: 5'],
      ' << ',
      ['a.back()', 'the last item'],
      ';',
    ],
    safe: [
      'if (',
      ['i >= 0', 'not below 0'],
      ' && ',
      ['i < n', 'and not past the last one'],
      ') {\n    std::cout << ',
      ['a[i]', 'safe: the position exists'],
      ';\n}\nstd::cout << ',
      ['a.at(i)', 'or let at() check, and throw when it is wrong'],
      ';',
    ],
    ops: [
      ['std::vector<int> xs;', 'an empty list of whole numbers'],
      '\n',
      ['xs.push_back(20);', 'add at the end'],
      '\nxs.insert(',
      ['xs.begin() + 1', 'a place in the list: one after the start'],
      ', ',
      ['15', 'the new item'],
      ');\n',
      ['xs.erase(xs.begin());', 'take out the first; the rest move left'],
      '\n',
      ['xs.pop_back();', 'take out the last one'],
    ],
    reserve: [
      'std::vector<int> xs;\n',
      ['xs.reserve(1000);', 'room for 1000; the list is still empty'],
      '\n',
      ['xs.push_back(7);', 'goes into place 0 and moves nothing'],
      '\n',
      ['xs.capacity()', 'how many fit: at least 1000'],
    ],
  },
  bridge: {
    fixed: {
      code: 'std::array<int, 5> a = {3, 1, 4, 1, 5};\na[2] = 9;\nstd::cout << a.size();',
      rows: {
        make: { code: 'std::array<int, 5> a = {3, 1, 4, 1, 5};', look: 'std::array', means: 'fixed' },
        zeros: { code: 'std::array<int, 5> a{};', look: '{}', note: 'Without the `{}`, the places hold leftovers.' },
        length: { code: 'a.size()', look: '.size' },
        last: { code: 'a.back()', look: 'back' },
        copy: { code: 'auto b = a;', look: '=', means: 'copied', note: 'Every item is copied, for a vector too.' },
      },
    },
    safe: {
      code: 'if (i >= 0 && i < n) {\n    std::cout << a[i];\n}',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'unchecked', note: 'No check. You get whatever lies there, or a crash.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'unchecked', note: 'The same: nobody checks.' },
        checked: { code: 'a.at(i)', look: '.at()', note: 'Throws `std::out_of_range` when i is wrong.' },
      },
    },
    ops: {
      code: 'std::vector<int> xs;\nxs.push_back(20);\nxs.insert(xs.begin() + 1, 15);\nxs.erase(xs.begin() + 1);\nxs.pop_back();',
      rows: {
        empty: { code: 'std::vector<int> xs;', look: 'vector' },
        add: { code: 'xs.push_back(20)', look: 'push_back' },
        insert: { code: 'xs.insert(xs.begin() + 1, 15)', look: 'begin()+' },
        remove: { code: 'xs.erase(xs.begin() + 1)', look: 'erase' },
        pop: { code: 'xs.pop_back()', look: 'pop_back', note: 'Hands back nothing. Read `xs.back()` first.' },
        value: { code: 'std::erase(xs, 7)', look: 'std::erase', means: 'all', note: 'Every 7 goes. Since C++20.' },
      },
    },
    reserve: {
      code: 'std::vector<int> xs;\nxs.reserve(1000);',
      rows: {
        see: { code: 'xs.capacity()', look: '.capacity()' },
        ask: { code: 'xs.reserve(1000)', look: 'reserve' },
        factor: { code: 'twice the room', look: 'double', note: 'With GCC and Clang. Microsoft’s library takes half as much again.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a = {3, 1, 4, 1, 5};
    a[2] = 9;
    for (int x : a) {
        std::cout << x << " ";
    }
    std::cout << "\nlength " << a.size() << "\n";
    std::cout << "last " << a.back() << "\n";
}
`,
      out: '3 1 9 1 5 \nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {3, 1, 4, 1, 5};
    int n = a.size();
    int i;
    std::cin >> i;
    if (i >= 0 && i < n) {
        std::cout << a[i] << "\n";
    } else {
        std::cout << "no item " << i << "\n";
    }
}
`,
      out: 'no item 5\n',
    },
    follow: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs = {10, 20, 30};
    xs.insert(xs.begin() + 1, 15);
    xs.erase(xs.begin());
    xs.push_back(40);
    for (int x : xs) std::cout << x << "\n";
}
`,
      out: '15\n20\n30\n40\n',
    },
    copies: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    int copied = 0;
    for (int x = 0; x < 10; x++) {
        if (xs.size() == xs.capacity()) {
            copied += xs.size();         // everything moves
            xs.push_back(x);
            std::cout << "room for " << xs.capacity() << "\n";
        } else {
            xs.push_back(x);
        }
    }
    std::cout << "copied " << copied << "\n";
}
`,
      out: 'room for 1\nroom for 2\nroom for 4\nroom for 8\nroom for 16\ncopied 15\n',
    },
  },
  breaks: {
    'from-one': {
      code: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a = {3, 1, 4, 1, 5};
    int total = 0;
    for (int i = 1; i < 5; i++) {
        total += a[i];
    }
    std::cout << total << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
#include <array>
#include <iostream>

int main() {
    std::array<int, 5> a = {3, 1, 4, 1, 5};
    int total = 0;
    for (int i = 0; i < 5; i++) {
        total += a[i];
    }
    std::cout << total << "\n";
}
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {3, 1, 4, 1, 5};
    int n = a.size();
    for (int i = 0; i <= n; i++) {
        std::cout << a.at(i) << "\n";
    }
}
`,
      line: 7,
      kind: 'runtime',
      shows: "3\n1\n4\n1\n5\nterminate called after throwing an instance of 'std::out_of_range'\n  what():  vector::_M_range_check: __n (which is 5) >= this->size() (which is 5)\n",
      match: 'std::out_of_range',
      why: '`at` checked, and 5 is not below 5. With `a[i]` there is no check, and you would read memory that is not yours.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {3, 1, 4, 1, 5};
    for (int x : a) {
        std::cout << x << "\n";
    }
}
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs;
    xs.reserve(3);
    std::cout << "size " << xs.size() << "\n";
    xs.at(0) = 7;
}
`,
      line: 6,
      kind: 'runtime',
      shows: "size 0\nterminate called after throwing an instance of 'std::out_of_range'\n  what():  vector::_M_range_check: __n (which is 0) >= this->size() (which is 0)\n",
      match: 'which is 0) >= this->size()',
      why: '`reserve` makes room, not items. The list is still empty, so there is no item 0 to change.',
      fix: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> xs(3);              // three items, all 0
    std::cout << "size " << xs.size() << "\n";
    xs.at(0) = 7;
    std::cout << "first " << xs[0] << "\n";
}
`,
      out: 'size 3\nfirst 7\n',
    },
    'one-more': {
      code: prog`
#include <iostream>

int main() {
    int length = 0, capacity = 1, copied = 0;
    for (int x = 0; x < 100; x++) {
        if (length == capacity) {
            copied += length;
            capacity += 1;
        }
        length++;
    }
    std::cout << "copied " << copied << "\n";
}
`,
      line: 8,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
#include <iostream>

int main() {
    int length = 0, capacity = 1, copied = 0;
    for (int x = 0; x < 100; x++) {
        if (length == capacity) {
            copied += length;
            capacity *= 2;
        }
        length++;
    }
    std::cout << "copied " << copied << "\n";
}
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: {
      before: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> a = {3, 1, 4, 1, 5};',
      lines: ['    int keep = a[{{0|1}}];', '    a[0] = a[{{4|1}}];', '    a[4] = {{keep|a[0]}};'],
      after: '    std::cout << a[0] << "\\n";\n    std::cout << a[4] << "\\n";\n}',
      out: '5\n3\n',
    },
    steps: {
      before: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> a = {5, 9, 2, 8};\n    int n = a.size();',
      lines: ['    for (int i = 0; i < {{n - 1|n}}; i++) {', '        int step = a.at({{i + 1|i}}) - a.at(i);', '        std::cout << step << "\\n";', '    }'],
      after: '}',
      out: '4\n-7\n6\n',
    },
    pile: {
      before: '#include <iostream>\n#include <vector>\n\nint main() {',
      lines: ['    std::vector<int> xs;', '    xs.push_back(4);', '    xs.push_back(8);', '    xs.{{pop_back()|erase(xs.begin())}};', '    xs.push_back(6);', '    for (int x : xs) std::cout << x << "\\n";'],
      after: '}',
      out: '4\n6\n',
    },
    rule: {
      before: '#include <iostream>\n\nint main() {\n    int length = 0, capacity = 1;\n    for (int x = 0; x < 5; x++) {',
      lines: ['        if (length {{==|<}} capacity) {', '            capacity = capacity {{* 2|+ 2}};', '        }', '        length++;', '    }', '    std::cout << capacity << "\\n";'],
      after: '}',
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: 'With `<ranges>`, many write `for (int x : xs | std::views::reverse)`.', starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> xs;\n    for (int x; std::cin >> x; ) xs.push_back(x);\n\n    // your code here\n}\n' },
    lookup: { idiom: '`std::ssize(xs)` is a signed length, so comparing it with i is safe.', starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    int i;\n    std::cin >> i;\n    std::vector<int> xs;\n    for (int x; std::cin >> x; ) xs.push_back(x);\n\n    // your code here\n}\n' },
    undo: { idiom: '`push_back` and `pop_back` make a vector a stack. `std::stack` offers only those two.', starter: '#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> xs;\n    for (int x; std::cin >> x; ) xs.push_back(x);\n\n    // your code here\n}\n' },
    room: { idiom: 'C++20 has `std::bit_ceil`: the smallest power of two that is not below n.', starter: '#include <iostream>\n\nint main() {\n    int n;\n    std::cin >> n;\n\n    // your code here\n}\n' },
  },
  questions: {
    'ar-fix-second': { code: 'std::vector<int> a = {3, 1, 4};\nauto b = a;\nb[0] = 99;\nstd::cout << a[0];', answer: 0, miss: ['', 'b has a row of its own. a does not notice the change.', 'Nothing is wrong with the second line. It is allowed.'], explain: 'In C++, `auto b = a` copies every item. For a second name, write `auto &b = a`.' },
    'ar-bnd-three': { answer: 3, miss: ['The last item is at position 2.', 'That would need a check, and nobody makes one.', 'There is no such value here.', ''], explain: '`a[i]` never checks. `a.at(i)` does, and throws an exception.' },
    'ar-lst-add': { options: ['xs[xs.size()] = 40', 'xs.push_back(40)', 'xs.push(40)'], answer: 1, miss: ['That writes one place past the end. The vector does not grow.', '', 'A vector has no push. That one belongs to a stack.'], explain: '`push_back` makes room if it must, and then adds.' },
  },
}
export default pack
