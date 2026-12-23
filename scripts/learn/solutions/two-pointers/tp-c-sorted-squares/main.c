#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *out = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int lo = 0, hi = n - 1;
    for (int w = n - 1; w >= 0; w--) {
        long long x = a[lo] < 0 ? -a[lo] : a[lo], y = a[hi] < 0 ? -a[hi] : a[hi];
        if (x > y) { out[w] = x * x; lo++; }
        else { out[w] = y * y; hi--; }
    }
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", out[i]);
    return 0;
}
