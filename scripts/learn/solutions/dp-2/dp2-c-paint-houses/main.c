#include <stdio.h>

static long long mn(long long a, long long b) { return a < b ? a : b; }

int main(void) {
    int n;
    long long R, G, B;
    scanf("%d %lld %lld %lld", &n, &R, &G, &B);
    for (int i = 1; i < n; i++) {
        long long r, g, b;
        scanf("%lld %lld %lld", &r, &g, &b);
        long long nr = r + mn(G, B), ng = g + mn(R, B), nb = b + mn(R, G);   /* a different colour before */
        R = nr; G = ng; B = nb;
    }
    printf("%lld\n", mn(R, mn(G, B)));
    return 0;
}
