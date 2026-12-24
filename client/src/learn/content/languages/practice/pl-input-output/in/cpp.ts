import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'price-tag': {
      starter: prog`
#include <iostream>
#include <string>

int main() {
    std::string item;
    std::getline(std::cin, item);

    // your code here
}
`,
      idiom: '`getline` first and `>>` after it is the easy order. The other way round, a line end is left behind.',
    },
    date: {
      starter: prog`
#include <iostream>

int main() {
    // your code here
}
`,
      idiom: 'In C++20: `std::format("{:02}/{:02}/{}", day, month, year)` gives `05/08/2026`.',
    },
    plates: {
      starter: prog`
#include <iomanip>
#include <iostream>
#include <string>

int main() {
    // your code here
}
`,
      idiom: 'In C++20: `std::format("{}: {:.2f}", dish, price * plates)`.',
    },
    tickets: {
      starter: prog`
#include <iomanip>
#include <iostream>
#include <string>

int main() {
    // your code here
}
`,
      idiom: '`std::ws` skips the line end that is still waiting. `std::cin.ignore()` drops one character.',
    },
  },
}
export default pack
