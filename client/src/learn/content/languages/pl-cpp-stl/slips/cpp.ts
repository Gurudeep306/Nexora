import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  where: {
    'no-check': prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int x;
    std::cin >> x;
    std::vector<int> v;
    for (int n; std::cin >> n; ) v.push_back(n);
    auto it = std::find(v.begin(), v.end(), x);
    std::cout << it - v.begin() << "\n";
}
`,
    'one-more': prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int x;
    std::cin >> x;
    std::vector<int> v;
    for (int n; std::cin >> n; ) v.push_back(n);
    auto it = std::find(v.begin(), v.end(), x);
    if (it != v.end()) std::cout << it - v.begin() + 1 << "\n";
    else std::cout << "none\n";
}
`,
  },
  backwards: {
    front: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    for (auto it = words.begin(); it != words.end(); ++it) std::cout << *it << "\n";
}
`,
    'skip-first': prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    if (words.empty()) return 0;
    for (auto it = std::prev(words.end()); it != words.begin(); --it) std::cout << *it << "\n";
}
`,
  },
  'long-words': {
    'at-least': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    std::cout << std::count_if(words.begin(), words.end(), [](const std::string& w) { return w.size() >= 4; }) << "\n";
}
`,
    'all-words': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    std::cout << words.size() << "\n";
}
`,
  },
  'no-doubles': {
    once: prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> xs;
    for (int n; std::cin >> n; ) xs.push_back(n);
    if (!xs.empty()) {
        for (auto it = std::next(xs.begin()); it != xs.end(); ) {
            if (*it == *std::prev(it)) it = xs.erase(it);
            if (it != xs.end()) ++it;
        }
    }
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}
`,
    anywhere: prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> xs;
    for (int n; std::cin >> n; ) xs.push_back(n);
    if (!xs.empty()) {
        xs.sort();
        xs.unique();
    }
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}
`,
  },
}
export default slips
