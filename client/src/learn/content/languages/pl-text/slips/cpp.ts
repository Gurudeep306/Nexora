import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

const slips: PackSlips = {
  twice: {
    code: prog`
#include <iostream>

int main() {
    // This part reads d.
    char d;
    std::cin >> d;

    std::cout << 2 * d << "\n";
}
`,
    once: prog`
#include <iostream>

int main() {
    // This part reads d.
    char d;
    std::cin >> d;

    std::cout << d - '0' << "\n";
}
`,
  },
  room: {
    used: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    int left = static_cast<int>(s.size());
    std::cout << s << " " << left << "\n";
}
`,
    below: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    int left = static_cast<int>(s.size()) - 20;
    std::cout << s << " " << left << "\n";
}
`,
  },
  quoted: {
    bare: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name.
    std::string name;
    std::getline(std::cin, name);

    std::cout << "C:\\" << name << "\n";
}
`,
    joined: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name.
    std::string name;
    std::getline(std::cin, name);

    std::cout << "\"C:" << name << "\"\n";
}
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name, right and total.
    std::string name;
    int right, total;
    std::cin >> name >> right >> total;

    std::cout << name << "scored" << right << "of" << total << "\n";
}
`,
    swapped: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads name, right and total.
    std::string name;
    int right, total;
    std::cin >> name >> right >> total;

    std::cout << name << " scored " << total << " of " << right << "\n";
}
`,
  },
  hat: {
    kept: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    std::cout << "h" << s << "\n";
}
`,
    second: prog`
#include <iostream>
#include <string>

int main() {
    // This part reads s.
    std::string s;
    std::getline(std::cin, s);

    s[1] = 'h';
    std::cout << s << "\n";
}
`,
  },
}
export default slips
