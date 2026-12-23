#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *deg = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        /* each edge adds one to both of its ends */
        deg[u]++;
        deg[v]++;
    }
    for (int x = 1; x <= n; x++) printf("%d%c", deg[x], x == n ? '\n' : ' ');
    free(deg);
    return 0;
}
