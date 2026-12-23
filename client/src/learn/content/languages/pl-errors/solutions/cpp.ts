import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    int count;
    std::cin >> count;
    int total = 0, bad = 0;
    for (int i = 0; i < count; i++) {
        std::string word;
        std::cin >> word;
        try {
            total += std::stoi(word);
        } catch (const std::invalid_argument&) {
            bad++;
        }
    }
    std::cout << total << " " << bad << "\n";
}
`,
  order: prog`
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>
#include <vector>

const std::map<std::string, int> menu = {{"tea", 20}, {"milk", 30}};

int price(const std::string& item) {
    return menu.at(item);       // out_of_range if it is not there
}

int total(const std::vector<std::string>& items) {
    int result = 0;
    for (const auto& item : items) result += price(item);
    return result;
}

int main() {
    int count;
    std::cin >> count;
    std::vector<std::string> items(count);
    for (auto& item : items) std::cin >> item;
    try {
        int t = total(items);
        std::cout << t << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "no bill\n";
    }
}
`,
  withdraw: prog`
#include <iostream>
#include <stdexcept>

int balance = 100;

int take(int n) {
    if (n <= 0 || n > balance) throw std::invalid_argument("refused");
    balance -= n;
    return balance;
}

int main() {
    int count, n;
    std::cin >> count;
    while (std::cin >> n) {
        try {
            int left = take(n);
            std::cout << left << "\n";
        } catch (const std::invalid_argument& e) {
            std::cout << e.what() << "\n";
        }
    }
}
`,
  average: prog`
#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    int words;
    std::cin >> words;
    int total = 0, count = 0, skipped = 0;
    for (int i = 0; i < words; i++) {
        std::string word;
        std::cin >> word;
        try {
            total += std::stoi(word);
            count++;
        } catch (const std::invalid_argument&) {
            skipped++;
        }
    }
    if (count == 0) std::cout << "no marks\n";
    else std::cout << total / count << " " << skipped << "\n";
}
`,
}
export default solutions
