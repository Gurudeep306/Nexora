import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    hills: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads road. Its length is n.
    int road[100];
    int n = 0;
    while (n < 100 && scanf("%d", &road[n]) == 1) n++;

    int hills = 0;
    // your code here
    printf("%d\n", hills);
    return 0;
}
`,
      idiom: '`i + 1 < n` says the same as `i < n - 1`, and shows which place you are about to read.',
    },
    'slot-in': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads child and line. Its length is n, and there is room for 101.
    int child, line[101];
    int n = 0;
    if (scanf("%d", &child) != 1) return 1;
    while (n < 100 && scanf("%d", &line[n]) == 1) n++;

    // your code here
    for (int i = 0; i < n; i++) printf("%d ", line[i]);
    printf("\n");
    return 0;
}
`,
      idiom: 'The copying starts at the back. From the front, every item would be written over before it is moved.',
    },
    counter: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads digits. There are n of them, and there is room for one more.
    int digits[101];
    int n = 0;
    while (n < 100 && scanf("%d", &digits[n]) == 1) n++;

    // your code here
    for (int k = 0; k < n; k++) printf("%d ", digits[k]);
    printf("\n");
    return 0;
}
`,
      idiom: 'The test `i >= 0` stands first: `&&` stops there, and `digits[-1]` is never read.',
    },
    'fair-cut': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads pieces. There are n of them.
    int pieces[100];
    int n = 0;
    while (n < 100 && scanf("%d", &pieces[n]) == 1) n++;

    int cut = 0;    // your code here
    if (cut > 0) printf("%d\n", cut);
    else printf("none\n");
    return 0;
}
`,
      idiom: '`total - left` spares a second loop: one walk for the sum, one for the cut.',
    },
  },
}
export default pack
