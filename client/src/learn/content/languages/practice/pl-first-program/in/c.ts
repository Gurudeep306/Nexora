import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    rangoli: {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("  *\n");
    // the other four lines
    return 0;
}
`,
      idiom: '`puts("  *");` prints a text and starts a new line by itself.',
    },
    'one-line': {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("Pune\n");
    printf(" -> Mumbai\n");
    printf(" -> Goa\n");
    return 0;
}
`,
      idiom: '`printf` never ends a line by itself, so programs often build one line from several calls.',
    },
    'clean-up': {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("3. Nagpur\n");
    printf("test 123\n");
    printf("1. Mumbai\n");
    printf("2. Nashik\n");
    return 0;
}
`,
      idiom: 'A line that is switched off is for a short while. Before the program is shared, it is deleted.',
    },
    program: {
      starter: prog`
#include <stdio.h>

int main(void) {
    printf("if rain:\n");
    // two more lines
    return 0;
}
`,
      idiom: 'C has no raw texts, so quotes inside a text always get their backslash.',
    },
  },
}
export default pack
