#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    long long *a = malloc((n + 1) * sizeof *a), *d = calloc(n + 2, sizeof *d);
    for (int i = 1; i <= n; i++) scanf("%lld", &a[i]);
    while (q--) {
        int l, r;
        long long x;
        scanf("%d %d %lld", &l, &r, &x);
        d[l] += x;                                /* the jump up at l */
        d[r + 1] -= x;                            /* and back down after r */
    }
    long long run = 0;
    for (int i = 1; i <= n; i++) {
        run += d[i];
        printf("%lld%c", a[i] + run, i == n ? '\n' : ' ');
    }
    free(a);
    free(d);
    return 0;
}
