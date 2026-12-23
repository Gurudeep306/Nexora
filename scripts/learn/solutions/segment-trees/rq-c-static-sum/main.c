#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    long long *P = calloc(n + 1, sizeof *P);     /* P[i] = a[1] + ... + a[i] */
    for (int i = 1; i <= n; i++) {
        long long x;
        scanf("%lld", &x);
        P[i] = P[i - 1] + x;
    }
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%lld\n", P[r] - P[l - 1]);
    }
    free(P);
    return 0;
}
