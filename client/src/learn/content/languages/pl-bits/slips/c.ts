import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
#include <stdio.h>

int main(void) {
    // This part reads today.
    int today;
    scanf("%d", &today);

    int code = 100101;
    printf("%d\n", today + code);
    return 0;
}
`,
    reversed: prog`
#include <stdio.h>

int main(void) {
    // This part reads today.
    int today;
    scanf("%d", &today);

    int code = 0x29;
    printf("%d\n", code + today);
    return 0;
}
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
#include <stdio.h>

int main(void) {
    // This part reads before and after.
    int before, after;
    scanf("%d %d", &before, &after);

    printf("%d\n", before | after);
    return 0;
}
`,
    minus: prog`
#include <stdio.h>

int main(void) {
    // This part reads before and after.
    int before, after;
    scanf("%d %d", &before, &after);

    printf("%d\n", before - after);
    return 0;
}
`,
  },
  power: {
    two: prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    scanf("%d", &n);

    printf("%d\n", 2 << n);
    return 0;
}
`,
    turned: prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    scanf("%d", &n);

    printf("%d\n", n << 1);
    return 0;
}
`,
  },
  'switch-off': {
    ask: prog`
#include <stdio.h>

int main(void) {
    // This part reads lights.
    int lights;
    scanf("%d", &lights);

    printf("%d\n", lights & 8);
    return 0;
}
`,
    minus: prog`
#include <stdio.h>

int main(void) {
    // This part reads lights.
    int lights;
    scanf("%d", &lights);

    printf("%d\n", lights - 8);
    return 0;
}
`,
    on: prog`
#include <stdio.h>

int main(void) {
    // This part reads lights.
    int lights;
    scanf("%d", &lights);

    printf("%d\n", lights | 8);
    return 0;
}
`,
    turn: swap(solutions['switch-off'], ['& ~8', '^ 8']),
  },
  pack: {
    mirrored: prog`
#include <stdio.h>

int main(void) {
    // This part reads r, g and b.
    int r, g, b;
    scanf("%d %d %d", &r, &g, &b);

    printf("%d\n", (b << 16) | (g << 8) | r);
    return 0;
}
`,
    narrow: prog`
#include <stdio.h>

int main(void) {
    // This part reads r, g and b.
    int r, g, b;
    scanf("%d %d %d", &r, &g, &b);

    printf("%d\n", (r << 8) | (g << 4) | b);
    return 0;
}
`,
  },
}
export default slips
