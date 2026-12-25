import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    joined: {
      starter: prog`
#include <cstddef>
#include <iostream>
#include <vector>

std::vector<int> joined(const std::vector<int> &a, const std::vector<int> &b) {
    std::vector<int> fresh(a.size() + b.size());
    // your code here
    return fresh;
}

void show(const std::vector<int> &xs) {
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}

int main() {
    // This part reads the two lists.
    int n, m;
    std::cin >> n >> m;
    std::vector<int> a(n), b(m);
    for (int &x : a) std::cin >> x;
    for (int &x : b) std::cin >> x;

    std::vector<int> fresh = joined(a, b);
    show(a);
    show(b);
    show(fresh);
}
`,
      idiom: 'Shorter: `auto fresh = a;` makes a real copy, and `fresh.insert(fresh.end(), b.begin(), b.end())` adds the rest.',
    },
    photos: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> boxes = {0, 0, 0};
    std::vector<std::vector<int>> photos;

    // This part reads one box after the other.
    for (int box; std::cin >> box; ) {
        boxes[box - 1]++;
        // your code here
    }

    for (const auto &photo : photos) {
        std::cout << photo[0] << " " << photo[1] << " " << photo[2] << "\n";
    }
}
`,
      idiom: '`push_back(boxes)` copies the whole vector in C++. In Java or Python the same line would share it.',
    },
    highest: {
      starter: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    // This part reads the log.
    std::vector<std::string> log;
    for (std::string word; std::cin >> word; ) log.push_back(word);

    std::vector<std::string> best;
    // your code here
    for (const std::string &name : best) std::cout << name << " ";
    std::cout << "\n";
}
`,
      idiom: '`best = stack` copies a whole vector in C++, so the two go separate ways from then on.',
    },
    named: {
      starter: prog`
#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    std::map<std::string, int> holds;    // name -> number of its block

    // your code here
    // This part reads line by line: x is the name to change, y is new, none or a name.
    for (std::string x, y; std::cin >> x >> y; ) {
        holds[x] = 0;
    }

    std::set<int> alive;    // and here
    std::cout << alive.size() << "\n";
}
`,
      idiom: '`std::shared_ptr` does this count for you, and frees a block when the last name lets go.',
    },
  },
}
export default pack
