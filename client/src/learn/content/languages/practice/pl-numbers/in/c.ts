import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    clock: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads hour and passed.
    int hour, passed;
    if (scanf("%d %d", &hour, &passed) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`% 24` for hours, `% 7` for weekdays, `% 60` for minutes: anything that goes round.',
    },
    sale: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and percent.
    double price, percent;
    if (scanf("%lf %lf", &price, &percent) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'Shops keep prices as whole paise in an `int`, so nothing is lost in decimals.',
    },
    speed: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads km, hours and minutes.
    int km, hours, minutes;
    if (scanf("%d %d %d", &km, &hours, &minutes) != 3) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'One decimal in a sum makes all of it decimal: `60.0`, not `60`.',
    },
    'night-train': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads h1, m1, h2 and m2.
    int h1, m1, h2, m2;
    if (scanf("%d %d %d %d", &h1, &m1, &h2, &m2) != 4) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'Put times into one small unit, do the sum, and turn it back only to print.',
    },
  },
}
export default pack
