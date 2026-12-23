import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

const slips: PackSlips = {
  welcome: {
    space: prog`
#include <iostream>
#include <string>

int main() {
    std::string city;
    std::getline(std::cin, city);
    std::cout << "Welcome to" << city << "!\n";
}
`,
    word: prog`
#include <iostream>
#include <string>

int main() {
    std::string city;
    std::getline(std::cin, city);
    std::cout << "Welcome to city!\n";
}
`,
    loose: swap(solutions.welcome, ['"!\\n"', '" !\\n"']),
  },
  surname: {
    order: prog`
#include <iostream>
#include <string>

int main() {
    std::string first;
    std::getline(std::cin, first);
    std::string last;
    std::getline(std::cin, last);
    std::cout << first << ", " << last << "\n";
}
`,
    comma: prog`
#include <iostream>
#include <string>

int main() {
    std::string first;
    std::getline(std::cin, first);
    std::string last;
    std::getline(std::cin, last);
    std::cout << last << " , " << first << "\n";
}
`,
    tight: swap(solutions.surname, ['", "', '","']),
  },
  area: {
    sum: prog`
#include <iostream>

int main() {
    int width, height;
    std::cin >> width >> height;
    std::cout << width + height << "\n";
}
`,
    square: prog`
#include <iostream>

int main() {
    int width, height;
    std::cin >> width >> height;
    std::cout << width * width << "\n";
}
`,
  },
  column: {
    narrow: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    std::cout << std::setw(4) << a << "\n";
    std::cout << std::setw(4) << b << "\n";
    std::cout << std::setw(4) << c << "\n";
}
`,
    left: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    std::cout << std::left << std::setw(5) << a << "\n";
    std::cout << std::left << std::setw(5) << b << "\n";
    std::cout << std::left << std::setw(5) << c << "\n";
}
`,
  },
  three: {
    two: prog`
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    long long a, b, c;
    std::cin >> a >> b >> c;
    std::cout << a + b << "\n";
}
`,
    average: prog`
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    long long a, b, c;
    std::cin >> a >> b >> c;
    std::cout << (a + b + c) / 3 << "\n";
}
`,
    small: swap(solutions.three, ['    std::cout << a + b + c', '    int sum = static_cast<int>(a + b + c);\n    std::cout << sum']),
  },
}
export default slips
