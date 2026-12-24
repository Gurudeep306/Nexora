import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  bus: {
    forgot: prog`
#include <iostream>

int main() {
    // This part reads people, off and on.
    int people, off, on;
    std::cin >> people >> off >> on;

    std::cout << people - off << "\n";
    std::cout << people + on << "\n";
}
`,
    turned: prog`
#include <iostream>

int main() {
    // This part reads people, off and on.
    int people, off, on;
    std::cin >> people >> off >> on;

    people = people + on;
    std::cout << people << "\n";
    people = people - off;
    std::cout << people << "\n";
}
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['<< one <<', '<< price <<'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['"Before:\\t', '"Before: '], ['"After:\\t', '"After: ']),
    same: swap(s.six, ['runs = runs + 6;\n', '']),
  },
  'last-two': {
    same: prog`
#include <iostream>

int main() {
    // This part reads a and b.
    int a, b;
    std::cin >> a >> b;

    std::cout << a + b << "\n";
    std::cout << a + b << "\n";
    std::cout << a + b << "\n";
}
`,
    early: prog`
#include <iostream>

int main() {
    // This part reads a and b.
    int a, b;
    std::cin >> a >> b;

    a = b;
    b = a + b;
    std::cout << b << "\n";
    a = b;
    b = a + b;
    std::cout << b << "\n";
    a = b;
    b = a + b;
    std::cout << b << "\n";
}
`,
  },
}
export default slips
