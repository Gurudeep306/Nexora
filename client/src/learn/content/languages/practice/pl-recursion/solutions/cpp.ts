import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
#include <iostream>

int rounds(int n) {
    if (n <= 1) {
        return 0;
    }
    return 1 + rounds((n + 1) / 2);
}

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << rounds(n) << "\n";
}
`,
  brackets: prog`
#include <iostream>

void draw(int n) {
    if (n == 0) {
        return;
    }
    std::cout << "(";
    draw(n - 1);
    std::cout << ")";
}

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    draw(n);
    std::cout << "\n";
}
`,
  mirror: prog`
#include <iostream>
#include <string>

bool same(const std::string &word, int left, int right) {
    if (left >= right) {
        return true;
    }
    return word[left] == word[right] && same(word, left + 1, right - 1);
}

int main() {
    // This part reads word.
    std::string word;
    std::cin >> word;

    std::cout << (same(word, 0, word.length() - 1) ? "yes" : "no") << "\n";
}
`,
  'exact-change': prog`
#include <iostream>
#include <vector>

bool can_pay(const std::vector<int> &notes, int i, int price) {
    if (price == 0) {
        return true;
    }
    if (i == (int)notes.size() || price < 0) {
        return false;
    }
    return can_pay(notes, i + 1, price - notes[i]) || can_pay(notes, i + 1, price);
}

int main() {
    // This part reads price and notes.
    int price;
    std::cin >> price;
    std::vector<int> notes;
    for (int x; std::cin >> x; ) notes.push_back(x);

    bool paid = can_pay(notes, 0, price);
    std::cout << (paid ? "yes" : "no") << "\n";
}
`,
}
export default solutions
