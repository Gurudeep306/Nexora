import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    pool: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads hour.
    int hour;
    if (scanf("%d", &hour) != 1) return 1;

    bool open = false;   // change this
    puts(open ? "yes" : "no");
    return 0;
}
`,
      idiom: '`&&` goes before `||`, but GCC asks for the brackets. Readers are glad too.',
    },
    ride: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads height, age and parent.
    int height, age, parent;
    if (scanf("%d %d %d", &height, &age, &parent) != 3) return 1;

    bool may = false;   // change this
    puts(may ? "yes" : "no");
    return 0;
}
`,
      idiom: '`parent` alone would do as well: any number but 0 is true in C.',
    },
    sweets: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads sweets and children.
    int sweets, children;
    if (scanf("%d %d", &sweets, &children) != 2) return 1;

    bool fair = false;   // change this
    puts(fair ? "yes" : "no");
    return 0;
}
`,
      idiom: '`n % k == 0` is how programs ask "does k divide n?". The guard comes first, always.',
    },
    meetings: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads start1, end1, start2 and end2.
    int start1, end1, start2, end2;
    if (scanf("%d %d %d %d", &start1, &end1, &start2, &end2) != 4) return 1;

    bool overlap = false;   // change this
    puts(overlap ? "yes" : "no");
    return 0;
}
`,
      idiom: 'C programs keep such a test in a small function: `bool overlap(int s1, int e1, int s2, int e2)`.',
    },
  },
}
export default pack
