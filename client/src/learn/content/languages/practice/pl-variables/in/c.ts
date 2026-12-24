import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    bus: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads people, off and on.
    int people, off, on;
    if (scanf("%d %d %d", &people, &off, &on) != 3) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`people -= off;` and `people += on;` say the same with less typing.',
    },
    delivery: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads price.
    int price;
    if (scanf("%d", &price) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'You will also see `#define DELIVERY 40`. A `const` has a type, so the compiler can check it.',
    },
    six: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads runs and wickets.
    int runs, wickets;
    if (scanf("%d %d", &runs, &wickets) != 2) return 1;

    printf("Score: %d/%d\n", runs, wickets);
    return 0;
}
`,
      idiom: '`runs += 6;` is the short form that everyone writes.',
    },
    'last-two': {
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
      idiom: 'Lines that repeat three times are waiting for a loop. That stop comes soon.',
    },
  },
}
export default pack
