import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
#include <iostream>

int main() {
    std::cout << "  *\n";
    std::cout << " ***\n";
    std::cout << "*****\n";
    std::cout << " ***\n";
    std::cout << "  *\n";
}
`,
  'one-line': prog`
#include <iostream>

int main() {
    std::cout << "Pune";
    std::cout << " -> Mumbai";
    std::cout << " -> Goa\n";
}
`,
  'clean-up': prog`
#include <iostream>

int main() {
    // std::cout << "test 123\n";
    std::cout << "1. Mumbai\n";
    std::cout << "2. Nashik\n";
    std::cout << "3. Nagpur\n";
}
`,
  program: prog`
#include <iostream>

int main() {
    std::cout << "if rain:\n";
    std::cout << "\tprint(\"Take an umbrella\")\n";
    std::cout << "print(\"Go\")\n";
}
`,
}
export default solutions
