#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *ev = malloc(sizeof(long long) * 2 * n);
    for (int i = 0; i < n; i++) {
        long long s, e; scanf("%lld %lld", &s, &e);
        ev[2 * i] = s * 2 + 1;              /* start: odd, so at equal times it sorts after an end */
        ev[2 * i + 1] = e * 2;              /* end: even */
    }
    qsort(ev, 2 * n, sizeof(long long), cmp);
    int cur = 0, best = 0;
    for (int i = 0; i < 2 * n; i++) { cur += (ev[i] & 1) ? 1 : -1; if (cur > best) best = cur; }
    printf("%d\n", best);
    free(ev);
    return 0;
}
