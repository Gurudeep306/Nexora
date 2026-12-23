#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long c1 = 0, c2 = 0; int k1 = 0, k2 = 0;
    for (int i = 0; i < n; i++) {                             /* pass 1: two candidates */
        long long x = a[i];
        if (k1 && x == c1) k1++;
        else if (k2 && x == c2) k2++;
        else if (!k1) { c1 = x; k1 = 1; }
        else if (!k2) { c2 = x; k2 = 1; }
        else { k1--; k2--; }                                  /* three different values cancel */
    }
    long long cnt1 = 0, cnt2 = 0;                             /* pass 2: real counts */
    for (int i = 0; i < n; i++) { cnt1 += a[i] == c1; cnt2 += a[i] == c2; }
    int ok1 = 3 * cnt1 > n, ok2 = 3 * cnt2 > n && c2 != c1;
    if (ok1 && ok2) { if (c1 < c2) printf("%lld %lld\n", c1, c2); else printf("%lld %lld\n", c2, c1); }
    else if (ok1) printf("%lld\n", c1);
    else if (ok2) printf("%lld\n", c2);
    else printf("-1\n");
    free(a);
    return 0;
}
