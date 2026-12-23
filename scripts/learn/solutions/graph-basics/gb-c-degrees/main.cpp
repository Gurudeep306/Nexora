#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> deg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        // each edge adds one to both of its ends
        deg[u]++;
        deg[v]++;
    }
    for (int x = 1; x <= n; x++) cout << deg[x] << (x == n ? '\n' : ' ');
    return 0;
}
