import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
#include <iostream>

int main() {
    int apples = 7;
    std::cout << apples << "\n";
    apples = apples + 5;
    std::cout << apples << "\n";
}
`,
  rotate: prog`
#include <iostream>

int main() {
    int a = 1;
    int b = 2;
    int c = 3;
    int temp = a;
    a = b;
    b = c;
    c = temp;
    std::cout << a << " " << b << " " << c << "\n";
}
`,
  'half-rupee': prog`
#include <iostream>

int main() {
    double price = 99.5;
    std::cout << price << "\n";
}
`,
  'bigger-bus': prog`
#include <iostream>

int main() {
    const int SEATS = 50;
    std::cout << SEATS << "\n";
    std::cout << SEATS * 2 << "\n";
    std::cout << SEATS * 7 << "\n";
}
`,
  room: prog`
#include <iostream>

int main() {
    int length = 12;
    int width = 5;
    std::cout << length * width << "\n";
    std::cout << 2 * (length + width) << "\n";
}
`,
}
export default solutions
