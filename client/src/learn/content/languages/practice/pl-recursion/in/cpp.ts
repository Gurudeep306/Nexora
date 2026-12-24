import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    rounds: {
      starter: prog`
#include <iostream>

int rounds(int n) {
    return n;   // your code here
}

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << rounds(n) << "\n";
}
`,
      idiom: '`std::bit_width(n - 1u)` from C++20 gives the answer at once: it counts binary digits.',
    },
    brackets: {
      starter: prog`
#include <iostream>

void draw(int n) {
    // your code here
}

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    draw(n);
    std::cout << "\n";
}
`,
      idiom: 'It can also hand back a text: `return "(" + draw(n - 1) + ")";`, with `std::string`.',
    },
    mirror: {
      starter: prog`
#include <iostream>
#include <string>

bool same(const std::string &word, int left, int right) {
    return left == right; // your code here
}

int main() {
    // This part reads word.
    std::string word;
    std::cin >> word;

    std::cout << (same(word, 0, word.length() - 1) ? "yes" : "no") << "\n";
}
`,
      idiom: 'The `&` keeps C++ from copying the word at every call.',
    },
    'exact-change': {
      starter: prog`
#include <iostream>
#include <vector>

bool can_pay(const std::vector<int> &notes, int i, int price) {
    return i == (int)notes.size() || price == 0;   // your code here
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
      idiom: 'The `&` in the first line matters: without it, every call would copy all notes.',
    },
  },
}
export default pack
