import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
#include <iostream>

int main() {
    int was, now;
    int changed = 0;
    while (std::cin >> was >> now) {
        if (was != now) changed++;
    }
    if (changed == 0) {
        std::cout << "safe\n";
    } else {
        std::cout << changed << " changed\n";
    }
}
`,
  differ: prog`
#include <iostream>

int slow(int n) {
    int digits = 1;
    while (n >= 10) {
        n /= 10;
        digits++;
    }
    return digits;
}

int quick(int n) {
    if (n < 10) return 1;
    if (n < 100) return 2;
    if (n <= 1000) return 3;
    return 4;
}

int main() {
    int top;
    std::cin >> top;
    for (int n = 0; n <= top; n++) {
        if (slow(n) != quick(n)) {
            std::cout << n << "\n";
            return 0;
        }
    }
    std::cout << "same\n";
}
`,
  ago: prog`
#include <iostream>
#include <string>

std::string ago(int minutes) {
    if (minutes == 0) return "just now";
    int number = minutes;
    std::string unit = "minute";
    if (minutes >= 60) {
        number = minutes / 60;
        unit = "hour";
    }
    std::string ending = number == 1 ? "" : "s";
    return std::to_string(number) + " " + unit + ending + " ago";
}

int main() {
    int minutes;
    while (std::cin >> minutes) {
        std::cout << ago(minutes) << "\n";
    }
}
`,
  carts: prog`
#include <iostream>
#include <string>

int main() {
    std::string word;
    int total = 0;
    while (std::cin >> word) {
        if (word == "new") {
            total = 0;
        } else if (word == "end") {
            std::cout << total << "\n";
        } else {
            total += std::stoi(word);
        }
    }
}
`,
  report: prog`
#include <iostream>
#include <string>

int main() {
    std::string name;
    int got, want;
    int passed = 0, tests = 0;
    while (std::cin >> name >> got >> want) {
        tests++;
        if (got == want) {
            passed++;
            std::cout << "ok " << name << "\n";
        } else {
            std::cout << "FAIL " << name << ": " << got << ", not " << want << "\n";
        }
    }
    std::cout << passed << " of " << tests << " passed\n";
}
`,
}
export default solutions
