#include <stdio.h>
#include <stdlib.h>

static long long dist(long long x) { return x < 0 ? -x : x; }

int main(void) {
    int n;
    long long T;
    if (scanf("%d %lld", &n, &T) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int lo = 0, hi = n - 1, first = 1;
    long long best = 0;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        if (first || dist(s - T) < dist(best - T) || (dist(s - T) == dist(best - T) && s < best)) { best = s; first = 0; }
        if (s < T) lo++;
        else if (s > T) hi--;
        else break;
    }
    printf("%lld\n", best);
    return 0;
}
