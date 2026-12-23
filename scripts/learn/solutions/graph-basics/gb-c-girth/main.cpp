#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    const int INF = 1e9;
    int best = INF;
    vector<int> dist(n + 1), par(n + 1), q(n + 1);
    for (int s = 1; s <= n; s++) {
        fill(dist.begin(), dist.end(), -1);
        int head = 0, tail = 0;
        dist[s] = 0;
        par[s] = 0;
        q[tail++] = s;
        while (head < tail) {
            int u = q[head++];
            if (2 * dist[u] + 1 >= best) break;  // nothing deeper can make a shorter loop
            for (int v : adj[u]) {
                if (dist[v] == -1) { dist[v] = dist[u] + 1; par[v] = u; q[tail++] = v; }
                else if (par[u] != v) best = min(best, dist[u] + dist[v] + 1);  // two waves meet
            }
        }
    }
    cout << (best < INF ? best : -1) << '\n';
    return 0;
}
