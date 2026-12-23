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
    }
    for (auto &a : adj) sort(a.begin(), a.end());
    vector<char> seen(n + 1, 0);
    vector<int> post;
    vector<pair<int, int>> st;
    for (int r = 1; r <= n; r++) {
        if (seen[r]) continue;
        seen[r] = 1;
        st.push_back({r, 0});
        while (!st.empty()) {
            auto &[u, i] = st.back();
            if (i < (int)adj[u].size()) {
                int v = adj[u][i++];
                if (!seen[v]) {
                    seen[v] = 1;
                    st.push_back({v, 0});
                }
            } else {
                post.push_back(u); // u finishes: everything it reaches is done
                st.pop_back();
            }
        }
    }
    reverse(post.begin(), post.end());
    for (int i = 0; i < n; i++) cout << post[i] << (i + 1 < n ? ' ' : '\n');
}
