#include <stdio.h>

static char r[205][205];

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0; i < n; i++) r[i][i] = 1;
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        r[u - 1][v - 1] = 1;
    }
    for (int k = 0; k < n; k++)
        for (int i = 0; i < n; i++)
            if (r[i][k]) /* i reaches k, so i reaches all that k reaches */
                for (int j = 0; j < n; j++) if (r[k][j]) r[i][j] = 1;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) putchar('0' + r[i][j]);
        putchar('\n');
    }
    return 0;
}
