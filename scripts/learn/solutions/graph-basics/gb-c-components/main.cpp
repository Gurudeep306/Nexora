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
    vector<char> seen(n + 1, 0);
    vector<int> q;
    q.reserve(n);
    int count = 0;
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        count++;  // a fresh start = a new component
        q.clear();
        seen[s] = 1;
        q.push_back(s);
        for (size_t h = 0; h < q.size(); h++)
            for (int v : adj[q[h]])
                if (!seen[v]) { seen[v] = 1; q.push_back(v); }
    }
    cout << count << '\n';
    return 0;
}
