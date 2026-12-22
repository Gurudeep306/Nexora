#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *g = malloc(sizeof(long long) * n), *c = malloc(sizeof(long long) * n), total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &g[i]); total += g[i]; }
    for (int i = 0; i < n; i++) { scanf("%lld", &c[i]); total -= c[i]; }
    if (total < 0) { printf("-1\n"); return 0; }       /* not enough fuel overall */
    int start = 0; long long tank = 0;
    for (int i = 0; i < n; i++) {
        tank += g[i] - c[i];
        if (tank < 0) { start = i + 1; tank = 0; }     /* nothing in [start, i] works */
    }
    printf("%d\n", start);
    free(g); free(c);
    return 0;
}
