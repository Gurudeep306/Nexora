import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
#include <iostream>

int main() {
    // This part reads d.
    char d;
    std::cin >> d;

    std::cout << (d - '0') * 2 << "\n";
}
`,
  room: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    int left = 20 - static_cast<int>(s.size());
    std::cout << s << " " << left << "\n";
}
`,
  quoted: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name.
    std::string name;
    std::getline(std::cin, name);

    std::cout << "\"C:\\" << name << "\"\n";
}
`,
  report: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name, right and total.
    std::string name;
    int right, total;
    std::cin >> name >> right >> total;

    std::cout << name << " scored " << right << " of " << total << "\n";
}
`,
  hat: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    s[0] = 'h';
    std::cout << s << "\n";
}
`,
}
export default solutions
