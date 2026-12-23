#include <bits/stdc++.h>
using namespace std;

int LOG;
vector<vector<int>> up;
vector<int> depth;

int lca(int u, int v) {
    if (depth[u] < depth[v]) swap(u, v);
    for (int k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)
        if (k & 1) u = up[b][u];
    if (u == v) return u;
    for (int b = LOG - 1; b >= 0; b--)
        if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
    return up[0][u];
}

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    LOG = 1;
    while ((1 << LOG) <= n) LOG++;
    up.assign(LOG, vector<int>(n + 1));
    depth.assign(n + 1, 0);
    vector<long long> dist(n + 1, 0);              // length from the capital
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
}
