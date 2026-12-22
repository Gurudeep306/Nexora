import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
#include <iostream>

int main() {
    int lamps = 0b100101;
    std::cout << lamps << "\n";
}
`,
  changed: prog`
#include <iostream>

int main() {
    int before = 29;
    int after = 23;
    std::cout << (before ^ after) << "\n";
}
`,
  power: prog`
#include <iostream>

int main() {
    std::cout << (1 << 10) << "\n";
}
`,
  'switch-off': prog`
#include <iostream>

int main() {
    int lights = 13;
    std::cout << (lights & ~8) << "\n";
}
`,
  pack: prog`
#include <iostream>

int main() {
    int r = 255;
    int g = 136;
    int b = 0;
    std::cout << ((r << 16) | (g << 8) | b) << "\n";
}
`,
}
export default solutions
