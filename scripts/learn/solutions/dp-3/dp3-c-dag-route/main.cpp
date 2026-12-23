#include <bits/stdc++.h>
using namespace std;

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
    vector<int> best(n, -1), prev(n, -1);
    best[0] = 1;
    for (int u : order) {
        if (best[u] < 0) continue;                    // not reachable from city 1
        for (int b : adj[u])
            if (best[u] + 1 > best[b] || (best[u] + 1 == best[b] && u < prev[b])) {
                best[b] = best[u] + 1;
                prev[b] = u;
            }
    }
    if (best[n - 1] < 0) { puts("IMPOSSIBLE"); return 0; }
    vector<int> path;
    for (int x = n - 1; x != -1; x = prev[x]) path.push_back(x + 1);
    reverse(path.begin(), path.end());
    string out = to_string(path.size()) + "\n";
    for (size_t i = 0; i < path.size(); i++) out += (i ? " " : "") + to_string(path[i]);
    puts(out.c_str());
}
