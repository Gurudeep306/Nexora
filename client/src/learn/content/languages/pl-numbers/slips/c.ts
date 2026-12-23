import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

const slips: PackSlips = {
  century: {
    late: prog`
#include <stdio.h>

int main(void) {
    // This part reads days.
    int days;
    scanf("%d", &days);

    long long seconds = days * 24 * 60 * 60;
    printf("%lld\n", seconds);
    return 0;
}
`,
    minutes: prog`
#include <stdio.h>

int main(void) {
    // This part reads days.
    int days;
    scanf("%d", &days);

    long long seconds = (long long) days * 24 * 60;
    printf("%lld\n", seconds);
    return 0;
}
`,
    hours: prog`
#include <stdio.h>

int main(void) {
    // This part reads days.
    int days;
    scanf("%d", &days);

    printf("%d\n", days * 24);
    return 0;
}
`,
  },
  hours: {
    swapped: prog`
#include <stdio.h>

int main(void) {
    // This part reads minutes.
    int minutes;
    scanf("%d", &minutes);

    printf("%d %d\n", minutes % 60, minutes / 60);
    return 0;
}
`,
    all: prog`
#include <stdio.h>

int main(void) {
    // This part reads minutes.
    int minutes;
    scanf("%d", &minutes);

    printf("%d %d\n", minutes / 60, minutes);
    return 0;
}
`,
  },
  average: {
    part: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);

    printf("%.1f\n", a + b + c / 3);
    return 0;
}
`,
    two: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);

    printf("%.2f\n", (a + b + c) / 3);
    return 0;
}
`,
    'digits-c': swap(solutions.average, ['"%.1f\\n"', '"%f\\n"']),
    whole: swap(solutions.average, ['%.1f', '%.0f']),
  },
  'two-orders': {
    books: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and delivery.
    int price, delivery;
    scanf("%d %d", &price, &delivery);

    printf("%d\n", price * 3 * 2 + delivery);
    return 0;
}
`,
    one: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and delivery.
    int price, delivery;
    scanf("%d %d", &price, &delivery);

    printf("%d\n", price * 3 + delivery);
    return 0;
}
`,
  },
  percent: {
    early: prog`
#include <stdio.h>

int main(void) {
    // This part reads right and total.
    int right, total;
    scanf("%d %d", &right, &total);

    printf("%d\n", right / total * 100);
    return 0;
}
`,
    upside: prog`
#include <stdio.h>

int main(void) {
    // This part reads right and total.
    int right, total;
    scanf("%d %d", &right, &total);

    printf("%d\n", total * 100 / right);
    return 0;
}
`,
  },
}
export default slips
