#include <stdio.h>

long long t[500][500], best[500];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) for (int j = 0; j <= i; j++) scanf("%lld", &t[i][j]);
    for (int j = 0; j < n; j++) best[j] = t[n - 1][j];   /* from the bottom row */
    for (int i = n - 2; i >= 0; i--)
        for (int j = 0; j <= i; j++) {
            long long m = best[j] < best[j + 1] ? best[j] : best[j + 1];   /* better child */
            best[j] = t[i][j] + m;
        }
    printf("%lld\n", best[0]);
    return 0;
}
