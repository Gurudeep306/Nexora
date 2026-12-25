import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
#include <cstddef>
#include <iostream>
#include <vector>

std::vector<int> joined(const std::vector<int> &a, const std::vector<int> &b) {
    std::vector<int> fresh(a.size() + b.size());
    for (std::size_t i = 0; i < a.size(); i++) {
        fresh[i] = a[i];
    }
    for (std::size_t i = 0; i < b.size(); i++) {
        fresh[a.size() + i] = b[i];
    }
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
  photos: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> boxes = {0, 0, 0};
    std::vector<std::vector<int>> photos;

    // This part reads one box after the other.
    for (int box; std::cin >> box; ) {
        boxes[box - 1]++;
        photos.push_back(boxes);
    }

    for (const auto &photo : photos) {
        std::cout << photo[0] << " " << photo[1] << " " << photo[2] << "\n";
    }
}
`,
  highest: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    // This part reads the log.
    std::vector<std::string> log;
    for (std::string word; std::cin >> word; ) log.push_back(word);

    std::vector<std::string> best;
    std::vector<std::string> stack;
    for (const std::string &word : log) {
        if (word == "-") {
            stack.pop_back();
        } else {
            stack.push_back(word);
            if (stack.size() > best.size()) {
                best = stack;
            }
        }
    }
    for (const std::string &name : best) std::cout << name << " ";
    std::cout << "\n";
}
`,
  named: prog`
#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    std::map<std::string, int> holds;    // name -> number of its block

    int made = 0;
    // This part reads line by line: x is the name to change, y is new, none or a name.
    for (std::string x, y; std::cin >> x >> y; ) {
        if (y == "new") {
            made++;
            holds[x] = made;
        } else if (y == "none") {
            holds[x] = 0;
        } else {
            holds[x] = holds[y];
        }
    }

    std::set<int> alive;
    for (const auto &[name, block] : holds) {
        if (block != 0) {
            alive.insert(block);
        }
    }
    std::cout << alive.size() << "\n";
}
`,
}
export default solutions
