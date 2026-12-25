import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'price-tag': {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char item[50];
    if (!fgets(item, sizeof item, stdin)) return 1;
    item[strcspn(item, "\n")] = '\0';

    // your code here
    return 0;
}
`,
      idiom: '`fgets` first and `scanf` after it is the easy order. The other way round, a line end is left behind.',
    },
    date: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // your code here
    return 0;
}
`,
      idiom: '`%02d` fills up with a 0: 5 is printed as `05`.',
    },
    plates: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // your code here
    return 0;
}
`,
      idiom: '`%lf` reads a `double`, but `%f` prints it. Mixing them up is a classic slip in C.',
    },
    tickets: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // your code here
    return 0;
}
`,
      idiom: 'The space in front of `%49[^\\n]` skips the line end that is still waiting.',
    },
  },
}
export default pack
