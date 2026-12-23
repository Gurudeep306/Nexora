#include <stdio.h>

long long a[105], D[105][105];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int gap = 2; gap < n; gap++)
        for (int i = 0; i + gap < n; i++) {
            int j = i + gap;
            long long best = -1;
            for (int k = i + 1; k < j; k++) {                  /* triangle (i, k, j) on side i-j */
                long long c = D[i][k] + D[k][j] + a[i] * a[k] * a[j];
                if (best < 0 || c < best) best = c;
            }
            D[i][j] = best;
        }
    printf("%lld\n", D[0][n - 1]);
    return 0;
}
