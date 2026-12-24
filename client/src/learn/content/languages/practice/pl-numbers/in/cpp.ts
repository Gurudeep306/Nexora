import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    clock: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads hour and passed.
    int hour, passed;
    std::cin >> hour >> passed;

    // your code here
}
`,
      idiom: '`% 24` for hours, `% 7` for weekdays, `% 60` for minutes: anything that goes round.',
    },
    sale: {
      starter: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads price and percent.
    double price, percent;
    std::cin >> price >> percent;

    // your code here
}
`,
      idiom: 'In C++20 `std::format("{:.2f}", x)` does it in one piece.',
    },
    speed: {
      starter: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads km, hours and minutes.
    int km, hours, minutes;
    std::cin >> km >> hours >> minutes;

    // your code here
}
`,
      idiom: 'One decimal in a sum makes all of it decimal: `60.0`, not `60`.',
    },
    'night-train': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads h1, m1, h2 and m2.
    int h1, m1, h2, m2;
    std::cin >> h1 >> m1 >> h2 >> m2;

    // your code here
}
`,
      idiom: "`std::chrono` keeps hours and minutes apart by type, so they can't be mixed up.",
    },
  },
}
export default pack
