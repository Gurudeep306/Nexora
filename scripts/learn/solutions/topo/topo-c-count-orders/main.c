#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int need[16] = {0};
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        need[v - 1] |= 1 << (u - 1); // u must be placed before v
    }
    long long *dp = calloc(1 << n, sizeof(long long));
    dp[0] = 1;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (!dp[mask]) continue;
        for (int x = 0; x < n; x++) {
            if (!(mask >> x & 1) && (need[x] & mask) == need[x]) dp[mask | 1 << x] += dp[mask]; // place x next
        }
    }
    printf("%lld\n", dp[(1 << n) - 1]);
    return 0;
}
