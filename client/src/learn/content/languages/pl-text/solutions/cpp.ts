import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
#include <iostream>

int main() {
    char d = '7';
    std::cout << (d - '0') * 2 << "\n";
}
`,
  room: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "नमस्ते";
    int left = 20 - static_cast<int>(s.size());
    std::cout << s << " " << left << "\n";
}
`,
  quoted: prog`
#include <iostream>

int main() {
    std::cout << "\"C:\\temp\"" << "\n";
}
`,
  report: prog`
#include <iostream>
#include <string>

int main() {
    std::string name = "Asha";
    int right = 37;
    int total = 40;
    std::cout << name << " scored " << right << " of " << total << "\n";
}
`,
  cut: prog`
#include <iostream>
#include <string>

int main() {
    std::string s = "cat";
    s[1] = 'u';
    std::cout << s << "\n";
}
`,
}
export default solutions
