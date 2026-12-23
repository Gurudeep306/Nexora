#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *g = malloc(sizeof(long long) * n), *c = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &g[i]);
    for (int i = 0; i < n; i++) scanf("%lld", &c[i]);
    long long total = 0, tank = 0; int start = 0;
    for (int i = 0; i < n; i++) {
        total += g[i] - c[i];
        tank += g[i] - c[i];
        if (tank < 0) { start = i + 1; tank = 0; }  /* starts up to i all fail */
    }
    printf("%d\n", total < 0 ? -1 : start);
    return 0;
}
