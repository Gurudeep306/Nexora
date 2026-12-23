#include <stdio.h>
#include <limits.h>

static long long w[105][105], d[105][105];

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    const long long INF = LLONG_MAX / 4;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++) w[i][j] = INF;
    for (int i = 0; i < m; i++) {
        int u, v;
        long long c;
        scanf("%d %d %lld", &u, &v, &c);
        if (c < w[u][v]) w[u][v] = w[v][u] = c;
    }
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++) d[i][j] = i == j ? 0 : w[i][j];
    long long best = INF;
    for (int k = 1; k <= n; k++) {
        /* d[i][j] still avoids k and every node above it */
        for (int i = 1; i < k; i++) {
            if (w[k][i] == INF) continue;
            for (int j = i + 1; j < k; j++)
                if (w[j][k] != INF && d[i][j] != INF && d[i][j] + w[j][k] + w[k][i] < best)
                    best = d[i][j] + w[j][k] + w[k][i];
        }
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++)
                if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
    }
    printf("%lld\n", best == INF ? -1 : best);
    return 0;
}
