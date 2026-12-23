#include <stdio.h>

#define MAXN 20005
#define LOG 15
int up[LOG][MAXN], depth[MAXN];
long long dist[MAXN];                              /* length from the capital */

int lca(int u, int v) {
    if (depth[u] < depth[v]) { int t = u; u = v; v = t; }
    for (int k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)
        if (k & 1) u = up[b][u];
    if (u == v) return u;
    for (int b = LOG - 1; b >= 0; b--)
        if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
    return up[0][u];
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    up[0][1] = 1;
    for (int v = 2; v <= n; v++) {
        long long w;
        scanf("%d %lld", &up[0][v], &w);
        depth[v] = depth[up[0][v]] + 1;
        dist[v] = dist[up[0][v]] + w;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 1; v <= n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
    while (q--) {
        int u, v;
        scanf("%d %d", &u, &v);
        printf("%lld\n", dist[u] + dist[v] - 2 * dist[lca(u, v)]);
    }
    return 0;
}
