#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n * n);
    for (int i = 0; i < n * n; i++) scanf("%d", &a[i]);
    long long *d = malloc(sizeof(long long) * n);
    char *used = calloc(n, 1);
    for (int i = 0; i < n; i++) d[i] = LLONG_MAX;
    d[0] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int i = 0; i < n; i++) /* scan for the closest unfinished town */
            if (!used[i] && (u < 0 || d[i] < d[u])) u = i;
        if (d[u] == LLONG_MAX) break;
        used[u] = 1;
        for (int v = 0; v < n; v++) {
            int w = a[u * n + v];
            if (w >= 0 && d[u] + w < d[v]) d[v] = d[u] + w;
        }
    }
    for (int i = 0; i < n; i++) printf("%lld%c", d[i] == LLONG_MAX ? -1 : d[i], i + 1 == n ? '\n' : ' ');
    return 0;
}
