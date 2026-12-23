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
    vector<int> tin(n + 1), tout(n + 1), parent(n + 1, 0), nxt(n + 1, 0);  // nxt: progress through the list
    int timer = 1;
    tin[1] = 1;
    vector<int> st = {1};
    while (!st.empty()) {
        int u = st.back();
        if (nxt[u] < (int)adj[u].size()) {
            int v = adj[u][nxt[u]++];
            if (v != parent[u]) { parent[v] = u; tin[v] = ++timer; st.push_back(v); }  // enter v
        } else {
            tout[u] = ++timer;  // leave u: its whole subtree is done
            st.pop_back();
        }
    }
    int q;
    cin >> q;
    string out;
    while (q--) {
        int a, b;
        cin >> a >> b;
        out += (tin[a] <= tin[b] && tout[b] <= tout[a]) ? "YES\n" : "NO\n";
    }
    cout << out;
    return 0;
}
