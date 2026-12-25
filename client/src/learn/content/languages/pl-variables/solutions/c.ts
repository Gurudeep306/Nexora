import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
#include <stdio.h>

int main(void) {
    // This part reads apples.
    int apples;
    scanf("%d", &apples);

    printf("%d\n", apples);
    apples = apples + 5;
    printf("%d\n", apples);
    return 0;
}
`,
  rotate: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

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
    // This part reads price.
    double price;
    scanf("%lf", &price);

    double higher = price + 0.5;
    printf("%.1f\n", higher);
    return 0;
}
`,
  'bigger-bus': prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 50;
    // This part reads buses.
    int buses;
    scanf("%d", &buses);

    printf("%d\n", SEATS);
    printf("%d\n", SEATS * 2);
    printf("%d\n", SEATS * buses);
    return 0;
}
`,
  room: prog`
#include <stdio.h>

int main(void) {
    // This part reads length and width.
    int length, width;
    scanf("%d %d", &length, &width);

    printf("%d\n", length * width);
    printf("%d\n", 2 * (length + width));
    return 0;
}
`,
}
export default solutions
