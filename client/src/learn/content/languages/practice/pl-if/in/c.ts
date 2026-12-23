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
      idiom: 'Two borders instead of one keep a pump from switching on and off all day.',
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
      idiom: 'Do the sum once, give it a name, then ask about it. That beats a chain of hours and minutes.',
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
