#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    int LOG = 1;
    while ((1 << LOG) <= n) LOG++;
    const int INF = INT_MAX;
    vector<vector<int>> up(LOG, vector<int>(n + 1)), mn(LOG, vector<int>(n + 1, INF));
    vector<int> depth(n + 1, 0);
    up[0][1] = 1;
    for (int v = 2; v <= n; v++) {
        scanf("%d %d", &up[0][v], &mn[0][v]);       // mn[b][v]: weakest bridge on the jump up[b][v]
        depth[v] = depth[up[0][v]] + 1;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 1; v <= n; v++) {
            up[b][v] = up[b - 1][up[b - 1][v]];
            mn[b][v] = min(mn[b - 1][v], mn[b - 1][up[b - 1][v]]);
        }
    while (q--) {
        int u, v, best = INF;
        scanf("%d %d", &u, &v);
        if (depth[u] < depth[v]) swap(u, v);
        for (int k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)
            if (k & 1) { best = min(best, mn[b][u]); u = up[b][u]; }
        if (u != v) {
            for (int b = LOG - 1; b >= 0; b--)
                if (up[b][u] != up[b][v]) {
                    best = min({best, mn[b][u], mn[b][v]});
                    u = up[b][u]; v = up[b][v];
                }
            best = min({best, mn[0][u], mn[0][v]});   // the last two bridges
        }
        printf("%d\n", best);
    }
}
