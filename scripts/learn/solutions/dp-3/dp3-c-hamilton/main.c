#include <stdio.h>

#define MOD 1000000007LL
long long cnt[14][14], ways[1 << 14][14];

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    for (int e = 0; e < m; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        cnt[a - 1][b - 1]++;
    }
    if (n == 1) { puts("1"); return 0; }
    int FULL = 1 << n, last = n - 1;
    ways[1][0] = 1;
    for (int S = 1; S < FULL; S += 2) {
        if ((S >> last & 1) && S != FULL - 1) continue;  /* the last city must come last */
        for (int j = 0; j < n; j++) {
            long long w = ways[S][j];
            if (!w) continue;
            for (int k = 1; k < n; k++)
                if (cnt[j][k] && !(S >> k & 1))
                    ways[S | 1 << k][k] = (ways[S | 1 << k][k] + w * cnt[j][k]) % MOD;
        }
    }
    printf("%lld\n", ways[FULL - 1][last]);
    return 0;
}
