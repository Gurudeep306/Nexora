#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *seen = calloc(k, sizeof(long long));
    seen[0] = 1;                                     /* the empty prefix */
    long long p = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        p = ((p + x) % k + k) % k;                   /* keep the remainder in [0, k) */
        ans += seen[p];                              /* earlier prefixes with the same remainder */
        seen[p]++;
    }
    printf("%lld\n", ans);
    free(seen);
    return 0;
}
