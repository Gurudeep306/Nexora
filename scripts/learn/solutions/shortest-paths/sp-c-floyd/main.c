#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

static long long d[305][305];

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    const long long INF = LLONG_MAX / 4;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++) d[i][j] = i == j ? 0 : INF;
    for (int i = 0; i < m; i++) {
        int u, v;
        long long w;
        scanf("%d %d %lld", &u, &v, &w);
        if (w < d[u][v]) d[u][v] = d[v][u] = w; /* keep the shortest parallel road */
    }
    for (int k = 1; k <= n; k++) /* allow k as a middle stop */
        for (int i = 1; i <= n; i++) {
            if (d[i][k] == INF) continue;
            for (int j = 1; j <= n; j++)
                if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
        }
    int q;
    scanf("%d", &q);
    while (q--) {
        int a, b;
        scanf("%d %d", &a, &b);
        printf("%lld\n", d[a][b] >= INF ? -1 : d[a][b]);
    }
    return 0;
}
