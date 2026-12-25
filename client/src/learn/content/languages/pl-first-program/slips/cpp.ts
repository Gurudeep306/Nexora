import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
#include <iostream>

int main() {
    std::cout << "I can code\n";
    std::cout << "I can code\n";
}
`,
    replaced: prog`
#include <iostream>

int main() {
    std::cout << "This is my first program\n";
}
`,
  },
  board: {
    'one-line': prog`
#include <iostream>

int main() {
    std::cout << "Train 12951 Mumbai to Delhi Platform 3\n";
}
`,
    small: prog`
#include <iostream>

int main() {
    std::cout << "train 12951\n";
    std::cout << "mumbai to delhi\n";
    std::cout << "platform 3\n";
}
`,
  },
  'marks-table': {
    spaces: prog`
#include <iostream>

int main() {
    std::cout << "Name    Marks\n";
    std::cout << "Asha    92\n";
    std::cout << "Result: \"pass\"\n";
}
`,
    'no-quotes': prog`
#include <iostream>

int main() {
    std::cout << "Name\tMarks\n";
    std::cout << "Asha\t92\n";
    std::cout << "Result: pass\n";
}
`,
  },
  quiet: {
    'too-much': prog`
#include <iostream>

int main() {
    std::cout << "Marks saved\n";
    // std::cout << "debug: step 2\n";
    // std::cout << "Goodbye\n";
}
`,
    inside: prog`
#include <iostream>

int main() {
    std::cout << "Marks saved\n";
    std::cout << "// debug: step 2\n";
    std::cout << "Goodbye\n";
}
`,
  },
  'fix-change': {
    'same-order': prog`
#include <iostream>

int main() {
    // This part reads paid, first and second.
    int paid, first, second;
    std::cin >> paid >> first >> second;

    std::cout << "Change: " << (paid - first) + second << "\n";
}
`,
    one: prog`
#include <iostream>

int main() {
    // This part reads paid, first and second.
    int paid, first, second;
    std::cin >> paid >> first >> second;

    std::cout << "Change: " << paid - first << "\n";
}
`,
  },
}
export default slips
