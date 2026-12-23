#include <stdio.h>

long long pre[205], C[205][205];          /* keys i..j-1 */

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { long long f; scanf("%lld", &f); pre[i + 1] = pre[i] + f; }
    for (int len = 1; len <= n; len++)
        for (int i = 0; i + len <= n; i++) {
            int j = i + len;
            long long best = -1;
            for (int r = i; r < j; r++) {                      /* root r */
                long long c = C[i][r] + C[r + 1][j];
                if (best < 0 || c < best) best = c;
            }
            C[i][j] = best + pre[j] - pre[i];                  /* every search in the range meets the root */
        }
    printf("%lld\n", C[0][n]);
    return 0;
}
