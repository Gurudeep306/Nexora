#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *h = malloc(sizeof(long long) * n), *cost = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &h[i]);
    cost[0] = 0;
    for (int j = 1; j < n; j++) {
        cost[j] = LLONG_MAX;
        for (int i = (j - k > 0 ? j - k : 0); i < j; i++) {    /* the last jump came from i */
            long long d = h[j] > h[i] ? h[j] - h[i] : h[i] - h[j];
            if (cost[i] + d < cost[j]) cost[j] = cost[i] + d;
        }
    }
    printf("%lld\n", cost[n - 1]);
    free(h); free(cost);
    return 0;
}
