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
    int s;
    cin >> s;
    for (auto &a : adj) sort(a.begin(), a.end());  // neighbours in increasing order
    vector<char> seen(n + 1, 0);
    vector<int> q;
    q.reserve(n);
    seen[s] = 1;
    q.push_back(s);
    for (size_t head = 0; head < q.size(); head++) {
        int u = q[head];
        for (int v : adj[u])
            if (!seen[v]) { seen[v] = 1; q.push_back(v); }  // mark on push
    }
    for (size_t i = 0; i < q.size(); i++) cout << q[i] << (i + 1 == q.size() ? '\n' : ' ');
    return 0;
}
