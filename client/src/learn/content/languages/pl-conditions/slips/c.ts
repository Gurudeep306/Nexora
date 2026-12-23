import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in C. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    bool passed = marks > 40;
    puts(passed ? "yes" : "no");
    return 0;
}
`,
    reversed: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    bool passed = marks < 40;
    puts(passed ? "yes" : "no");
    return 0;
}
`,
  },
  digits: {
    ends: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    bool two = n > 10 && n < 99;
    puts(two ? "yes" : "no");
    return 0;
}
`,
    or: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    bool two = n >= 10 || n <= 99;
    puts(two ? "yes" : "no");
    return 0;
}
`,
  },
  leap: {
    four: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int year;
    if (scanf("%d", &year) != 1) return 1;
    bool leap = year % 4 == 0;
    puts(leap ? "yes" : "no");
    return 0;
}
`,
    century: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int year;
    if (scanf("%d", &year) != 1) return 1;
    bool leap = year % 4 == 0 && year % 100 != 0;
    puts(leap ? "yes" : "no");
    return 0;
}
`,
  },
  average: {
    above: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int total, count;
    if (scanf("%d %d", &total, &count) != 2) return 1;
    bool good = count != 0 && total / count > 40;
    puts(good ? "yes" : "no");
    return 0;
}
`,
    zero: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int total, count;
    if (scanf("%d %d", &total, &count) != 2) return 1;
    bool good = count == 0 || total / count >= 40;
    puts(good ? "yes" : "no");
    return 0;
}
`,
  },
  left: {
    none: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int left;
    if (scanf("%d", &left) != 1) return 1;
    bool some = left >= 0;
    puts(some ? "yes" : "no");
    return 0;
}
`,
    two: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int left;
    if (scanf("%d", &left) != 1) return 1;
    bool some = left > 1;
    puts(some ? "yes" : "no");
    return 0;
}
`,
    minus: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int left;
    if (scanf("%d", &left) != 1) return 1;
    bool some = left != 0;
    puts(some ? "yes" : "no");
    return 0;
}
`,
  },
}
export default slips
