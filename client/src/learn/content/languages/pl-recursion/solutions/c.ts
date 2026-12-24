import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  power: prog`
#include <stdio.h>

int power(int b, int e) {
    if (e == 0) return 1;
    return b * power(b, e - 1);
}

int main(void) {
    int b, e;
    if (scanf("%d %d", &b, &e) != 2) return 1;
    printf("%d\n", power(b, e));
    return 0;
}
`,
  digits: prog`
#include <stdio.h>

int digits(int n) {
    if (n < 10) return 1;
    return 1 + digits(n / 10);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", digits(n));
    return 0;
}
`,
  there: prog`
#include <stdio.h>

void there_and_back(int n) {
    printf("%d\n", n);
    if (n == 1) return;
    there_and_back(n - 1);
    printf("%d\n", n);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    there_and_back(n);
    return 0;
}
`,
  climb: prog`
#include <stdio.h>

int climb(int n) {
    if (n <= 1) return 1;
    return climb(n - 1) + climb(n - 2);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", climb(n));
    return 0;
}
`,
  loop: prog`
#include <stdio.h>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    for (long long k = 1; k <= n; k++) total += k;
    return total;
}

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 1;
    printf("%lld\n", up_to(n));
    return 0;
}
`,
}
export default solutions
