import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
#include <iostream>

int main() {
    std::cout << "*\n";
    std::cout << "***\n";
    std::cout << "*****\n";
    std::cout << "***\n";
    std::cout << "*\n";
}
`,
    half: prog`
#include <iostream>

int main() {
    std::cout << "  *\n";
    std::cout << " ***\n";
    std::cout << "*****\n";
}
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['" -> Mumbai"', '" -> Mumbai\\n"']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa\\n"', '"->Goa\\n"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['// std', 'std']),
    order: prog`
#include <iostream>

int main() {
    std::cout << "3. Nagpur\n";
    // std::cout << "test 123\n";
    std::cout << "1. Mumbai\n";
    std::cout << "2. Nashik\n";
}
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
