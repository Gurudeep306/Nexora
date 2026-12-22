import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
#include <stdio.h>

int main(void) {
    int apples = 7;
    printf("%d\n", apples);
    apples = apples + 5;
    printf("%d\n", apples);
    return 0;
}
`,
  rotate: prog`
#include <stdio.h>

int main(void) {
    int a = 1;
    int b = 2;
    int c = 3;
    int temp = a;
    a = b;
    b = c;
    c = temp;
    printf("%d %d %d\n", a, b, c);
    return 0;
}
`,
  'half-rupee': prog`
#include <stdio.h>

int main(void) {
    double price = 99.5;
    printf("%.1f\n", price);
    return 0;
}
`,
  'bigger-bus': prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 50;
    printf("%d\n", SEATS);
    printf("%d\n", SEATS * 2);
    printf("%d\n", SEATS * 7);
    return 0;
}
`,
  room: prog`
#include <stdio.h>

int main(void) {
    int length = 12;
    int width = 5;
    printf("%d\n", length * width);
    printf("%d\n", 2 * (length + width));
    return 0;
}
`,
}
export default solutions
