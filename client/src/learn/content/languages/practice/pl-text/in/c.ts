import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    initials: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads first and last.
    char first[50], last[50];
    if (scanf("%49s %49s", first, last) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`%c` prints one character, `%s` a whole text.',
    },
    seat: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads row and seat.
    int row, seat;
    if (scanf("%d %d", &row, &seat) != 2) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`%c` turns a number into its character while printing.',
    },
    'check-digit': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads code.
    char code[50];
    if (scanf("%49s", code) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: "`- '0'` turns a digit into its value. You will see it in most C programs that read text.",
    },
    hidden: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads code.
    char code[50];
    if (scanf("%49s", code) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: '`%.2s***%s` does it too: at most two characters of `code`, then all from `code + n - 2`.',
    },
  },
}
export default pack
