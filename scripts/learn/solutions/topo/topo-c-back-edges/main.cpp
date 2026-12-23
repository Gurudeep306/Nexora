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
    vector<char> color(n + 1, 0); // 0 white, 1 grey, 2 black
    vector<pair<int, int>> st;
    long long back = 0;
    for (int r = 1; r <= n; r++) {
        if (color[r]) continue;
        color[r] = 1;
        st.push_back({r, 0});
        while (!st.empty()) {
            auto &[u, i] = st.back();
            if (i < (int)adj[u].size()) {
                int v = adj[u][i++];
                if (color[v] == 0) {
                    color[v] = 1;
                    st.push_back({v, 0});
                } else if (color[v] == 1) {
                    back++; // v is on the current path: a cycle closes
                }
            } else {
                color[u] = 2;
                st.pop_back();
            }
        }
    }
    cout << back << '\n';
}
