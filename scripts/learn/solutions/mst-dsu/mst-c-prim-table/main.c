#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc((size_t)n * n * sizeof(int));
    for (long i = 0; i < (long)n * n; i++) if (scanf("%d", &a[i]) != 1) return 0;
    long long *best = malloc(n * sizeof(long long));
    char *done = calloc(n, 1);
    for (int i = 0; i < n; i++) best[i] = LLONG_MAX;
    best[0] = 0;
    long long total = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int v = 0; v < n; v++) /* the cheapest building to attach next */
            if (!done[v] && (u < 0 || best[v] < best[u])) u = v;
        done[u] = 1;
        total += best[u];
        for (int v = 0; v < n; v++)
            if (!done[v] && a[(long)u * n + v] < best[v]) best[v] = a[(long)u * n + v];
    }
    printf("%lld\n", total);
    return 0;
}
