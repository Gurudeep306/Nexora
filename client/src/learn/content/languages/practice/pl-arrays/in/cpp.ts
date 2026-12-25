import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    hills: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads road.
    std::vector<int> road;
    for (int x; std::cin >> x; ) road.push_back(x);

    int hills = 0;
    // your code here
    std::cout << hills << "\n";
}
`,
      idiom: "`size()` can't go below 0: for an empty list, `size() - 1` is a huge number. `i + 1 < size()` is safe.",
    },
    'slot-in': {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads child and line.
    int child;
    std::cin >> child;
    std::vector<int> line;
    for (int x; std::cin >> x; ) line.push_back(x);

    // your code here
    for (int height : line) std::cout << height << " ";
    std::cout << "\n";
}
`,
      idiom: 'In a sorted list, `std::upper_bound` finds the place in a few steps, by halving.',
    },
    counter: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads digits.
    std::vector<int> digits;
    for (int x; std::cin >> x; ) digits.push_back(x);

    // your code here
    for (int digit : digits) std::cout << digit << " ";
    std::cout << "\n";
}
`,
      idiom: 'Keep `i` an `int` here. An unsigned index never gets below 0, so `i >= 0` would always be true.',
    },
    'fair-cut': {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads pieces.
    std::vector<int> pieces;
    for (int x; std::cin >> x; ) pieces.push_back(x);

    int cut = 0;    // your code here
    if (cut > 0) std::cout << cut << "\n";
    else std::cout << "none\n";
}
`,
      idiom: 'The first loop is `std::accumulate(pieces.begin(), pieces.end(), 0)`, from `<numeric>`.',
    },
  },
}
export default pack
