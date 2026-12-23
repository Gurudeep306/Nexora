#include <stdio.h>

int main(void) {
    int n;
    long long x, cur, best;
    if (scanf("%d %lld", &n, &x) != 2) return 0;
    cur = best = x;                               /* a run must be non-empty */
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        cur = (x > cur + x) ? x : cur + x;        /* extend, or start again here */
        if (cur > best) best = cur;
    }
    printf("%lld\n", best);
    return 0;
}
