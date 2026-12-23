#include <stdio.h>
#include <string.h>

long long pre[305], best[305], nb[305];

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); pre[i + 1] = pre[i] + x; }
    memcpy(best, pre, sizeof pre);                     /* one painter does everything */
    for (int p = 2; p <= k; p++) {
        nb[0] = 0;
        for (int j = 1; j <= n; j++) {
            long long m = best[j];                     /* the last painter paints nothing */
            for (int i = j - 1; i >= 0; i--) {
                long long block = pre[j] - pre[i];     /* last painter: boards i+1..j */
                if (block >= m) break;                 /* blocks only grow from here */
                long long c = best[i] > block ? best[i] : block;
                if (c < m) m = c;
            }
            nb[j] = m;
        }
        memcpy(best, nb, sizeof nb);
    }
    printf("%lld\n", best[n]);
    return 0;
}
