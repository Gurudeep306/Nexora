import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'number-rows': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    // your code here
}
`,
      idiom: "`std::string(r, '0' + r)` makes the row in one step, up to row 9.",
    },
    cross: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    // your code here
}
`,
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads sold.
    std::vector<int> sold;
    for (int x; std::cin >> x; ) sold.push_back(x);

    // your code here
}
`,
      idiom: "`std::string(books, '*')` is a text of that many stars.",
    },
    calendar: {
      starter: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads first and days.
    int first, days;
    std::cin >> first >> days;

    // your code here
}
`,
      idiom: "`std::string(3 * (first - 1), ' ')` makes all the empty places at once.",
    },
  },
}
export default pack
