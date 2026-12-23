#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }
    vector<int> col(n + 1, -1), q;
    for (int s = 1; s <= n; s++) {
        if (col[s] >= 0) continue;                       // every part of the graph
        col[s] = 0; q.assign(1, s);
        for (size_t h = 0; h < q.size(); h++) {
            int u = q[h];
            for (int w : adj[u]) {
                if (col[w] < 0) { col[w] = col[u] ^ 1; q.push_back(w); }   // the other team
                else if (col[w] == col[u]) { cout << "NO\n"; return 0; }   // a clash
            }
        }
    }
    cout << "YES\n";
}
