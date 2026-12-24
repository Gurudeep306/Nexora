import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bulk: prog`
#include <iostream>

// ---- prices ----
namespace prices {
int total(int price, int quantity) {
    int amount = price * quantity;
    if (quantity >= 5) amount -= 10;
    return amount;
}
}

// ---- main ----
int main() {
    int price, quantity;
    std::cin >> price >> quantity;
    std::cout << prices::total(price, quantity) << "\n";
}
`,
  wallet: prog`
#include <iostream>

// ---- the module ----
namespace wallet {
static int balance = 100;

int take(int amount) {
    if (amount > balance) return -1;
    balance -= amount;
    return balance;
}
}

// ---- main ----
int main() {
    int amount;
    while (std::cin >> amount) {
        std::cout << wallet::take(amount) << "\n";
    }
}
`,
  once: prog`
#include <iostream>
#include <set>
#include <string>

int main() {
    std::set<std::string> loaded;
    std::string name;
    while (std::cin >> name) {
        if (loaded.contains(name)) {
            std::cout << "keep " << name << "\n";
        } else {
            std::cout << "load " << name << "\n";
            loaded.insert(name);
        }
    }
}
`,
  pairs: prog`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::vector<std::pair<std::string, std::string>> pairs;
    std::string user, used;
    while (std::cin >> user >> used) pairs.push_back({user, used});

    bool circle = false;
    for (const auto& a : pairs) {
        for (const auto& b : pairs) {
            if (a.first == b.second && a.second == b.first) circle = true;
        }
    }
    std::cout << (circle ? "circle" : "fine") << "\n";
}
`,
}
export default solutions
