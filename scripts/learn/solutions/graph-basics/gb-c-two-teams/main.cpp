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
    vector<int> team(n + 1, 0), q;
    q.reserve(n);
    for (int s = 1; s <= n; s++) {  // increasing order: s is the smallest of its new group
        if (team[s]) continue;
        q.clear();
        team[s] = 1;
        q.push_back(s);
        for (size_t h = 0; h < q.size(); h++) {
            int u = q[h];
            for (int v : adj[u]) {
                if (!team[v]) { team[v] = 3 - team[u]; q.push_back(v); }
                else if (team[v] == team[u]) { cout << "IMPOSSIBLE\n"; return 0; }
            }
        }
    }
    for (int x = 1; x <= n; x++) cout << team[x] << (x == n ? '\n' : ' ');
    return 0;
}
