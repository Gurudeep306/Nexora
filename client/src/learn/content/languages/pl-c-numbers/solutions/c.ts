import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  buses: prog`
#include <math.h>
#include <stdio.h>

int main(void) {
    int children, seats;
    if (scanf("%d %d", &children, &seats) != 2) return 1;
    int buses = (int)ceil((double)children / seats);
    printf("%d\n", buses);
    return 0;
}
`,
  'safe-add': prog`
#include <limits.h>
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    if (b > INT_MAX - a) printf("too big\n");
    else printf("%d\n", a + b);
    return 0;
}
`,
  whole: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char s[50], *end;
    if (scanf("%49s", s) != 1) return 1;
    long n = strtol(s, &end, 10);
    if (end == s || *end != '\0') printf("not a number\n");
    else printf("%ld\n", n);
    return 0;
}
`,
  weekday: prog`
#include <stdio.h>
#include <time.h>

int main(void) {
    const char *names[] = {"Sunday", "Monday", "Tuesday", "Wednesday",
                           "Thursday", "Friday", "Saturday"};
    int d, m, y;
    if (scanf("%d %d %d", &d, &m, &y) != 3) return 1;
    struct tm t = {.tm_mday = d, .tm_mon = m - 1, .tm_year = y - 1900, .tm_hour = 12};
    mktime(&t);
    printf("%s\n", names[t.tm_wday]);
    return 0;
}
`,
  range: prog`
#include <stdio.h>

int pick(int r, int lo, int hi) {
    return lo + r % (hi - lo + 1);
}

int main(void) {
    int r, lo, hi;
    if (scanf("%d %d %d", &r, &lo, &hi) != 3) return 1;
    printf("%d\n", pick(r, lo, hi));
    return 0;
}
`,
}
export default solutions
