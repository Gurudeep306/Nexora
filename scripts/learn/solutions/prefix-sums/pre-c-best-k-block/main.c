#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *P = malloc(sizeof(long long) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    long long best = LLONG_MIN;
    for (int i = 0; i + k <= n; i++) if (P[i + k] - P[i] > best) best = P[i + k] - P[i];
    printf("%lld\n", best);
    return 0;
}
