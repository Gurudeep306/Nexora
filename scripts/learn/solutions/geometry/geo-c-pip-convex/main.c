#include <stdio.h>
#include <stdlib.h>

long long *X, *Y;

long long orient(int i, int j, long long qx, long long qy) { return (X[j] - X[i]) * (qy - Y[i]) - (Y[j] - Y[i]) * (qx - X[i]); }

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    X = malloc(n * sizeof(long long));
    Y = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld %lld", &X[i], &Y[i]);
    scanf("%d", &q);
    while (q--) {
        long long qx, qy;
        scanf("%lld %lld", &qx, &qy);
        long long a = orient(0, 1, qx, qy), b = orient(0, n - 1, qx, qy);
        if (a < 0 || b > 0) { puts("OUTSIDE"); continue; }         /* outside the wedge at P_0 */
        int lo = 1, hi = n - 1;                                    /* find the wedge P_0, P_lo, P_(lo+1) holding Q */
        while (hi - lo > 1) {
            int mid = (lo + hi) / 2;
            if (orient(0, mid, qx, qy) >= 0) lo = mid; else hi = mid;
        }
        long long w = orient(lo, lo + 1, qx, qy);
        if (w < 0) puts("OUTSIDE");
        else if (w == 0 || (lo == 1 && a == 0) || (lo + 1 == n - 1 && b == 0)) puts("BOUNDARY");   /* far edge, or an edge at P_0 */
        else puts("INSIDE");
    }
    free(X); free(Y);
    return 0;
}
