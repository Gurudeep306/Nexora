#include <bits/stdc++.h>
using namespace std;
const int MOD = 1000000007;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (int e = 0; e < m; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        adj[a - 1].push_back(b - 1);
        indeg[b - 1]++;
    }
    vector<int> order;
    for (int u = 0; u < n; u++) if (!indeg[u]) order.push_back(u);
    for (size_t i = 0; i < order.size(); i++)
        for (int b : adj[order[i]]) if (--indeg[b] == 0) order.push_back(b);
    vector<int> ways(n, 0);
    ways[0] = 1;
    for (int u : order)
        if (ways[u])
            for (int b : adj[u]) ways[b] = (ways[b] + ways[u]) % MOD;   // routes whose last step is u -> b
    printf("%d\n", ways[n - 1]);
}
