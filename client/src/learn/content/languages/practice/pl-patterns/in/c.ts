import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'number-rows': {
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
      idiom: 'Two loops are the real thing in C. The row variable is free to use inside.',
    },
    cross: {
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
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads sold.
    int sold[100];
    int n = 0;
    while (n < 100 && scanf("%d", &sold[n]) == 1) n++;

    // your code here
    return 0;
}
`,
      idiom: '`printf("%.*s\\n", books, "**********")` prints as many characters as you say, up to ten here.',
    },
    calendar: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads first and days.
    int first, days;
    if (scanf("%d %d", &first, &days) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`printf("%*s", 3 * (first - 1), "")` prints all the empty places at once.',
    },
  },
}
export default pack
