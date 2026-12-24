import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  bus: {
    forgot: prog`
#include <stdio.h>

int main(void) {
    // This part reads people, off and on.
    int people, off, on;
    if (scanf("%d %d %d", &people, &off, &on) != 3) return 1;

    printf("%d\n", people - off);
    printf("%d\n", people + on);
    return 0;
}
`,
    turned: prog`
#include <stdio.h>

int main(void) {
    // This part reads people, off and on.
    int people, off, on;
    if (scanf("%d %d %d", &people, &off, &on) != 3) return 1;

    people = people + on;
    printf("%d\n", people);
    people = people - off;
    printf("%d\n", people);
    return 0;
}
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['n", one);', 'n", price);'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['"Before:\\t', '"Before: '], ['"After:\\t', '"After: ']),
    same: swap(s.six, ['runs = runs + 6;\n', '']),
  },
  'last-two': {
    same: prog`
#include <stdio.h>

int main(void) {
    // This part reads a and b.
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;

    printf("%d\n", a + b);
    printf("%d\n", a + b);
    printf("%d\n", a + b);
    return 0;
}
`,
    early: prog`
#include <stdio.h>

int main(void) {
    // This part reads a and b.
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;

    a = b;
    b = a + b;
    printf("%d\n", b);
    a = b;
    b = a + b;
    printf("%d\n", b);
    a = b;
    b = a + b;
    printf("%d\n", b);
    return 0;
}
`,
  },
}
export default slips
