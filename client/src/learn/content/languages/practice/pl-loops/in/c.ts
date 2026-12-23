import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'digits-back': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`do { … } while (n > 0);` tests at the end, so the two lines are written once.',
    },
    rain: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads rain.
    int rain[100];
    int n = 0;
    while (n < 100 && scanf("%d", &rain[n]) == 1) n++;

    // your code here
    return 0;
}
`,
      idiom: 'One loop is enough for both. In C you keep the sum and the count yourself.',
    },
    over: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads balls.
    int balls[100];
    int n = 0;
    while (n < 100 && scanf("%d", &balls[n]) == 1) n++;

    // your code here
    return 0;
}
`,
      idiom: 'A number that means something else, like -1 here, is called a sentinel. Test for it first.',
    },
    'runner-up': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads scores.
    int scores[100];
    int n = 0;
    while (n < 100 && scanf("%d", &scores[n]) == 1) n++;

    // your code here
    return 0;
}
`,
      idiom: 'One loop can do both: a new highest pushes the old one down to second.',
    },
  },
}
export default pack
