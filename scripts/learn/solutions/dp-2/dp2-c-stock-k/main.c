#include <stdio.h>
#include <string.h>

long long p[1005], prv[1005], cur[1005];   /* best[t - 1][.], best[t][.] */

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) scanf("%lld", &p[i]);
    for (int t = 1; t <= k; t++) {
        long long bestBuy = prv[0] - p[0];
        cur[0] = 0;
        for (int d = 1; d < n; d++) {
            long long sell = p[d] + bestBuy;
            cur[d] = cur[d - 1] > sell ? cur[d - 1] : sell;   /* rest, or sell today */
            if (prv[d] - p[d] > bestBuy) bestBuy = prv[d] - p[d];   /* buy on day d */
        }
        memcpy(prv, cur, sizeof(long long) * n);
    }
    printf("%lld\n", prv[n - 1]);
    return 0;
}
