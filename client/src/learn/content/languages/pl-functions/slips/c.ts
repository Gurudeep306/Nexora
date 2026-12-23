import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
#include <stdio.h>

int cube(int n) {
    return n * n;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", cube(n));
    return 0;
}
`,
    'times-three': prog`
#include <stdio.h>

int cube(int n) {
    return n * 3;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", cube(n));
    return 0;
}
`,
  },
  order: {
    'as-given': prog`
#include <stdio.h>

struct pair { int low, high; };

struct pair order(int a, int b) {
    // give back the smaller, then the larger
    struct pair p = { a, b };
    return p;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    struct pair p = order(a, b);
    printf("%d %d\n", p.low, p.high);
    return 0;
}
`,
    'always-swaps': prog`
#include <stdio.h>

struct pair { int low, high; };

struct pair order(int a, int b) {
    // give back the smaller, then the larger
    struct pair p = { b, a };
    return p;
}

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    struct pair p = order(a, b);
    printf("%d %d\n", p.low, p.high);
    return 0;
}
`,
    sign: swap(solutions.order, ['b < a', 'b * b < a * a']),
  },
  four: {
    'first-two': prog`
#include <stdio.h>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    // only call max2 in here
    return max2(a, b);
}

int main(void) {
    int a, b, c, d;
    if (scanf("%d %d %d %d", &a, &b, &c, &d) != 4) return 1;
    printf("%d\n", max4(a, b, c, d));
    return 0;
}
`,
    'first-three': prog`
#include <stdio.h>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    return max2(max2(a, b), c);
}

int main(void) {
    int a, b, c, d;
    if (scanf("%d %d %d %d", &a, &b, &c, &d) != 4) return 1;
    printf("%d\n", max4(a, b, c, d));
    return 0;
}
`,
    'last-two': swap(solutions.four, ['max2(max2(a, b), max2(c, d))', 'max2(c, d)']),
  },
  area: {
    side: prog`
#include <stdio.h>

int area_rect(int w, int h) {
    return w * h;
}

int area_square(int side) {
    return side;
}

int main(void) {
    int w, h;
    int count = scanf("%d %d", &w, &h);
    if (count == 2) printf("%d\n", area_rect(w, h));
    else printf("%d\n", area_square(w));
    return 0;
}
`,
    around: prog`
#include <stdio.h>

int area_rect(int w, int h) {
    return w * h;
}

int area_square(int side) {
    return 4 * side;
}

int main(void) {
    int w, h;
    int count = scanf("%d %d", &w, &h);
    if (count == 2) printf("%d\n", area_rect(w, h));
    else printf("%d\n", area_square(w));
    return 0;
}
`,
    twice: swap(solutions.area, ['area_rect(side, side)', '2 * side']),
  },
  total: {
    rupees: prog`
#include <stdio.h>

int total_with(int price, int percent) {
    return price + percent;
}

int total(int price) {
    return total_with(price, 18);
}

int main(void) {
    int price, percent;
    int count = scanf("%d %d", &price, &percent);
    if (count == 2) printf("%d\n", total_with(price, percent));
    else printf("%d\n", total(price));
    return 0;
}
`,
    'tax-only': prog`
#include <stdio.h>

int total_with(int price, int percent) {
    return price * percent / 100;
}

int total(int price) {
    return total_with(price, 18);
}

int main(void) {
    int price, percent;
    int count = scanf("%d %d", &price, &percent);
    if (count == 2) printf("%d\n", total_with(price, percent));
    else printf("%d\n", total(price));
    return 0;
}
`,
    early: swap(solutions.total, ['price * percent / 100', 'price / 100 * percent']),
  },
}
export default slips
