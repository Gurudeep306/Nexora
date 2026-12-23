import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
#include <stdio.h>

int power(int b, int e) {
    if (e == 0) return 1;
    return b;
}

int main(void) {
    int b, e;
    if (scanf("%d %d", &b, &e) != 2) return 1;
    printf("%d\n", power(b, e));
    return 0;
}
`,
    adds: prog`
#include <stdio.h>

int power(int b, int e) {
    if (e == 0) return 1;
    return b + power(b, e - 1);
}

int main(void) {
    int b, e;
    if (scanf("%d %d", &b, &e) != 2) return 1;
    printf("%d\n", power(b, e));
    return 0;
}
`,
  },
  digits: {
    ones: prog`
#include <stdio.h>

int digits(int n) {
    if (n < 10) return 1;
    return digits(n / 10);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", digits(n));
    return 0;
}
`,
    'digit-values': prog`
#include <stdio.h>

int digits(int n) {
    if (n < 10) return 1;
    return n % 10 + digits(n / 10);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", digits(n));
    return 0;
}
`,
  },
  there: {
    'way-down': prog`
#include <stdio.h>

void there_and_back(int n) {
    printf("%d\n", n);
    if (n == 1) return;
    there_and_back(n - 1);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    there_and_back(n);
    return 0;
}
`,
    'ones-twice': prog`
#include <stdio.h>

void there_and_back(int n) {
    if (n == 0) return;
    printf("%d\n", n);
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
  },
  climb: {
    'one-way': prog`
#include <stdio.h>

int climb(int n) {
    if (n <= 1) return 1;
    return climb(n - 1);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    printf("%d\n", climb(n));
    return 0;
}
`,
    'none-left': prog`
#include <stdio.h>

int climb(int n) {
    if (n <= 1) return n;
    return climb(n - 1) + climb(n - 2);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return n;
    printf("%d\n", climb(n));
    return 0;
}
`,
  },
  loop: {
    'only-n': prog`
#include <stdio.h>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    total += n;
    return total;
}

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 1;
    printf("%lld\n", up_to(n));
    return 0;
}
`,
    'before-n': prog`
#include <stdio.h>

// if n is 0: 0, else n + up_to(n - 1)
long long up_to(long long n) {
    long long total = 0;
    for (long long k = 1; k < n; k++) total += k;
    return total;
}

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 1;
    printf("%lld\n", up_to(n));
    return 0;
}
`,
  },
}
export default slips
