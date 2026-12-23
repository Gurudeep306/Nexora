#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        ind[v]++;
    }
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    size_t head = 0;
    int terms = 0;
    while (head < q.size()) {
        terms++; // one semester takes every free course
        size_t end = q.size();
        for (; head < end; head++)
            for (int v : adj[q[head]]) if (--ind[v] == 0) q.push_back(v);
    }
    cout << ((int)q.size() == n ? terms : -1) << '\n';
}
