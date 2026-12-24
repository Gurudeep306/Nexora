#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m, q;
    if (scanf("%d %d %d", &n, &m, &q) != 3) return 0;
    int W = m + 1;
    long long *P = calloc((size_t)(n + 1) * W, sizeof *P);   /* P[i * W + j] */
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++) {
            long long x;
            scanf("%lld", &x);
            P[i * W + j] = x + P[(i - 1) * W + j] + P[i * W + j - 1] - P[(i - 1) * W + j - 1];
        }
    while (q--) {
        int r1, c1, r2, c2;
        scanf("%d %d %d %d", &r1, &c1, &r2, &c2);
        long long s = P[r2 * W + c2] - P[(r1 - 1) * W + c2] - P[r2 * W + c1 - 1] + P[(r1 - 1) * W + c1 - 1];
        printf("%lld\n", s);
    }
    free(P);
    return 0;
}
