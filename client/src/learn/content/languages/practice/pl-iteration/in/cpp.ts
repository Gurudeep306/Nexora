import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    better: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads n, the old marks and the new ones.
    int n;
    std::cin >> n;
    std::vector<int> old(n), now(n);
    for (int &mark : old) std::cin >> mark;
    for (int &mark : now) std::cin >> mark;

    int count = 0, gained = 0;
    // your code here
    std::cout << count << " " << gained << "\n";
}
`,
      idiom: 'C++23 has `std::views::zip(old, now)` to walk side by side. Until then, one `i` for both.',
    },
    bicycle: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads price and money, day by day.
    int price;
    std::cin >> price;
    std::vector<int> money;
    for (int x; std::cin >> x; ) money.push_back(x);

    int day = 0;    // your code here
    if (day > 0) std::cout << day << "\n";
    else std::cout << "not yet\n";
}
`,
      idiom: '`break` ends the walk at the answer. In a function of its own, `return i + 1;` would do it.',
    },
    'short-name': {
      starter: prog`
#include <iostream>
#include <sstream>
#include <string>

int main() {
    // This part reads the line name.
    std::string name;
    std::getline(std::cin, name);

    std::cout << name << "\n";    // your code here
}
`,
      idiom: "Reading words from a stream splits at spaces, and doesn't mind two in a row.",
    },
    'empty-shop': {
      starter: prog`
#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

int main() {
    // This part reads the visits: first is the time in, second the time out.
    int n;
    std::cin >> n;
    std::vector<std::pair<int, int>> visits(n);
    for (auto &[in, out] : visits) std::cin >> in >> out;

    int empty = 0;    // your code here
    std::cout << empty << "\n";
}
`,
      idiom: 'Pairs compare by their first part, then by the second. So plain `sort` is all it takes.',
    },
  },
}
export default pack
