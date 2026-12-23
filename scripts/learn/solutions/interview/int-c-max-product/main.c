#include <stdio.h>

int main(void) {
    int n;
    long long a[20];
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long hi = a[0], lo = a[0], best = a[0];   /* largest and smallest product ending here */
    for (int i = 1; i < n; i++) {
        long long x = a[i], p = hi * x, q = lo * x;
        long long h = x, l = x;                    /* both from the old values */
        if (p > h) h = p; if (q > h) h = q;
        if (p < l) l = p; if (q < l) l = q;
        hi = h; lo = l;
        if (hi > best) best = hi;
    }
    printf("%lld\n", best);
    return 0;
}
