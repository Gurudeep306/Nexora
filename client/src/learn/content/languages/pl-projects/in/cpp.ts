import type { LangPack } from '../../pack'
import { prog } from '../../prog'
import done from '../solutions/cpp'

/* The three projects in C++. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-proj-ledger': prog`
std::vector<int> kept;    // @start
for (int n :
    {{=amounts}}) {
  if (n == 0) {
    if (!kept.empty())
      kept.pop_back();    // @undo
  } else if (n < 1) {
    std::cout << "refused\n"; // @refuse
  } else {
    kept.push_back(n);    // @keep
  }
}
std::cout << total(kept); // @total
`,
    'pl-proj-report': prog`
Sums sums;                   // @start
for (auto [name, n] : expenses) {
  auto at = find(sums, name); // @add
  if (at == sums.end())      // @add
    sums.push_back({name, n}); // @add
  else                       // @add
    at->second += n;         // @add
}

std::stable_sort(            // @sort
  sums.begin(), sums.end(),  // @sort
  larger);                   // @sort
for (auto [name, sum] : sums) {
  print(name, sum);          // @print
}
`,
    'pl-proj-clean': prog`
std::string clean(std::string w) {
  std::string kept;
  for (unsigned char c : w)
    if (std::isalpha(c))
      kept += std::tolower(c);
  return kept;
}

std::set<std::string> different;
std::istringstream in(text);
while (in >> piece) {      // @split
  auto word = clean(piece);
  if (word.empty())
    continue;              // @empty
  different.insert(word);  // @new,old
}
std::cout << different.size(); // @print
`,
    'pl-proj-index': prog`
std::map<std::string, int>
  counts;                      // @start
std::map<std::string,
  std::set<int>> on;           // @start
while (std::getline(in, line)) {
  number++;
  for (auto w : words_of(line)) {
    counts[w]++;               // @count
    on[w].insert(number);      // @line
  }
}
auto top = most_used(counts);  // @done
print(top[0], on[top[0]]);     // @print
`,
    'pl-proj-walk': prog`
int r = 0, c = 0;            // @start
std::string moves = "{=moves}";
for (char move : moves) {
  auto [down, right] =
    STEPS.at(move);
  if (!can_enter(r+down, c+right)) // @stay
    continue;                // @stay
  r += down;                 // @go,coin
  c += right;                // @go,coin
  if (grid[r][c] == 'o') {
    coins++;                 // @coin
    grid[r][c] = '.';        // @coin
  }
}
print("at", r + 1, c + 1);   // @print
`,
    'pl-proj-lamp': prog`
int oil = {=oil};           // @start
for (char move : moves) {
  if (!can_enter(move))
    continue;             // @shut
  steps++;                // @go
  if (here == 'k')
    has_key = true;       // @key
  if (here == 'D')
    grid[r][c] = '.';     // @open
  if (here == 'X') {
    end = "out";          // @out
    break;
  }
  if (steps == oil) {
    end = "dark";         // @dark
    break;
  }
}
`,
  },
  syntax: {
    commands: [
      'while (',
      ['std::cin >> command', 'reads a word; false when nothing is left'],
      ') {\n    if (command ',
      ['==', 'compares the letters of two strings'],
      ' "undo") { … }\n    ',
      ['std::cin >> name >> amount', 'a word, then a number'],
      ';\n}',
    ],
    add: [
      'std::map<std::string, int> sums;\n',
      ['sums[category]', 'the sum, made with 0 the first time'],
      ' ',
      ['+=', 'adds to what is there'],
      ' ',
      ['amount', 'what is added now'],
      ';',
    ],
    clean: [
      'if (',
      ['std::isalpha(c)', 'is it a letter?'],
      ') {\n    ',
      ['kept +=', 'joins one more character to the text'],
      ' static_cast<char>(',
      ['std::tolower(c)', 'the letter in small, as a number'],
      ');\n}',
    ],
    step: [
      'const std::map<char, std::pair<int, int>> ',
      ['STEPS', 'one table instead of four ifs'],
      ' = {\n    {\'n\', ',
      ['{-1, 0}', 'one row up, same column'],
      '}, {\'e\', {0, 1}},\n    {\'s\', {1, 0}}, {\'w\', {0, -1}}};\nconst auto ',
      ['[down, right]', 'two names for the two numbers'],
      ' = STEPS.',
      ['at(move)', 'looks the letter up'],
      ';',
    ],
  },
  bridge: {
    commands: {
      code: prog`
while (std::cin >> command) {
    if (command == "undo") expenses.pop_back();
}
`,
      rows: {
        until: { code: 'while (std::cin >> command)', look: 'cpp-cin' },
        last: {
          code: 'expenses.pop_back()',
          look: 'pop_back()',
          means: 'check',
          note: 'With an empty vector anything may happen. Ask `empty()` first.',
        },
      },
    },
    sums: {
      code: prog`
sums[name] += n;
std::stable_sort(ranked.begin(), ranked.end(), larger);
`,
      rows: {
        add: { code: 'sums[name] += n', look: '[]+=', note: 'A missing name starts at 0 by itself.' },
        rank: {
          code: 'std::stable_sort(ranked.begin(), ranked.end(), larger)',
          look: 'cpp-sort',
          note: 'Plain `std::sort` may swap equal items.',
        },
      },
    },
    clean: {
      code: prog`
letter = std::isalpha(c);
in >> word;
`,
      rows: {
        letters: { code: 'std::isalpha(c)', look: 'isalpha()' },
        split: { code: 'while (in >> word)', look: 'cpp-in', note: '`in` is an `istringstream` made from the line.' },
      },
    },
    index: {
      code: prog`
if (!ignored.count(word)) {
    std::cout << length << " " << std::string(n, '#');
}
`,
      rows: {
        has: { code: 'ignored.count(word)', look: 'count()', note: '0 or 1 for a set. C++20 also has `contains`.' },
        row: { code: "std::string(n, '#')", look: 'cpp-fill', note: 'The number comes first.' },
      },
    },
    map: {
      code: prog`
place = grid[r][c];
row[c] = '.';
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]' },
        change: { code: "row[c] = '.'", look: '[]=', note: 'A `std::string` can be changed in place.' },
      },
    },
    end: {
      code: prog`
bool has_key = false;
std::cout << end << ", steps " << steps;
`,
      rows: {
        yes: { code: 'bool has_key = false', look: 'false' },
        say: { code: 'std::cout << end << ", steps " << steps', look: '<<', note: 'C++20 also has `std::format`.' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> expenses = {120, 40};
    expenses.pop_back();
    expenses.push_back(5);
    int total = 0;
    for (int amount : expenses) total += amount;
    std::cout << "total " << total << "\n";
}
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<std::string, int>> sums = {{"tea", 50}, {"bus", 90}, {"pen", 50}};
    std::stable_sort(sums.begin(), sums.end(), [](const auto& a, const auto& b) { return a.second > b.second; });
    for (const auto& [name, sum] : sums) std::cout << name << " ";
    std::cout << "\n";
}
`,
      out: 'bus tea pen \n',
    },
    pieces: {
      code: prog`
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::istringstream in("a  b");
    int pieces = 0;
    for (std::string piece; std::getline(in, piece, ' ');) pieces++;
    std::cout << pieces << "\n";
}
`,
      out: '3\n',
    },
    two: {
      code: prog`
#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::map<std::string, int> counts = {{"sea", 2}, {"the", 3}, {"big", 2}};
    std::vector<std::string> words;
    for (const auto& [word, count] : counts) words.push_back(word);
    std::stable_sort(words.begin(), words.end(), [&](const auto& a, const auto& b) { return counts[a] > counts[b]; });
    std::cout << words[0] << " " << words[1] << "\n";
}
`,
      out: 'the big\n',
    },
    bump: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string row = "@..#.";
    size_t c = 0;
    for (int i = 0; i < 5; i++) {
        if (c + 1 < row.size() && row[c + 1] != '#') c++;
    }
    std::cout << c + 1 << "\n";
}
`,
      out: '3\n',
    },
    drop: {
      code: prog`
#include <iostream>

int main() {
    int oil = 2;
    int exit_at = 2;
    for (int step = 1; step <= 5; step++) {
        if (step == exit_at) {
            std::cout << "out\n";
            break;
        }
        if (step == oil) {
            std::cout << "dark\n";
            break;
        }
    }
}
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> limits = {{"food", 200}};
    std::map<std::string, int> sums = {{"food", 120}, {"bus", 40}};
    for (const auto& [category, sum] : sums) {
        int left = limits[category] - sum;
        std::cout << category << " has " << left << " left\n";
    }
}
`,
      kind: 'wrong',
      line: 9,
      shows: 'bus has -40 left\nfood has 80 left\n',
      why: '`limits["bus"]` finds nothing, so the map makes an entry with 0. That is no limit. Ask with `count` first.',
      fix: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> limits = {{"food", 200}};
    std::map<std::string, int> sums = {{"food", 120}, {"bus", 40}};
    for (const auto& [category, sum] : sums) {
        if (!limits.count(category)) continue;
        int left = limits[category] - sum;
        std::cout << category << " has " << left << " left\n";
    }
}
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string row = "@.";
    size_t c = 0;
    for (int i = 0; i < 3; i++) {
        if (row.at(c + 1) != '#') c++;
    }
    std::cout << "at " << c + 1 << "\n";
}
`,
      kind: 'runtime',
      line: 8,
      shows: 'terminate called after throwing an instance of \'std::out_of_range\'\n  what():  basic_string::at: __n (which is 2) >= this->size() (which is 2)\nAborted (core dumped)',
      match: 'out_of_range',
      why: 'After the first step, `c + 1` is 2, and the row has only places 0 and 1. `at` checks and stops; `[ ]` would not even check. Ask for the end first.',
      fix: prog`
#include <iostream>
#include <string>

int main() {
    std::string row = "@.";
    size_t c = 0;
    for (int i = 0; i < 3; i++) {
        if (c + 1 < row.size() && row.at(c + 1) != '#') c++;
    }
    std::cout << "at " << c + 1 << "\n";
}
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      before: prog`
#include <iostream>
#include <vector>

int main() {
`,
      lines: [
        '    std::vector<int> kept;',
        '    for (int n : {5, 4, 0, 7, -3}) {',
        '        if (n == 0) {',
        '            kept.{{pop_back()|clear()}};',
        '        } else if (n {{<|>}} 0) {',
        '            std::cout << "refused " << n << "\\n";',
        '        } else {',
        '            kept.push_back(n);',
        '        }',
        '    }',
        '    int sum = 0;',
        '    for (int n : kept) sum {{+=|-=}} n;',
        '    std::cout << sum << "\\n";',
      ],
      after: prog`
}
`,
      out: 'refused -3\n12\n',
      free: [[8, 9]],
    },
    best: {
      before: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words = {"sea", "big", "bag", "the"};
    std::vector<int> counts = {2, 3, 3, 1};
`,
      lines: [
        '    size_t best = 0;',
        '    for (size_t i = 0; i < words.size(); i++) {',
        '        int more = counts[i] - counts[best];',
        '        if (more {{>|<}} 0 || (more == 0 && words[i] {{<|>}} words[best])) {',
        '            best = i;',
        '        }',
        '    }',
        '    std::cout << {{words[best]|best}} << "\\n";',
      ],
      after: prog`
}
`,
      out: 'bag\n',
      free: [[5, 6]],
    },
  },
  makes: {
    total: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string command, name;
    int amount;
    while (std::cin >> command >> name >> amount) {
        // command is "add", name is "food", amount is 120
    }
    std::cout << "total " << 0 << "\n";
}
`,
      idiom: '`std::accumulate` from `<numeric>` adds up a whole vector.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: { starter: done.refuse, idiom: '`empty()` says it better than `size() == 0`.' },
    groups: {
      starter: done.undo,
      idiom: 'A `std::map` is shorter, but it sorts by name. The first-come order needs a vector.',
    },
    order: {
      starter: done.groups,
      idiom: '`std::stable_sort` keeps equal items in order. `std::sort` promises nothing.',
    },
    limits: { starter: done.order, idiom: '`limits.find(name)` looks once, where `count` and `[ ]` look twice.' },
    count: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string line;
    int lines = 0;
    while (std::getline(std::cin, line)) {
        lines++;
    }

    std::cout << "lines " << lines << "\n";
}
`,
      idiom: 'An `istringstream` splits a line at any run of spaces.',
    },
    clean: { starter: done.count, idiom: '`std::isalpha` wants an `unsigned char`: other values are not allowed.' },
    top: { starter: done.clean, idiom: 'A `std::map` keeps its keys sorted, so a stable sort by count is enough.' },
    ignore: { starter: done.top, idiom: 'A `std::set` finds a word without going through all of them.' },
    where: { starter: done.ignore, idiom: 'A `std::set<int>` drops repeats and keeps the numbers in order.' },
    lengths: { starter: done.where, idiom: "`std::string(n, '#')` makes a text of n equal characters." },
    place: {
      starter: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    int rows;
    std::cin >> rows;
    std::vector<std::string> grid(rows);
    for (std::string& row : grid) std::cin >> row;
    std::cout << "at " << rows << " " << grid[0].size() << "\n";
}
`,
      idiom: '`find` gives `std::string::npos` when the letter is not there.',
    },
    walk: { starter: done.place, idiom: '`auto [down, right]` takes a pair apart, from C++17 on.' },
    coins: { starter: done.walk, idiom: 'A `std::string` can be changed in place, so the rows can stay strings.' },
    door: { starter: done.coins, idiom: 'Pass a big map as `const … &`: no copy, and no changes.' },
    lamp: { starter: done.door, idiom: '`break` leaves the nearest loop, and only that one.' },
    draw: { starter: done.lamp, idiom: '`for (const auto& row : grid)` prints every row without copying it.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
int total(const Sums& e) {
    int x = 0;
    for (const auto& [a, b] : e) x += b;
    return x;
}
`,
        after: prog`
int total(const Sums& expenses) {
    int sum = 0;
    for (const auto& [category, amount] : expenses) sum += amount;
    return sum;
}
`,
      },
      once: {
        before: prog`
        if (limits.count(category) && sum > limits[category]) {
            std::cout << category << " " << sum << " over by " << sum - limits[category] << "\n";
        } else {
            std::cout << category << " " << sum << "\n";
        }
`,
        after: prog`
        std::cout << category << " " << sum;
        if (limits.count(category) && sum > limits[category]) {
            std::cout << " over by " << sum - limits[category];
        }
        std::cout << "\n";
`,
      },
    },
    counter: {
      number: {
        before: prog`
    if (names.size() > 3) names.resize(3);
`,
        after: prog`
    if (names.size() > TOP) names.resize(TOP);
`,
      },
      job: {
        before: prog`
        std::istringstream in(line);
        for (std::string piece; in >> piece;) {
            std::string word;
            for (unsigned char c : piece) {
                if (std::isalpha(c)) word += static_cast<char>(std::tolower(c));
            }
            if (word.empty()) continue;
`,
        after: prog`
        for (const std::string& word : words_of(line)) {
`,
      },
    },
    game: {
      table: {
        before: prog`
        int down = 0;
        int right = 0;
        if (move == 'n') down = -1;
        else if (move == 'e') right = 1;
        else if (move == 's') down = 1;
        else right = -1;
`,
        after: prog`
        const auto [down, right] = STEPS.at(move);
`,
      },
      question: {
        before: prog`
        if (r + down < 0 || r + down == rows || c + right < 0 || c + right == static_cast<int>(grid[0].size()) || grid[r + down][c + right] == '#' || (grid[r + down][c + right] == 'D' && !has_key)) continue;
`,
        after: prog`
        if (!can_enter(grid, r + down, c + right, has_key)) continue;
`,
      },
    },
  },
}
export default pack
