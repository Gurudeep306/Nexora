import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'last-empty': {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads customers.
    std::vector<int> customers;
    for (int x; std::cin >> x; ) customers.push_back(x);

    // your code here
}
`,
      idiom: 'Make a name just outside the loop that needs it, and not one block further out.',
    },
    cinema: {
      starter: prog`
#include <iostream>
#include <vector>

int inside = 0;

void enter() {
    // your code here
}

void leave() {
    // your code here
}

int main() {
    // This part reads moves.
    std::vector<int> moves;
    for (int x; std::cin >> x; ) moves.push_back(x);

    for (int move : moves) {
        if (move == 1) {
            enter();
        } else {
            leave();
        }
    }
    std::cout << inside << "\n";
}
`,
      idiom: 'Two functions that share data are the start of a class: the counter and its functions in one place.',
    },
    'best-week': {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads weeks and km.
    int weeks;
    std::cin >> weeks;
    std::vector<int> km;
    for (int x; std::cin >> x; ) km.push_back(x);

    // your code here
}
`,
      idiom: "Make each name in the smallest block that needs it. Then `sum` can't carry anything over.",
    },
    bell: {
      starter: prog`
#include <iostream>
#include <vector>

bool ring(int now) {
    return now >= 0;   // your code here
}

int main() {
    // This part reads presses.
    std::vector<int> presses;
    for (int x; std::cin >> x; ) presses.push_back(x);

    int rings = 0;
    for (int now : presses) {
        if (ring(now)) {
            rings++;
        }
    }
    std::cout << rings << "\n";
}
`,
      idiom: '`static int last = -5;` inside the function keeps it alive, and nobody else can touch it.',
    },
  },
}
export default pack
