import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    rangoli: {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "  *\n";
    // the other four lines
}
`,
      idiom: 'Texts written under each other join into one, so a single `std::cout <<` can hold all five lines.',
    },
    'one-line': {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "Pune\n";
    std::cout << " -> Mumbai\n";
    std::cout << " -> Goa\n";
}
`,
      idiom: 'Usually one chain: `std::cout << "Pune" << " -> Mumbai" << " -> Goa\\n";`',
    },
    'clean-up': {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "3. Nagpur\n";
    std::cout << "test 123\n";
    std::cout << "1. Mumbai\n";
    std::cout << "2. Nashik\n";
}
`,
      idiom: 'Test lines often go to `std::cerr`, which is kept apart from the real output.',
    },
    program: {
      starter: prog`
#include <iostream>

int main() {
    std::cout << "if rain:\n";
    // two more lines
}
`,
      idiom: 'With many quotes, a raw text is easier to read: `R"(print("Go"))"`.',
    },
  },
}
export default pack
