#include <stdio.h>
#include <stdlib.h>

static long long dist(long long a, long long b) { return a > b ? a - b : b - a; }

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    while (q--) {
        long long x;
        scanf("%lld", &x);
        int lo = 0, hi = n;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        long long best = lo > 0 ? a[lo - 1] : a[lo];
        if (lo < n && dist(a[lo], x) < dist(best, x)) best = a[lo];
        printf("%lld\n", best);
    }
    free(a);
    return 0;
}
