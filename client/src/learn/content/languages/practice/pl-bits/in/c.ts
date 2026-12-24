import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'both-free': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads a and b.
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`&` works on bits, `&&` on true and false. C takes both here, so look twice.',
    },
    press: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads lamps.
    int lamps;
    if (scanf("%d", &lamps) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`lamps ^= 4;` changes the variable in place. Two presses, and all is as before.',
    },
    boxes: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads n and k.
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`n >> k` and `n & (box - 1)` give the same two numbers, for `n` from 0 up.',
    },
    'red-blue': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads colour.
    int colour;
    if (scanf("%d", &colour) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'Colours are easier to read in hex: `printf("%06X\\n", colour);`, `0xFF` for 255.',
    },
  },
}
export default pack
