#include <stdio.h>

static int n, full;

static long long go(int r, int cols, int d1, int d2) {
    if (r == n) return 1;
    long long total = 0;
    int fr = full & ~(cols | d1 | d2);            /* squares no queen attacks */
    while (fr) {
        int b = fr & -fr;                         /* lowest free column */
        fr ^= b;
        total += go(r + 1, cols | b, ((d1 | b) << 1) & full, (d2 | b) >> 1);
    }
    return total;
}

int main(void) {
    scanf("%d", &n);
    full = (1 << n) - 1;
    printf("%lld\n", go(0, 0, 0, 0));
    return 0;
}
