import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pump: prog`
#include <iostream>

int main() {
    // This part reads level.
    int level;
    std::cin >> level;

    if (level < 20) {
        std::cout << "pump on\n";
    } else if (level > 90) {
        std::cout << "pump off\n";
    } else {
        std::cout << "wait\n";
    }
}
`,
  month: prog`
#include <iostream>

int main() {
    // This part reads month.
    int month;
    std::cin >> month;

    if (month < 1 || month > 12) {
        std::cout << "no such month\n";
    } else if (month == 2) {
        std::cout << "28\n";
    } else if (month == 4 || month == 6 || month == 9 || month == 11) {
        std::cout << "30\n";
    } else {
        std::cout << "31\n";
    }
}
`,
  'last-bus': prog`
#include <iostream>

int main() {
    // This part reads hour and minute.
    int hour, minute;
    std::cin >> hour >> minute;

    int left = 21 * 60 + 30 - (hour * 60 + minute);
    if (left > 0) {
        std::cout << left << "\n";
    } else if (left == 0) {
        std::cout << "now\n";
    } else {
        std::cout << "gone\n";
    }
}
`,
  'ride-home': prog`
#include <iostream>

int main() {
    // This part reads km.
    int km;
    std::cin >> km;

    int auto_price = 25 * km;
    int taxi = 50;
    if (km > 4) {
        taxi += 12 * (km - 4);
    }
    if (auto_price < taxi) {
        std::cout << "auto " << auto_price << "\n";
    } else if (taxi < auto_price) {
        std::cout << "taxi " << taxi << "\n";
    } else {
        std::cout << "same " << taxi << "\n";
    }
}
`,
}
export default solutions
