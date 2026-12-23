import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
#include <stdio.h>

int main(void) {
    printf("I can code\n");
    printf("I can code\n");
    return 0;
}
`,
    replaced: prog`
#include <stdio.h>

int main(void) {
    printf("This is my first program\n");
    return 0;
}
`,
  },
  board: {
    'one-line': prog`
#include <stdio.h>

int main(void) {
    printf("Train 12951 Mumbai to Delhi Platform 3\n");
    return 0;
}
`,
    small: prog`
#include <stdio.h>

int main(void) {
    printf("train 12951\n");
    printf("mumbai to delhi\n");
    printf("platform 3\n");
    return 0;
}
`,
  },
  'marks-table': {
    spaces: prog`
#include <stdio.h>

int main(void) {
    printf("Name    Marks\n");
    printf("Asha    92\n");
    printf("Result: \"pass\"\n");
    return 0;
}
`,
    'no-quotes': prog`
#include <stdio.h>

int main(void) {
    printf("Name\tMarks\n");
    printf("Asha\t92\n");
    printf("Result: pass\n");
    return 0;
}
`,
  },
  quiet: {
    'too-much': prog`
#include <stdio.h>

int main(void) {
    printf("Marks saved\n");
    // printf("debug: step 2\n");
    // printf("Goodbye\n");
    return 0;
}
`,
    inside: prog`
#include <stdio.h>

int main(void) {
    printf("Marks saved\n");
    printf("// debug: step 2\n");
    printf("Goodbye\n");
    return 0;
}
`,
  },
  'fix-change': {
    'same-order': prog`
#include <stdio.h>

int main(void) {
    // This part reads paid, first and second.
    int paid, first, second;
    scanf("%d %d %d", &paid, &first, &second);

    printf("Change: %d\n", (paid - first) + second);
    return 0;
}
`,
    one: prog`
#include <stdio.h>

int main(void) {
    // This part reads paid, first and second.
    int paid, first, second;
    scanf("%d %d %d", &paid, &first, &second);

    printf("Change: %d\n", paid - first);
    return 0;
}
`,
  },
}
export default slips
