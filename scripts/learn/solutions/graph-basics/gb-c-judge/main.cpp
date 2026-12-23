#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> in(n + 1, 0), out(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        out[u]++;  // u trusts someone
        in[v]++;   // v is trusted by one more person
    }
    int ans = -1;
    for (int x = 1; x <= n; x++)
        if (in[x] == n - 1 && out[x] == 0) { ans = x; break; }
    cout << ans << '\n';
    return 0;
}
