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
    vector<int> comp(n + 1, 0), q;
    q.reserve(n);
    int c = 0;
    for (int s = 1; s <= n; s++) {
        if (comp[s]) continue;
        c++;
        q.clear();
        comp[s] = c;  // label every node with its component number
        q.push_back(s);
        for (size_t h = 0; h < q.size(); h++)
            for (int v : adj[q[h]])
                if (!comp[v]) { comp[v] = c; q.push_back(v); }
    }
    int qn;
    cin >> qn;
    string out;
    while (qn--) {
        int a, b;
        cin >> a >> b;
        out += comp[a] == comp[b] ? "YES\n" : "NO\n";
    }
    cout << out;
    return 0;
}
