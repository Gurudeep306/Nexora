#include <stdio.h>

long long pre[305], C[305][305];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); pre[i + 1] = pre[i] + x; }
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            long long best = -1;
            for (int k = i; k < j; k++) {                        /* last merge at k */
                long long c = C[i][k] + C[k + 1][j];
                if (best < 0 || c < best) best = c;
            }
            C[i][j] = best + pre[j + 1] - pre[i];                /* costs the whole range */
        }
    printf("%lld\n", C[0][n - 1]);
    return 0;
}
