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
        out[u]++;
        in[v]++;
    }
    int sources = 0, sinks = 0;
    for (int x = 1; x <= n; x++) {
        if (in[x] == 0) sources++;
        if (out[x] == 0) sinks++;
    }
    cout << sources << ' ' << sinks << '\n';
    return 0;
}
