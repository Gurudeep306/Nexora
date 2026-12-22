import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
#include <stdio.h>

int main(void) {
    int lamps = 0x25;
    printf("%d\n", lamps);
    return 0;
}
`,
  changed: prog`
#include <stdio.h>

int main(void) {
    int before = 29;
    int after = 23;
    printf("%d\n", before ^ after);
    return 0;
}
`,
  power: prog`
#include <stdio.h>

int main(void) {
    printf("%d\n", 1 << 10);
    return 0;
}
`,
  'switch-off': prog`
#include <stdio.h>

int main(void) {
    int lights = 13;
    printf("%d\n", lights & ~8);
    return 0;
}
`,
  pack: prog`
#include <stdio.h>

int main(void) {
    int r = 255;
    int g = 136;
    int b = 0;
    printf("%d\n", (r << 16) | (g << 8) | b);
    return 0;
}
`,
}
export default solutions
