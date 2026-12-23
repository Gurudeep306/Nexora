#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    int LOG = 1;
    while ((1 << LOG) <= n) LOG++;
    vector<vector<int>> up(LOG, vector<int>(n + 1));
    vector<int> depth(n + 1, 0);
    up[0][1] = 1;                                   // the root points to itself
    for (int v = 2; v <= n; v++) {
        scanf("%d", &up[0][v]);
        depth[v] = depth[up[0][v]] + 1;
    }
    for (int b = 1; b < LOG; b++)
        for (int v = 1; v <= n; v++) up[b][v] = up[b - 1][up[b - 1][v]];
    while (q--) {
        int u, v;
        scanf("%d %d", &u, &v);
        if (depth[u] < depth[v]) swap(u, v);
        for (int k = depth[u] - depth[v], b = 0; k; b++, k >>= 1)   // level the depths
            if (k & 1) u = up[b][u];
        if (u != v) {
            for (int b = LOG - 1; b >= 0; b--)                       // biggest jumps first
                if (up[b][u] != up[b][v]) { u = up[b][u]; v = up[b][v]; }
            u = up[0][u];
        }
        printf("%d\n", u);
    }
}
