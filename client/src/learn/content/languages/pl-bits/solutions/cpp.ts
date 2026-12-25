import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
#include <iostream>

int main() {
    // This part reads today.
    int today;
    std::cin >> today;

    int code = 0b100101;
    std::cout << code + today << "\n";
}
`,
  changed: prog`
#include <iostream>

int main() {
    // This part reads before and after.
    int before, after;
    std::cin >> before >> after;

    std::cout << (before ^ after) << "\n";
}
`,
  power: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << (1 << n) << "\n";
}
`,
  'switch-off': prog`
#include <iostream>

int main() {
    // This part reads lights.
    int lights;
    std::cin >> lights;

    std::cout << (lights & ~8) << "\n";
}
`,
  pack: prog`
#include <iostream>

int main() {
    // This part reads r, g and b.
    int r, g, b;
    std::cin >> r >> g >> b;

    std::cout << ((r << 16) | (g << 8) | b) << "\n";
}
`,
}
export default solutions
