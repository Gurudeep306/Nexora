import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/cpp'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
#include <iostream>

int main() {
    // This part reads today.
    int today;
    std::cin >> today;

    int code = 100101;
    std::cout << today + code << "\n";
}
`,
    reversed: prog`
#include <iostream>

int main() {
    // This part reads today.
    int today;
    std::cin >> today;

    int code = 0b101001;
    std::cout << code + today << "\n";
}
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
#include <iostream>

int main() {
    // This part reads before and after.
    int before, after;
    std::cin >> before >> after;

    std::cout << (before | after) << "\n";
}
`,
    minus: prog`
#include <iostream>

int main() {
    // This part reads before and after.
    int before, after;
    std::cin >> before >> after;

    std::cout << before - after << "\n";
}
`,
  },
  power: {
    two: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << (2 << n) << "\n";
}
`,
    turned: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    std::cout << (n << 1) << "\n";
}
`,
  },
  'switch-off': {
    ask: prog`
#include <iostream>

int main() {
    // This part reads lights.
    int lights;
    std::cin >> lights;

    std::cout << (lights & 8) << "\n";
}
`,
    minus: prog`
#include <iostream>

int main() {
    // This part reads lights.
    int lights;
    std::cin >> lights;

    std::cout << lights - 8 << "\n";
}
`,
    on: prog`
#include <iostream>

int main() {
    // This part reads lights.
    int lights;
    std::cin >> lights;

    std::cout << (lights | 8) << "\n";
}
`,
    turn: swap(solutions['switch-off'], ['& ~8', '^ 8']),
  },
  pack: {
    mirrored: prog`
#include <iostream>

int main() {
    // This part reads r, g and b.
    int r, g, b;
    std::cin >> r >> g >> b;

    std::cout << ((b << 16) | (g << 8) | r) << "\n";
}
`,
    narrow: prog`
#include <iostream>

int main() {
    // This part reads r, g and b.
    int r, g, b;
    std::cin >> r >> g >> b;

    std::cout << ((r << 8) | (g << 4) | b) << "\n";
}
`,
  },
}
export default slips
