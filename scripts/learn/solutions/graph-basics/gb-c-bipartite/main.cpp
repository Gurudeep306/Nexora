#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    vector<int> col(n + 1, 0), q;
    q.reserve(n);
    for (int s = 1; s <= n; s++) {
        if (col[s]) continue;
        q.clear();
        col[s] = 1;
        q.push_back(s);
        for (size_t h = 0; h < q.size(); h++) {
            int u = q[h];
            for (int v : adj[u]) {
                if (!col[v]) { col[v] = 3 - col[u]; q.push_back(v); }   // forced: the other colour
                else if (col[v] == col[u]) { cout << "NO\n"; return 0; }  // odd cycle
            }
        }
    }
    cout << "YES\n";
    return 0;
}
