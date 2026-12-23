import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    pool: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads hour.
    int hour;
    std::cin >> hour;

    bool open = false;   // change this
    std::cout << (open ? "yes" : "no") << "\n";
}
`,
      idiom: '`&&` goes before `||`, but GCC asks for the brackets. Readers are glad too.',
    },
    ride: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads height, age and parent.
    int height, age, parent;
    std::cin >> height >> age >> parent;

    bool may = false;   // change this
    std::cout << (may ? "yes" : "no") << "\n";
}
`,
      idiom: '`parent` alone would do as well: any number but 0 is true in C++.',
    },
    sweets: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads sweets and children.
    int sweets, children;
    std::cin >> sweets >> children;

    bool fair = false;   // change this
    std::cout << (fair ? "yes" : "no") << "\n";
}
`,
      idiom: '`n % k == 0` is how programs ask "does k divide n?". The guard comes first, always.',
    },
    meetings: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads start1, end1, start2 and end2.
    int start1, end1, start2, end2;
    std::cin >> start1 >> end1 >> start2 >> end2;

    bool overlap = false;   // change this
    std::cout << (overlap ? "yes" : "no") << "\n";
}
`,
      idiom: 'This one line sits in every calendar app: each starts before the other ends.',
    },
  },
}
export default pack
