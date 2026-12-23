#include <stdio.h>

long long a[205], B[205][205];

int main(void) {
    int n;
    scanf("%d", &n);
    a[0] = a[n + 1] = 1;                                   /* walls worth 1 at both ends */
    for (int i = 1; i <= n; i++) scanf("%lld", &a[i]);
    for (int len = 1; len <= n; len++)
        for (int i = 1; i + len - 1 <= n; i++) {
            int j = i + len - 1;
            long long best = 0;
            for (int k = i; k <= j; k++) {                 /* k is burst last */
                long long c = B[i][k - 1] + a[i - 1] * a[k] * a[j + 1] + B[k + 1][j];
                if (c > best) best = c;
            }
            B[i][j] = best;
        }
    printf("%lld\n", B[1][n]);
    return 0;
}
