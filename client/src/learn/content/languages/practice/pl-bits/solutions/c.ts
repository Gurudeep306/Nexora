import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
#include <stdio.h>

int main(void) {
    // This part reads a and b.
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;

    printf("%d\n", a & b);
    return 0;
}
`,
  press: prog`
#include <stdio.h>

int main(void) {
    // This part reads lamps.
    int lamps;
    if (scanf("%d", &lamps) != 1) return 1;

    printf("%d\n", lamps ^ 4);
    return 0;
}
`,
  boxes: prog`
#include <stdio.h>

int main(void) {
    // This part reads n and k.
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 1;

    int box = 1 << k;
    printf("%d %d\n", n / box, n % box);
    return 0;
}
`,
  'red-blue': prog`
#include <stdio.h>

int main(void) {
    // This part reads colour.
    int colour;
    if (scanf("%d", &colour) != 1) return 1;

    int red = colour >> 16 & 255;
    int green = colour >> 8 & 255;
    int blue = colour & 255;
    printf("%d\n", blue << 16 | green << 8 | red);
    return 0;
}
`,
}
export default solutions
