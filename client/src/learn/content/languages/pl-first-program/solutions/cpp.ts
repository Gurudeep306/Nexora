import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
#include <iostream>

int main() {
    std::cout << "I can code\n";
    std::cout << "This is my first program\n";
}
`,
  board: prog`
#include <iostream>

int main() {
    std::cout << "Train 12951\n";
    std::cout << "Mumbai to Delhi\n";
    std::cout << "Platform 3\n";
}
`,
  'marks-table': prog`
#include <iostream>

int main() {
    std::cout << "Name\tMarks\n";
    std::cout << "Asha\t92\n";
    std::cout << "Result: \"pass\"\n";
}
`,
  quiet: prog`
#include <iostream>

int main() {
    std::cout << "Marks saved\n";
    // std::cout << "debug: step 2\n";
    std::cout << "Goodbye\n";
}
`,
  'fix-change': prog`
#include <iostream>

int main() {
    std::cout << "Change: " << 100 - (30 + 20) << "\n";
}
`,
}
export default solutions
