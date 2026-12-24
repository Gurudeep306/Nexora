import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
#include <stdio.h>

int main(void) {
    // This part reads hour and passed.
    int hour, passed;
    if (scanf("%d %d", &hour, &passed) != 2) return 1;

    printf("%d\n", (hour + passed) % 24);
    return 0;
}
`,
  sale: prog`
#include <stdio.h>

int main(void) {
    // This part reads price and percent.
    double price, percent;
    if (scanf("%lf %lf", &price, &percent) != 2) return 1;

    printf("%.2f\n", price * (100 - percent) / 100);
    return 0;
}
`,
  speed: prog`
#include <stdio.h>

int main(void) {
    // This part reads km, hours and minutes.
    int km, hours, minutes;
    if (scanf("%d %d %d", &km, &hours, &minutes) != 3) return 1;

    double time = hours + minutes / 60.0;
    printf("%.1f\n", km / time);
    return 0;
}
`,
  'night-train': prog`
#include <stdio.h>

int main(void) {
    // This part reads h1, m1, h2 and m2.
    int h1, m1, h2, m2;
    if (scanf("%d %d %d %d", &h1, &m1, &h2, &m2) != 4) return 1;

    int start = h1 * 60 + m1;
    int end = h2 * 60 + m2;
    int minutes = (end - start + 1440) % 1440;
    printf("%d %d\n", minutes / 60, minutes % 60);
    return 0;
}
`,
}
export default solutions
