import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
#include <iostream>

int main() {
    // This part reads a and b.
    int a, b;
    std::cin >> a >> b;

    std::cout << (a & b) << "\n";
}
`,
  press: prog`
#include <iostream>

int main() {
    // This part reads lamps.
    int lamps;
    std::cin >> lamps;

    std::cout << (lamps ^ 4) << "\n";
}
`,
  boxes: prog`
#include <iostream>

int main() {
    // This part reads n and k.
    int n, k;
    std::cin >> n >> k;

    int box = 1 << k;
    std::cout << n / box << " " << n % box << "\n";
}
`,
  'red-blue': prog`
#include <iostream>

int main() {
    // This part reads colour.
    int colour;
    std::cin >> colour;

    int red = colour >> 16 & 255;
    int green = colour >> 8 & 255;
    int blue = colour & 255;
    std::cout << (blue << 16 | green << 8 | red) << "\n";
}
`,
}
export default solutions
