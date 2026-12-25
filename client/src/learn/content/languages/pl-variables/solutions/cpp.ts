import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
#include <iostream>

int main() {
    // This part reads apples.
    int apples;
    std::cin >> apples;

    std::cout << apples << "\n";
    apples = apples + 5;
    std::cout << apples << "\n";
}
`,
  rotate: prog`
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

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
    // This part reads price.
    double price;
    std::cin >> price;

    double higher = price + 0.5;
    std::cout << higher << "\n";
}
`,
  'bigger-bus': prog`
#include <iostream>

int main() {
    const int SEATS = 50;
    // This part reads buses.
    int buses;
    std::cin >> buses;

    std::cout << SEATS << "\n";
    std::cout << SEATS * 2 << "\n";
    std::cout << SEATS * buses << "\n";
}
`,
  room: prog`
#include <iostream>

int main() {
    // This part reads length and width.
    int length, width;
    std::cin >> length >> width;

    std::cout << length * width << "\n";
    std::cout << 2 * (length + width) << "\n";
}
`,
}
export default solutions
