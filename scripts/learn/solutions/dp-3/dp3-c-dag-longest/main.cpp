#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<vector<pair<int, ll>>> adj(n);
    vector<int> indeg(n, 0);
    for (int e = 0; e < m; e++) {
        int a, b;
        ll w;
        scanf("%d %d %lld", &a, &b, &w);
        adj[a - 1].push_back({b - 1, w});
        indeg[b - 1]++;
    }
    vector<int> order;                                // Kahn: tasks with no rule left into them
    for (int u = 0; u < n; u++) if (!indeg[u]) order.push_back(u);
    for (size_t i = 0; i < order.size(); i++)
        for (auto [b, w] : adj[order[i]]) if (--indeg[b] == 0) order.push_back(b);
    vector<ll> best(n, 0);
    for (int u : order)
        for (auto [b, w] : adj[u]) best[b] = max(best[b], best[u] + w);
    printf("%lld\n", *max_element(best.begin(), best.end()));
}
