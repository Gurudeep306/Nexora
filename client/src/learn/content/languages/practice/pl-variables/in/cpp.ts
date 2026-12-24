import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    bus: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads people, off and on.
    int people, off, on;
    std::cin >> people >> off >> on;

    // your code here
}
`,
      idiom: '`people -= off;` and `people += on;` say the same with less typing.',
    },
    delivery: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads price.
    int price;
    std::cin >> price;

    // your code here
}
`,
      idiom: '`constexpr int delivery = 40;` is common: its value is known before the program runs.',
    },
    six: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads runs and wickets.
    int runs, wickets;
    std::cin >> runs >> wickets;

    std::cout << "Score: " << runs << "/" << wickets << "\n";
}
`,
      idiom: '`runs += 6;` is the short form that everyone writes.',
    },
    'last-two': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads a and b.
    int a, b;
    std::cin >> a >> b;

    // your code here
}
`,
      idiom: 'Lines that repeat three times are waiting for a loop. That stop comes soon.',
    },
  },
}
export default pack
