import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
#include <stdio.h>

int main(void) {
    long long seconds = 36500LL * 24 * 60 * 60;
    printf("%lld\n", seconds);
    return 0;
}
`,
  hours: prog`
#include <stdio.h>

int main(void) {
    int minutes = 500;
    printf("%d %d\n", minutes / 60, minutes % 60);
    return 0;
}
`,
  average: prog`
#include <stdio.h>

int main(void) {
    double a = 70.0;
    double b = 85.0;
    double c = 92.0;
    printf("%.1f\n", (a + b + c) / 3);
    return 0;
}
`,
  'two-orders': prog`
#include <stdio.h>

int main(void) {
    int price = 40;
    int delivery = 25;
    printf("%d\n", (price * 3 + delivery) * 2);
    return 0;
}
`,
  percent: prog`
#include <stdio.h>

int main(void) {
    int right = 45;
    int total = 60;
    printf("%d\n", right * 100 / total);
    return 0;
}
`,
}
export default solutions
