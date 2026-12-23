#include <stdio.h>

long long c[15][15], best[1 << 15];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%lld", &c[i][j]);
    int FULL = 1 << n;
    best[0] = 0;
    for (int S = 1; S < FULL; S++) {
        int p = __builtin_popcount(S) - 1;              /* the person who chose last */
        best[S] = -1;
        for (int j = 0; j < n; j++)
            if (S >> j & 1) {
                long long v = best[S ^ (1 << j)] + c[p][j];
                if (best[S] < 0 || v < best[S]) best[S] = v;
            }
    }
    printf("%lld\n", best[FULL - 1]);
    return 0;
}
