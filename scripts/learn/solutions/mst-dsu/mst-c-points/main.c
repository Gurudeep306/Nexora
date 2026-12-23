#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *x = malloc(n * sizeof(long long)), *y = malloc(n * sizeof(long long));
    long long *best = malloc(n * sizeof(long long));
    char *done = calloc(n, 1);
    for (int i = 0; i < n; i++) {
        if (scanf("%lld %lld", &x[i], &y[i]) != 2) return 0;
        best[i] = LLONG_MAX;
    }
    best[0] = 0;
    long long total = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int v = 0; v < n; v++)
            if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
        done[u] = 1;
        total += best[u];
        for (int v = 0; v < n; v++) {
            if (done[v]) continue;
            long long c = llabs(x[u] - x[v]) + llabs(y[u] - y[v]); /* computed on the fly */
            if (c < best[v]) best[v] = c;
        }
    }
    printf("%lld\n", total);
    return 0;
}
