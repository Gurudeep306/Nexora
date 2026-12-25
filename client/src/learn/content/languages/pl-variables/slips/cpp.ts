import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

const slips: PackSlips = {
  apples: {
    replace: prog`
#include <iostream>

int main() {
    // This part reads apples.
    int apples;
    std::cin >> apples;

    std::cout << apples << "\n";
    apples = 5;
    std::cout << apples << "\n";
}
`,
    early: prog`
#include <iostream>

int main() {
    // This part reads apples.
    int apples;
    std::cin >> apples;

    apples = apples + 5;
    std::cout << apples << "\n";
    std::cout << apples << "\n";
}
`,
    lost: prog`
#include <iostream>

int main() {
    // This part reads apples.
    int apples;
    std::cin >> apples;

    std::cout << apples << "\n";
    apples + 5;
    std::cout << apples << "\n";
}
`,
    'one-line': swap(solutions.apples, ['    std::cout << apples << "\\n";\n    apples = ', '    apples = ']),
  },
  rotate: {
    lost: prog`
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    a = b;
    b = c;
    c = a;
    std::cout << a << " " << b << " " << c << "\n";
}
`,
    right: prog`
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    int temp = c;
    c = b;
    b = a;
    a = temp;
    std::cout << a << " " << b << " " << c << "\n";
}
`,
    ends: swap(solutions.rotate, ['    a = b;\n    b = c;\n', '    a = c;\n']),
  },
  'half-rupee': {
    half: prog`
#include <iostream>

int main() {
    // This part reads price.
    double price;
    std::cin >> price;

    double higher = price / 2;
    std::cout << higher << "\n";
}
`,
    alone: prog`
#include <iostream>

int main() {
    // This part reads price.
    double price;
    std::cin >> price;

    double higher = 0.5;
    std::cout << higher << "\n";
}
`,
    whole: prog`
#include <iostream>

int main() {
    // This part reads price.
    double price;
    std::cin >> price;

    int higher = price + 0.5;
    std::cout << higher << "\n";
}
`,
  },
  'bigger-bus': {
    first: prog`
#include <iostream>

int main() {
    const int SEATS = 40;
    // This part reads buses.
    int buses;
    std::cin >> buses;

    std::cout << 50 << "\n";
    std::cout << SEATS * 2 << "\n";
    std::cout << SEATS * buses << "\n";
}
`,
    last: prog`
#include <iostream>

int main() {
    const int SEATS = 40;
    // This part reads buses.
    int buses;
    std::cin >> buses;

    std::cout << SEATS << "\n";
    std::cout << SEATS * 2 << "\n";
    std::cout << 50 * buses << "\n";
}
`,
  },
  room: {
    length: prog`
#include <iostream>

int main() {
    // This part reads length and width.
    int length, width;
    std::cin >> length >> width;

    std::cout << length * width << "\n";
    std::cout << 2 * length + width << "\n";
}
`,
    two: prog`
#include <iostream>

int main() {
    // This part reads length and width.
    int length, width;
    std::cin >> length >> width;

    std::cout << length * width << "\n";
    std::cout << length + width << "\n";
}
`,
  },
}
export default slips
