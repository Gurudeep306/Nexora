#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    srand(12345);
    int t = n - k, lo = 0, hi = n - 1;
    for (;;) {
        long long p = a[lo + rand() % (hi - lo + 1)], x;
        int lt = lo, i = lo, gt = hi;
        while (i <= gt) {
            if (a[i] < p) { x = a[lt]; a[lt] = a[i]; a[i] = x; lt++; i++; }
            else if (a[i] > p) { x = a[gt]; a[gt] = a[i]; a[i] = x; gt--; }
            else i++;
        }
        if (t < lt) hi = lt - 1;
        else if (t > gt) lo = gt + 1;
        else { printf("%lld\n", p); break; }
    }
    return 0;
}
