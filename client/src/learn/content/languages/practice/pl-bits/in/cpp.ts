import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'both-free': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads a and b.
    int a, b;
    std::cin >> a >> b;

    // your code here
}
`,
      idiom: 'The brackets are needed: without them `<<` would come first.',
    },
    press: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads lamps.
    int lamps;
    std::cin >> lamps;

    // your code here
}
`,
      idiom: '`lamps ^= 4;` changes the variable in place. A `std::bitset` even has `flip(2)`.',
    },
    boxes: {
      starter: prog`
#include <iostream>

int main() {
    // This part reads n and k.
    int n, k;
    std::cin >> n >> k;

    // your code here
}
`,
      idiom: '`n >> k` and `n & (box - 1)` give the same two numbers, for `n` from 0 up.',
    },
    'red-blue': {
      starter: prog`
#include <iostream>

int main() {
    // This part reads colour.
    int colour;
    std::cin >> colour;

    // your code here
}
`,
      idiom: 'Colours are easier to read in hex: `std::cout << std::hex << colour`, `0xFF` for 255.',
    },
  },
}
export default pack
