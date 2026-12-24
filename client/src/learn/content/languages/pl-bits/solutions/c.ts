import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
#include <stdio.h>

int main(void) {
    // This part reads today.
    int today;
    scanf("%d", &today);

    int code = 0x25;
    printf("%d\n", code + today);
    return 0;
}
`,
  changed: prog`
#include <stdio.h>

int main(void) {
    // This part reads before and after.
    int before, after;
    scanf("%d %d", &before, &after);

    printf("%d\n", before ^ after);
    return 0;
}
`,
  power: prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    scanf("%d", &n);

    printf("%d\n", 1 << n);
    return 0;
}
`,
  'switch-off': prog`
#include <stdio.h>

int main(void) {
    // This part reads lights.
    int lights;
    scanf("%d", &lights);

    printf("%d\n", lights & ~8);
    return 0;
}
`,
  pack: prog`
#include <stdio.h>

int main(void) {
    // This part reads r, g and b.
    int r, g, b;
    scanf("%d %d %d", &r, &g, &b);

    printf("%d\n", (r << 16) | (g << 8) | b);
    return 0;
}
`,
}
export default solutions
