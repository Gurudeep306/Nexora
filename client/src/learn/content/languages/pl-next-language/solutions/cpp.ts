import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
#include <iomanip>
#include <iostream>

int main() {
    int a, b, hour, shift;
    std::cin >> a >> b >> hour >> shift;
    std::cout << "each " << a / b << "\n";
    std::cout << std::fixed << std::setprecision(1) << "exact " << static_cast<double>(a) / b << "\n";
    std::cout << "clock " << ((hour + shift) % 24 + 24) % 24 << "\n";
}
`,
  marks: prog`
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> marks(4);
    for (int& mark : marks) std::cin >> mark;
    auto ranked = marks;
    std::sort(ranked.begin(), ranked.end());
    std::cout << "first " << marks[0] << "\n";
    std::cout << std::fixed << std::setprecision(1) << "middle " << (ranked[1] + ranked[2]) / 2.0 << "\n";
    std::cout << "highest " << ranked[3] << "\n";
}
`,
  words: prog`
#include <iostream>
#include <string>

int letters(const std::string& text) {
    int count = 0;
    for (char c : text) {
        if ((c & 0xC0) != 0x80) count++; // a byte that starts a letter
    }
    return count;
}

int main() {
    std::string a, b;
    std::cin >> a >> b;
    std::cout << "same " << (a == b ? "yes" : "no") << "\n";
    std::cout << "letters " << letters(a) << "\n";
}
`,
  stock: prog`
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> stock;
    std::string command, name;
    while (std::cin >> command >> name) {
        if (command == "put") {
            std::cin >> stock[name];
        } else if (stock.count(name)) {
            std::cout << stock[name] << "\n";
        } else {
            std::cout << "none\n";
        }
    }
}
`,
}
export default solutions
