#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<string> M(n, string(n, '0'));
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        u--, v--;
        M[u][v] = M[v][u] = '1';  // undirected: the table is symmetric
    }
    for (auto &row : M) cout << row << '\n';
    return 0;
}
