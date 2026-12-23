#include <stdio.h>

long long c[18][18], best[1 << 18];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%lld", &c[i][j]);
    int FULL = 1 << n;
    best[0] = 0;
    for (int S = 1; S < FULL; S++) {
        if (__builtin_popcount(S) & 1) continue;
        int i = __builtin_ctz(S);                       /* the lowest student needs a partner */
        best[S] = -1;
        for (int j = i + 1; j < n; j++)
            if (S >> j & 1) {
                long long v = best[S ^ (1 << i) ^ (1 << j)] + c[i][j];
                if (best[S] < 0 || v < best[S]) best[S] = v;
            }
    }
    printf("%lld\n", best[FULL - 1]);
    return 0;
}
