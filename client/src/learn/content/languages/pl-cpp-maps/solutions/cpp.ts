import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  phone: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    int n;
    std::cin >> n;
    std::map<std::string, int> book;
    for (int i = 0; i < n; i++) {
        std::string name;
        int number;
        std::cin >> name >> number;
        book[name] = number;
    }
    for (std::string name; std::cin >> name; ) {
        auto it = book.find(name);
        if (it == book.end()) std::cout << "unknown\n";
        else std::cout << it->second << "\n";
    }
}
`,
  votes: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> votes;
    for (std::string name; std::cin >> name; ) {
        votes[name]++;
    }
    std::string best;
    int most = 0;
    for (const auto& [name, n] : votes) {
        if (n > most) {
            most = n;
            best = name;
        }
    }
    std::cout << best << "\n";
}
`,
  'next-bus': prog`
#include <iostream>
#include <set>

int main() {
    int now;
    std::cin >> now;
    std::set<int> buses;
    for (int t; std::cin >> t; ) buses.insert(t);
    auto it = buses.lower_bound(now);
    if (it == buses.end()) std::cout << "walk\n";
    else std::cout << *it << "\n";
}
`,
  'first-repeat': prog`
#include <iostream>
#include <unordered_set>

int main() {
    std::unordered_set<int> seen;
    for (int x; std::cin >> x; ) {
        if (!seen.insert(x).second) {
            std::cout << x << "\n";
            return 0;
        }
    }
    std::cout << "none\n";
}
`,
  'by-length': prog`
#include <iostream>
#include <set>
#include <string>

struct Shorter {
    bool operator()(const std::string& a, const std::string& b) const {
        if (a.size() != b.size()) return a.size() < b.size();
        return a < b;
    }
};

int main() {
    std::set<std::string, Shorter> words;
    for (std::string w; std::cin >> w; ) words.insert(w);
    for (const auto& w : words) std::cout << w << "\n";
}
`,
}
export default solutions
