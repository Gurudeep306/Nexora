import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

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
    times: swap(solutions.power, ['b * power(b, e - 1)', 'b * e']),
    zero: swap(solutions.power, ['(e == 0) return 1', '(e == 0) return 0']),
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
    'one-short': swap(solutions.digits, ['(n < 10) return 1', '(n < 10) return 0']),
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
    'side-by-side': swap(solutions.there, ['there_and_back(n - 1);\n    printf("%d\\n", n);', 'printf("%d\\n", n);\n    there_and_back(n - 1);']),
    'one-behind': swap(solutions.there, ['there_and_back(n - 1);\n    printf("%d\\n", n);', 'there_and_back(n - 1);\n    printf("%d\\n", n - 1);']),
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
    'plus-one': swap(solutions.climb, ['climb(n - 1) + climb(n - 2)', 'climb(n - 1) + 1']),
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
    'n-each-time': swap(solutions.loop, ['total += k', 'total += n']),
    'first-round': swap(solutions.loop, ['k++) total += k;', 'k++) { total += k; return total; }']),
  },
}
export default slips
