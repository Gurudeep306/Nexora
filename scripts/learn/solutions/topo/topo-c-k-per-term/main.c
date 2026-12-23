#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int need[15] = {0};
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        need[v - 1] |= 1 << (u - 1);
    }
    int k;
    scanf("%d", &k);
    int full = (1 << n) - 1;
    int *dp = malloc(sizeof(int) * (1 << n));
    for (int i = 0; i <= full; i++) dp[i] = 99;
    dp[0] = 0;
    for (int mask = 0; mask <= full; mask++) {
        if (dp[mask] == 99) continue;
        int avail = 0;
        for (int x = 0; x < n; x++)
            if (!(mask >> x & 1) && (need[x] & mask) == need[x]) avail |= 1 << x;
        if (__builtin_popcount(avail) <= k) { // take everything that is free
            if (dp[mask] + 1 < dp[mask | avail]) dp[mask | avail] = dp[mask] + 1;
            continue;
        }
        for (int sub = avail; sub; sub = (sub - 1) & avail)
            if (__builtin_popcount(sub) == k && dp[mask] + 1 < dp[mask | sub]) dp[mask | sub] = dp[mask] + 1;
    }
    printf("%d\n", dp[full]);
    return 0;
}
