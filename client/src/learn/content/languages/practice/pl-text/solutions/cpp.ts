import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads first and last.
    std::string first, last;
    std::cin >> first >> last;

    std::cout << first[0] << ". " << last[0] << ".\n";
}
`,
  seat: prog`
#include <iostream>

int main() {
    // This part reads row and seat.
    int row, seat;
    std::cin >> row >> seat;

    char letter = 'A' + row - 1;
    std::cout << letter << seat << "\n";
}
`,
  'check-digit': prog`
#include <iostream>
#include <string>

int main() {
    // This part reads code.
    std::string code;
    std::cin >> code;

    int sum = (code[0] - '0') + (code[1] - '0') + (code[2] - '0');
    std::cout << sum % 10 << "\n";
}
`,
  hidden: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads code.
    std::string code;
    std::cin >> code;

    int n = code.length();
    std::cout << code[0] << code[1] << "***" << code[n - 2] << code[n - 1] << "\n";
}
`,
}
export default solutions
