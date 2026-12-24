import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'price-tag': prog`
#include <iostream>
#include <string>

int main() {
    std::string item;
    std::getline(std::cin, item);

    int price;
    std::cin >> price;
    std::cout << item << " costs " << price << " rupees\n";
}
`,
  date: prog`
#include <iostream>

int main() {
    int day, month, year;
    std::cin >> day >> month >> year;
    std::cout << day << "/" << month << "/" << year << "\n";
}
`,
  plates: prog`
#include <iomanip>
#include <iostream>
#include <string>

int main() {
    std::string dish;
    std::getline(std::cin, dish);

    double price, plates;
    std::cin >> price >> plates;
    std::cout << dish << ": " << std::fixed << std::setprecision(2) << price * plates << "\n";
}
`,
  tickets: prog`
#include <iomanip>
#include <iostream>
#include <string>

int main() {
    int tickets, price;
    std::cin >> tickets >> price;
    std::string name;
    std::getline(std::cin >> std::ws, name);
    std::cout << name << "\n";
    std::cout << "Total:" << std::setw(7) << tickets * price << "\n";
}
`,
}
export default solutions
