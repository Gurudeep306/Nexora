#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long p, t;
    if (scanf("%d %lld", &n, &p) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int k = 0; k < n; k++) scanf("%lld", &a[k]);
    int lo = 0, mid = 0, hi = n - 1;
    while (mid <= hi) {
        if (a[mid] < p) { t = a[lo]; a[lo] = a[mid]; a[mid] = t; lo++; mid++; }
        else if (a[mid] == p) mid++;
        else { t = a[mid]; a[mid] = a[hi]; a[hi] = t; hi--; }
    }
    printf("%d %d\n", lo, mid);
    for (int k = 0; k < n; k++) printf(k + 1 < n ? "%lld " : "%lld\n", a[k]);
    return 0;
}
