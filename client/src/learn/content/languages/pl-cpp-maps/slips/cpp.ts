import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  phone: {
    brackets: prog`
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
        std::cout << book[name] << "\n";
    }
}
`,
    first: prog`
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
        else std::cout << it->first << "\n";
    }
}
`,
  },
  votes: {
    tie: prog`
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
        if (n >= most) {
            most = n;
            best = name;
        }
    }
    std::cout << best << "\n";
}
`,
    'last-name': prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> votes;
    for (std::string name; std::cin >> name; ) {
        votes[name]++;
    }
    std::string best;
    for (const auto& [name, n] : votes) {
        if (n > 0 && name > best) {
            best = name;
        }
    }
    std::cout << best << "\n";
}
`,
  },
  'next-bus': {
    upper: prog`
#include <iostream>
#include <set>

int main() {
    int now;
    std::cin >> now;
    std::set<int> buses;
    for (int t; std::cin >> t; ) buses.insert(t);
    auto it = buses.upper_bound(now);
    if (it == buses.end()) std::cout << "walk\n";
    else std::cout << *it << "\n";
}
`,
    smallest: prog`
#include <iostream>
#include <set>

int main() {
    int now;
    std::cin >> now;
    std::set<int> buses;
    for (int t; std::cin >> t; ) buses.insert(t);
    auto it = buses.begin();
    if (it == buses.end()) std::cout << "walk\n";
    else std::cout << *it << "\n";
}
`,
  },
  'first-repeat': {
    last: prog`
#include <iostream>
#include <unordered_set>

int main() {
    std::unordered_set<int> seen;
    int last = 0;
    bool found = false;
    for (int x; std::cin >> x; ) {
        if (!seen.insert(x).second) {
            last = x;
            found = true;
        }
    }
    if (found) std::cout << last << "\n";
    else std::cout << "none\n";
}
`,
    neighbours: prog`
#include <iostream>

int main() {
    int before = -1;
    for (int x; std::cin >> x; ) {
        if (x == before) {
            std::cout << x << "\n";
            return 0;
        }
        before = x;
    }
    std::cout << "none\n";
}
`,
  },
  'by-length': {
    'length-only': prog`
#include <iostream>
#include <set>
#include <string>

struct Shorter {
    bool operator()(const std::string& a, const std::string& b) const {
        return a.size() < b.size();
    }
};

int main() {
    std::set<std::string, Shorter> words;
    for (std::string w; std::cin >> w; ) words.insert(w);
    for (const auto& w : words) std::cout << w << "\n";
}
`,
    'alphabet-only': prog`
#include <iostream>
#include <set>
#include <string>

struct Shorter {
    bool operator()(const std::string& a, const std::string& b) const {
        return a < b;
    }
};

int main() {
    std::set<std::string, Shorter> words;
    for (std::string w; std::cin >> w; ) words.insert(w);
    for (const auto& w : words) std::cout << w << "\n";
}
`,
  },
}
export default slips
