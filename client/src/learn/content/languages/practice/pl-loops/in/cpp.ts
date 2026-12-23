import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'digits-back': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads n.
    int n;
    std::cin >> n;

    // your code here
}
`,
      idiom: '`do { … } while (n > 0);` tests at the end, so the two lines are written once.',
    },
    rain: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads rain.
    std::vector<int> rain;
    for (int x; std::cin >> x; ) rain.push_back(x);

    // your code here
}
`,
      idiom: 'The library has `std::accumulate` for the sum and `std::count_if` for the count.',
    },
    over: {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads balls.
    std::vector<int> balls;
    for (int x; std::cin >> x; ) balls.push_back(x);

    // your code here
}
`,
      idiom: 'A number that means something else, like -1 here, is called a sentinel. Test for it first.',
    },
    'runner-up': {
      starter: prog`
#include <iostream>
#include <vector>

int main() {
    // This part reads scores.
    std::vector<int> scores;
    for (int x; std::cin >> x; ) scores.push_back(x);

    // your code here
}
`,
      idiom: '`std::set<int>` keeps every score once and in order. Then it is the last but one.',
    },
  },
}
export default pack
