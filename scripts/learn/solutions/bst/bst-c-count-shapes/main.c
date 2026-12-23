#include <stdio.h>
#include <stdlib.h>
#include <string.h>

long long c[1005];

int main(void) {
    const long long MOD = 1000000007LL;
    int n;
    if (scanf("%d", &n) != 1) return 0;
    c[0] = 1;
    for (int m = 1; m <= n; m++)
        for (int r = 1; r <= m; r++) /* r is the root: r - 1 keys left, m - r keys right */
            c[m] = (c[m] + c[r - 1] * c[m - r]) % MOD;
    printf("%lld\n", c[n]);
    return 0;
}
