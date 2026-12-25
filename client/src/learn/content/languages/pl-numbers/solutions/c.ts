import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
#include <stdio.h>

int main(void) {
    // This part reads days.
    int days;
    scanf("%d", &days);

    long long seconds = (long long) days * 24 * 60 * 60;
    printf("%lld\n", seconds);
    return 0;
}
`,
  hours: prog`
#include <stdio.h>

int main(void) {
    // This part reads minutes.
    int minutes;
    scanf("%d", &minutes);

    printf("%d %d\n", minutes / 60, minutes % 60);
    return 0;
}
`,
  average: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    double a, b, c;
    scanf("%lf %lf %lf", &a, &b, &c);

    printf("%.1f\n", (a + b + c) / 3);
    return 0;
}
`,
  'two-orders': prog`
#include <stdio.h>

int main(void) {
    // This part reads price and delivery.
    int price, delivery;
    scanf("%d %d", &price, &delivery);

    printf("%d\n", (price * 3 + delivery) * 2);
    return 0;
}
`,
  percent: prog`
#include <stdio.h>

int main(void) {
    // This part reads right and total.
    int right, total;
    scanf("%d %d", &right, &total);

    printf("%d\n", right * 100 / total);
    return 0;
}
`,
}
export default solutions
