#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

long long *a;

static long long mx(long long x, long long y) { return x > y ? x : y; }

long long best(int lo, int hi) {
    if (lo == hi) return a[lo];
    int mid = (lo + hi) / 2;
    long long s = 0, L = LLONG_MIN, R = LLONG_MIN;
    for (int i = mid; i >= lo; i--) { s += a[i]; L = mx(L, s); }       /* best suffix of the left */
    s = 0;
    for (int i = mid + 1; i <= hi; i++) { s += a[i]; R = mx(R, s); }   /* best prefix of the right */
    return mx(mx(best(lo, mid), best(mid + 1, hi)), L + R);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    printf("%lld\n", best(0, n - 1));
    free(a);
    return 0;
}
