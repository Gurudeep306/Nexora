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
        adj[u].push_back(v);  // u's posts reach v
    }
    int s;
    cin >> s;
    vector<char> seen(n + 1, 0);
    vector<int> st = {s};
    seen[s] = 1;
    int count = 1;
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        for (int v : adj[u])
            if (!seen[v]) { seen[v] = 1; count++; st.push_back(v); }  // counted once
    }
    cout << count << '\n';
    return 0;
}
