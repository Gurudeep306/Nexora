#include <stdio.h>

long long d[205], C[205][205];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i <= n; i++) scanf("%lld", &d[i]);
    for (int len = 2; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            long long best = -1;
            for (int k = i; k < j; k++) {                        /* the last multiplication */
                long long c = C[i][k] + C[k + 1][j] + d[i - 1] * d[k] * d[j];
                if (best < 0 || c < best) best = c;
            }
            C[i][j] = best;
        }
    printf("%lld\n", C[1][n]);
    return 0;
}
