#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *gas = malloc(sizeof(long long) * n), *cost = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &gas[i]);
    for (int i = 0; i < n; i++) scanf("%lld", &cost[i]);
    long long total = 0, tank = 0;
    int start = 0;
    for (int i = 0; i < n; i++) {
        total += gas[i] - cost[i];
        tank += gas[i] - cost[i];
        if (tank < 0) { start = i + 1; tank = 0; }   /* no pump from start to i can work */
    }
    printf("%d\n", total < 0 ? -1 : start);
    free(gas); free(cost);
    return 0;
}
