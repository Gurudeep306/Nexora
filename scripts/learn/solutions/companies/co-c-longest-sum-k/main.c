#include <stdio.h>
#include <stdlib.h>

typedef struct { long long s; int i; } P;
static int cmp(const void *x, const void *y) {
    const P *a = x, *b = y;
    if (a->s != b->s) return a->s < b->s ? -1 : 1;
    return a->i - b->i;
}

int main(void) {
    int n; long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *pre = malloc(sizeof(long long) * (n + 1));
    P *e = malloc(sizeof(P) * (n + 1));
    pre[0] = 0;                                              /* prefix index t covers a[0..t-1] */
    for (int t = 1; t <= n; t++) { long long x; scanf("%lld", &x); pre[t] = pre[t - 1] + x; }
    for (int t = 0; t <= n; t++) { e[t].s = pre[t]; e[t].i = t; }
    qsort(e, n + 1, sizeof(P), cmp);
    int u = 0;                                               /* keep the earliest index of each sum */
    for (int t = 0; t <= n; t++) if (t == 0 || e[t].s != e[t - 1].s) e[u++] = e[t];
    int best = 0;
    for (int t = 1; t <= n; t++) {
        long long want = pre[t] - k;
        int lo = 0, hi = u;
        while (lo < hi) { int mid = (lo + hi) / 2; if (e[mid].s < want) lo = mid + 1; else hi = mid; }
        if (lo < u && e[lo].s == want && e[lo].i < t && t - e[lo].i > best) best = t - e[lo].i;
    }
    printf("%d\n", best);
    free(pre); free(e);
    return 0;
}
