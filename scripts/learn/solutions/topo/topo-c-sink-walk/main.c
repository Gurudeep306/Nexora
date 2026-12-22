#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *nxt = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        if (nxt[u] == 0 || v < nxt[u]) nxt[u] = v; // keep the smallest way out of u
    }
    int u, steps = 0;
    scanf("%d", &u);
    while (nxt[u]) { // no cycle, so this stops within n - 1 steps
        u = nxt[u];
        steps++;
    }
    printf("%d %d\n", u, steps);
    return 0;
}
