import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
#include <iostream>

int main() {
    // This part reads hour.
    int hour;
    std::cin >> hour;

    bool open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);
    std::cout << (open ? "yes" : "no") << "\n";
}
`,
  ride: prog`
#include <iostream>

int main() {
    // This part reads height, age and parent.
    int height, age, parent;
    std::cin >> height >> age >> parent;

    bool may = (height >= 120 || parent == 1) && age >= 4;
    std::cout << (may ? "yes" : "no") << "\n";
}
`,
  sweets: prog`
#include <iostream>

int main() {
    // This part reads sweets and children.
    int sweets, children;
    std::cin >> sweets >> children;

    bool fair = children > 0 && sweets % children == 0;
    std::cout << (fair ? "yes" : "no") << "\n";
}
`,
  meetings: prog`
#include <iostream>

int main() {
    // This part reads start1, end1, start2 and end2.
    int start1, end1, start2, end2;
    std::cin >> start1 >> end1 >> start2 >> end2;

    bool overlap = start1 < end2 && start2 < end1;
    std::cout << (overlap ? "yes" : "no") << "\n";
}
`,
}
export default solutions
