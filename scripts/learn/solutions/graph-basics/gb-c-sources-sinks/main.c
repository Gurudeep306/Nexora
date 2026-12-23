#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *in = calloc(n + 1, sizeof(int));
    int *out = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        out[u]++;
        in[v]++;
    }
    int sources = 0, sinks = 0;
    for (int x = 1; x <= n; x++) {
        if (in[x] == 0) sources++;
        if (out[x] == 0) sinks++;
    }
    printf("%d %d\n", sources, sinks);
    free(in);
    free(out);
    return 0;
}
