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
    enum { WHITE, GREY, BLACK };
    vector<char> color(n + 1, WHITE);
    vector<int> nxt(n + 1, 0), st;  // nxt: next arrow per node
    for (int s = 1; s <= n; s++) {
        if (color[s] != WHITE) continue;
        color[s] = GREY;
        st.push_back(s);
        while (!st.empty()) {
            int u = st.back();
            if (nxt[u] < (int)adj[u].size()) {
                int v = adj[u][nxt[u]++];
                if (color[v] == GREY) { cout << "YES\n"; return 0; }  // an arrow back into the current path
                if (color[v] == WHITE) { color[v] = GREY; st.push_back(v); }
            } else {
                color[u] = BLACK;  // fully explored
                st.pop_back();
            }
        }
    }
    cout << "NO\n";
    return 0;
}
