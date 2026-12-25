import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    pump: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads level.
    int level;
    if (scanf("%d", &level) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'Give the borders names at the top: `#define LOW 20` and `#define HIGH 90`.',
    },
    month: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads month.
    int month;
    if (scanf("%d", &month) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'A `switch` can group them: `case 4: case 6: case 9: case 11:`.',
    },
    'last-bus': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads hour and minute.
    int hour, minute;
    if (scanf("%d %d", &hour, &minute) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`#define MINUTES(h, m) ((h) * 60 + (m))` is seen in older code. A small function is safer.',
    },
    'ride-home': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads km.
    int km;
    if (scanf("%d", &km) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`auto` is a reserved word in C, so the variable is called `auto_price`.',
    },
  },
}
export default pack
