#include <stdio.h>

static int d[205][205];

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    const int INF = 100000000; /* twice this still fits in an int */
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++) d[i][j] = i == j ? 0 : INF;
    for (int i = 0; i < m; i++) {
        int u, v, w;
        scanf("%d %d %d", &u, &v, &w);
        if (w < d[u][v]) d[u][v] = d[v][u] = w;
    }
    int L;
    scanf("%d", &L);
    for (int k = 1; k <= n; k++)
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++)
                if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
    int best = 1 << 30, who = -1;
    for (int i = 1; i <= n; i++) {
        int cnt = 0;
        for (int j = 1; j <= n; j++) cnt += j != i && d[i][j] <= L;
        if (cnt <= best) { best = cnt; who = i; } /* "<=" lets the largest number win ties */
    }
    printf("%d\n", who);
    return 0;
}
