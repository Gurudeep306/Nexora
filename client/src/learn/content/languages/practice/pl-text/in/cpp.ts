import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    initials: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads first and last.
    std::string first, last;
    std::cin >> first >> last;

    // your code here
}
`,
      idiom: '`first.front()` says the same in words.',
    },
    seat: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads row and seat.
    int row, seat;
    std::cin >> row >> seat;

    // your code here
}
`,
      idiom: 'What a `char` variable holds is printed as a character. `static_cast<char>(…)` does it in place.',
    },
    'check-digit': {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads code.
    std::string code;
    std::cin >> code;

    // your code here
}
`,
      idiom: "`- '0'` works on one digit. `std::stoi` turns a whole text into a number.",
    },
    hidden: {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads code.
    std::string code;
    std::cin >> code;

    // your code here
}
`,
      idiom: '`code.substr(0, 2) + "***" + code.substr(n - 2)` cuts out both ends in one go.',
    },
  },
}
export default pack
