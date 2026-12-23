#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    long long *P = malloc(sizeof(long long) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%lld\n", l <= r ? P[r + 1] - P[l] : P[n] - P[l] + P[r + 1]);
    }
    return 0;
}
