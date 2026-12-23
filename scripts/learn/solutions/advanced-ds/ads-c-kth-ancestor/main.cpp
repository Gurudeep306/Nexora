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
        int v, k;
        scanf("%d %d", &v, &k);
        if (k > depth[v]) { puts("-1"); continue; }
        for (int b = 0; k; b++, k >>= 1)
            if (k & 1) v = up[b][v];
        printf("%d\n", v);
    }
}
