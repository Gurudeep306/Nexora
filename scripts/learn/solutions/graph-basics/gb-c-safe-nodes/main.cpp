#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> rev(n + 1);
    vector<int> out(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        rev[v].push_back(u);  // who points to v
        out[u]++;             // arrows of u not yet known to be safe
    }
    vector<char> safe(n + 1, 0);
    vector<int> q;
    for (int x = 1; x <= n; x++)
        if (out[x] == 0) q.push_back(x);  // dead ends are safe
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        safe[u] = 1;
        for (int p : rev[u])
            if (--out[p] == 0) q.push_back(p);  // every arrow of p leads to a safe node
    }
    vector<int> res;
    for (int x = 1; x <= n; x++)
        if (safe[x]) res.push_back(x);
    cout << res.size() << '\n';
    for (size_t i = 0; i < res.size(); i++) cout << res[i] << (i + 1 == res.size() ? '\n' : ' ');
    return 0;
}
