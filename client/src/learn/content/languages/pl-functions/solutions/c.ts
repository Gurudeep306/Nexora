import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
#include <stdio.h>

int cube(int n) {
    return n * n * n;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", cube(n));
    return 0;
}
`,
  order: prog`
#include <stdio.h>

struct pair { int low, high; };

struct pair order(int a, int b) {
    struct pair p = { a, b };
    if (b < a) {
        p.low = b;
        p.high = a;
    }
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
  total: prog`
#include <stdio.h>

int total_with(int price, int percent) {
    return price + price * percent / 100;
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
  four: prog`
#include <stdio.h>

int max2(int a, int b) {
    return a > b ? a : b;
}

int max4(int a, int b, int c, int d) {
    return max2(max2(a, b), max2(c, d));
}

int main(void) {
    int a, b, c, d;
    if (scanf("%d %d %d %d", &a, &b, &c, &d) != 4) return 1;
    printf("%d\n", max4(a, b, c, d));
    return 0;
}
`,
  area: prog`
#include <stdio.h>

int area_rect(int w, int h) {
    return w * h;
}

int area_square(int side) {
    return area_rect(side, side);
}

int main(void) {
    int w, h;
    int count = scanf("%d %d", &w, &h);
    if (count == 2) printf("%d\n", area_rect(w, h));
    else printf("%d\n", area_square(w));
    return 0;
}
`,
}
export default solutions
