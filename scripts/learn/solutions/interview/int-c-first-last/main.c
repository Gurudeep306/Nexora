#include <stdio.h>
#include <stdlib.h>

static long long *a;
static int n;

/* first index in [0, n] whose value is >= x (strict = 0) or > x (strict = 1) */
static int bound(long long x, int strict) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (strict ? a[mid] > x : a[mid] >= x) hi = mid; else lo = mid + 1;
    }
    return lo;
}

int main(void) {
    int q;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(n * sizeof *a);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &q);
    while (q--) {
        long long x;
        scanf("%lld", &x);
        int lo = bound(x, 0), hi = bound(x, 1);
        if (lo < hi) printf("%d %d\n", lo, hi - 1); else printf("-1 -1\n");
    }
    free(a);
    return 0;
}
