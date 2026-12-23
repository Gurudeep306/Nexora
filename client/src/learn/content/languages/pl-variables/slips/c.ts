import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

const slips: PackSlips = {
  apples: {
    replace: prog`
#include <stdio.h>

int main(void) {
    // This part reads apples.
    int apples;
    scanf("%d", &apples);

    printf("%d\n", apples);
    apples = 5;
    printf("%d\n", apples);
    return 0;
}
`,
    early: prog`
#include <stdio.h>

int main(void) {
    // This part reads apples.
    int apples;
    scanf("%d", &apples);

    apples = apples + 5;
    printf("%d\n", apples);
    printf("%d\n", apples);
    return 0;
}
`,
    lost: prog`
#include <stdio.h>

int main(void) {
    // This part reads apples.
    int apples;
    scanf("%d", &apples);

    printf("%d\n", apples);
    apples + 5;
    printf("%d\n", apples);
    return 0;
}
`,
    'one-line': swap(solutions.apples, ['    printf("%d\\n", apples);\n    apples = ', '    apples = ']),
  },
  rotate: {
    lost: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    a = b;
    b = c;
    c = a;
    printf("%d %d %d\n", a, b, c);
    return 0;
}
`,
    right: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    int temp = c;
    c = b;
    b = a;
    a = temp;
    printf("%d %d %d\n", a, b, c);
    return 0;
}
`,
    ends: swap(solutions.rotate, ['    a = b;\n    b = c;\n', '    a = c;\n']),
  },
  'half-rupee': {
    half: prog`
#include <stdio.h>

int main(void) {
    // This part reads price.
    double price;
    scanf("%lf", &price);

    double higher = price / 2;
    printf("%.1f\n", higher);
    return 0;
}
`,
    alone: prog`
#include <stdio.h>

int main(void) {
    // This part reads price.
    double price;
    scanf("%lf", &price);

    double higher = 0.5;
    printf("%.1f\n", higher);
    return 0;
}
`,
    whole: prog`
#include <stdio.h>

int main(void) {
    // This part reads price.
    double price;
    scanf("%lf", &price);

    int higher = (int) (price + 0.5);
    printf("%d\n", higher);
    return 0;
}
`,
  },
  'bigger-bus': {
    first: prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 40;
    // This part reads buses.
    int buses;
    scanf("%d", &buses);

    printf("%d\n", 50);
    printf("%d\n", SEATS * 2);
    printf("%d\n", SEATS * buses);
    return 0;
}
`,
    last: prog`
#include <stdio.h>

int main(void) {
    const int SEATS = 40;
    // This part reads buses.
    int buses;
    scanf("%d", &buses);

    printf("%d\n", SEATS);
    printf("%d\n", SEATS * 2);
    printf("%d\n", 50 * buses);
    return 0;
}
`,
  },
  room: {
    length: prog`
#include <stdio.h>

int main(void) {
    // This part reads length and width.
    int length, width;
    scanf("%d %d", &length, &width);

    printf("%d\n", length * width);
    printf("%d\n", 2 * length + width);
    return 0;
}
`,
    two: prog`
#include <stdio.h>

int main(void) {
    // This part reads length and width.
    int length, width;
    scanf("%d %d", &length, &width);

    printf("%d\n", length * width);
    printf("%d\n", length + width);
    return 0;
}
`,
  },
}
export default slips
