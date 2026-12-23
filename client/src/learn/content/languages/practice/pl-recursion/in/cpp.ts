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
      idiom: '`(n + 1) / 2` is how whole division rounds up. You will use it for pages, buses and boxes.',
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
      idiom: 'What stands before the call happens on the way in, what stands after it on the way out.',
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
      idiom: 'This is the subset sum problem. Every further note can double the number of choices.',
    },
  },
}
export default pack
