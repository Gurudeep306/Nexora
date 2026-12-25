import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    again: {
      starter: prog`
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

    // your code here
    std::cout << to_int(words[0]) << "\n";
}
`,
      idiom: '`std::stoi("3x")` gives 3 and says nothing. That is why `to_int` checks how far it came.',
    },
    seat: {
      starter: prog`
#include <iostream>
#include <stdexcept>
#include <vector>

std::vector<bool> taken(6, false);    // taken[1] to taken[5]

void book(int seat) {
    if (seat > 5) {
        throw std::invalid_argument("no such seat");
    }
    // your code here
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
      idiom: '`throw` leaves `book` at once. That is why no `else` is needed after a check.',
    },
    clock: {
      starter: prog`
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
    return to_int(text);    // your code here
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
      idiom: '`minutes` has no `catch`. An error in `to_int` goes straight through it, up to `main`.',
    },
    group: {
      starter: prog`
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

        // your code here
        std::string word;
        words >> word;
        box -= to_int(word);
        std::cout << box << "\n";
    }
}
`,
      idiom: 'Work on a copy, then replace: databases do the same, and call it a transaction.',
    },
  },
}
export default pack
