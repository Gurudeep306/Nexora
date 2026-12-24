import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    pump: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads level.
    int level;
    std::cin >> level;

    // your code here
}
`,
      idiom: 'Give the borders names: `constexpr int low = 20;` and `constexpr int high = 90;`.',
    },
    month: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads month.
    int month;
    std::cin >> month;

    // your code here
}
`,
      idiom: 'A `switch` can group them: `case 4: case 6: case 9: case 11:`.',
    },
    'last-bus': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads hour and minute.
    int hour, minute;
    std::cin >> hour >> minute;

    // your code here
}
`,
      idiom: '`std::chrono` knows times: `21h + 30min` is real C++.',
    },
    'ride-home': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads km.
    int km;
    std::cin >> km;

    // your code here
}
`,
      idiom: '`50 + 12 * std::max(0, km - 4)` works out the taxi without an `if`.',
    },
  },
}
export default pack
