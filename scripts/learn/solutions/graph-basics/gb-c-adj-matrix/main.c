#include <stdio.h>
#include <string.h>

static char M[300][301];

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0; i < n; i++) {
        memset(M[i], '0', n);
        M[i][n] = '\0';
    }
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        u--;
        v--;
        M[u][v] = M[v][u] = '1'; /* undirected: the table is symmetric */
    }
    for (int i = 0; i < n; i++) puts(M[i]);
    return 0;
}
