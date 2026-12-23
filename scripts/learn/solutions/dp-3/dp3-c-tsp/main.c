#include <stdio.h>

#define INF 4000000000000000000LL
long long d[14][14], best[1 << 14][14];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%lld", &d[i][j]);
    if (n == 1) { puts("0"); return 0; }
    int FULL = 1 << n;
    for (int S = 0; S < FULL; S++) for (int j = 0; j < n; j++) best[S][j] = INF;
    best[1][0] = 0;                                     /* at city 0, visited {0} */
    for (int S = 1; S < FULL; S += 2)                   /* masks that contain city 0 */
        for (int j = 0; j < n; j++) {
            long long b = best[S][j];
            if (b >= INF) continue;
            for (int k = 1; k < n; k++)
                if (!(S >> k & 1)) {                    /* fly to a new city k */
                    long long c = b + d[j][k];
                    if (c < best[S | 1 << k][k]) best[S | 1 << k][k] = c;
                }
        }
    long long ans = INF;
    for (int j = 1; j < n; j++)
        if (best[FULL - 1][j] + d[j][0] < ans) ans = best[FULL - 1][j] + d[j][0];
    printf("%lld\n", ans);
    return 0;
}
