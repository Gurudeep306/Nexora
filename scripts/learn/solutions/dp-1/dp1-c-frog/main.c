#include <stdio.h>
#include <stdlib.h>

long long dist(long long a, long long b) { return a > b ? a - b : b - a; }

int main(void) {
    int n;
    scanf("%d", &n);
    long long *h = malloc(sizeof(long long) * n), *cost = calloc(n, sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld", &h[i]);
    for (int j = 1; j < n; j++) {
        cost[j] = cost[j - 1] + dist(h[j], h[j - 1]);                 /* from j - 1 */
        if (j >= 2) {
            long long c2 = cost[j - 2] + dist(h[j], h[j - 2]);        /* from j - 2 */
            if (c2 < cost[j]) cost[j] = c2;
        }
    }
    printf("%lld\n", cost[n - 1]);
    free(h); free(cost);
    return 0;
}
