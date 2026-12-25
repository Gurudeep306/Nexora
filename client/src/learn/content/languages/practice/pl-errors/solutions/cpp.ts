import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

// the number, or an error if the text is not a number from front to back
int to_int(const std::string &text) {
    std::size_t end;
    int n = std::stoi(text, &end);
    if (end != text.size()) throw std::invalid_argument("not a number");
    return n;
}

int main() {
    std::vector<std::string> words;
    for (std::string word; std::cin >> word; ) words.push_back(word);

    bool answered = false;
    for (const std::string &word : words) {
        try {
            int tickets = to_int(word);
            std::cout << tickets << " tickets\n";
            answered = true;
            break;
        } catch (const std::invalid_argument &) {
            std::cout << "again\n";
        }
    }
    if (!answered) {
        std::cout << "nobody answered\n";
    }
}
`,
  seat: prog`
#include <iostream>
#include <stdexcept>
#include <vector>

std::vector<bool> taken(6, false);    // taken[1] to taken[5]

void book(int seat) {
    if (seat < 1 || seat > 5) {
        throw std::invalid_argument("no such seat");
    }
    if (taken[seat]) {
        throw std::invalid_argument("already taken");
    }
    taken[seat] = true;
}

int main() {
    for (int seat; std::cin >> seat; ) {
        try {
            book(seat);
            std::cout << "booked " << seat << "\n";
        } catch (const std::invalid_argument &e) {
            std::cout << e.what() << "\n";
        }
    }
}
`,
  clock: prog`
#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <string>

// the number, or an error if the text is not a number from front to back
int to_int(const std::string &text) {
    std::size_t end;
    int n = std::stoi(text, &end);
    if (end != text.size()) throw std::invalid_argument("not a number");
    return n;
}

int minutes(const std::string &text) {
    std::size_t colon = text.find(':');
    if (colon == std::string::npos) {
        throw std::invalid_argument("no colon");
    }
    int h = to_int(text.substr(0, colon));
    int m = to_int(text.substr(colon + 1));
    if (h < 0 || h > 23 || m < 0 || m > 59) {
        throw std::invalid_argument("not on the clock");
    }
    return h * 60 + m;
}

int main() {
    for (std::string word; std::cin >> word; ) {
        try {
            std::cout << minutes(word) << "\n";
        } catch (const std::invalid_argument &) {
            std::cout << "no time\n";
        }
    }
}
`,
  group: prog`
#include <cstddef>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

// the number, or an error if the text is not a number from front to back
int to_int(const std::string &text) {
    std::size_t end;
    int n = std::stoi(text, &end);
    if (end != text.size()) throw std::invalid_argument("not a number");
    return n;
}

int main() {
    int box = 100;
    for (std::string line; std::getline(std::cin, line); ) {
        std::istringstream words(line);    // gives the words of this line

        try {
            int left = box;
            for (std::string word; words >> word; ) {
                int amount = to_int(word);
                if (amount > left) {
                    throw std::invalid_argument("not enough");
                }
                left -= amount;
            }
            box = left;
            std::cout << box << "\n";
        } catch (const std::invalid_argument &) {
            std::cout << "refused\n";
        }
    }
}
`,
}
export default solutions
