import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
#include <iostream>
#include <string>

int main() {
    std::string city;
    std::getline(std::cin, city);
    std::cout << "Welcome to " << city << "!\n";
}
`,
  surname: prog`
#include <iostream>
#include <string>

int main() {
    std::string first;
    std::getline(std::cin, first);
    std::string last;
    std::getline(std::cin, last);
    std::cout << last << ", " << first << "\n";
}
`,
  area: prog`
#include <iostream>

int main() {
    int width, height;
    std::cin >> width >> height;
    std::cout << width * height << "\n";
}
`,
  column: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads a, b and c.
    int a, b, c;
    std::cin >> a >> b >> c;

    std::cout << std::setw(5) << a << "\n";
    std::cout << std::setw(5) << b << "\n";
    std::cout << std::setw(5) << c << "\n";
}
`,
  three: prog`
#include <iostream>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    long long a, b, c;
    std::cin >> a >> b >> c;
    std::cout << a + b + c << "\n";
}
`,
}
export default solutions
