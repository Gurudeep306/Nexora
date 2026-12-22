import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  where: prog`
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int x;
    std::cin >> x;
    std::vector<int> v;
    for (int n; std::cin >> n; ) v.push_back(n);
    auto it = std::find(v.begin(), v.end(), x);
    if (it != v.end()) std::cout << it - v.begin() << "\n";
    else std::cout << "none\n";
}
`,
  backwards: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    for (auto it = words.rbegin(); it != words.rend(); ++it) std::cout << *it << "\n";
}
`,
  'long-words': prog`
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    std::cout << std::count_if(words.begin(), words.end(), [](const std::string& w) { return w.size() > 4; }) << "\n";
}
`,
  'no-doubles': prog`
#include <iostream>
#include <iterator>
#include <list>

int main() {
    std::list<int> xs;
    for (int n; std::cin >> n; ) xs.push_back(n);
    if (!xs.empty()) {
        for (auto it = std::next(xs.begin()); it != xs.end(); ) {
            if (*it == *std::prev(it)) it = xs.erase(it);
            else ++it;
        }
    }
    for (int x : xs) std::cout << x << " ";
    std::cout << "\n";
}
`,
}
export default solutions
