import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in C. */
const solutions: PackSolutions = {
  pass: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    bool passed = marks >= 40;
    puts(passed ? "yes" : "no");
    return 0;
}
`,
  leap: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int year;
    if (scanf("%d", &year) != 1) return 1;
    bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    puts(leap ? "yes" : "no");
    return 0;
}
`,
  average: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int total, count;
    if (scanf("%d %d", &total, &count) != 2) return 1;
    bool good = count != 0 && total / count >= 40;
    puts(good ? "yes" : "no");
    return 0;
}
`,
  digits: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    bool two = n >= 10 && n <= 99;
    puts(two ? "yes" : "no");
    return 0;
}
`,
  left: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int left;
    if (scanf("%d", &left) != 1) return 1;
    bool some = left > 0;
    puts(some ? "yes" : "no");
    return 0;
}
`,
}
export default solutions
