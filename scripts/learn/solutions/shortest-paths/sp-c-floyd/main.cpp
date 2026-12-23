#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX / 4;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<ll>> d(n + 1, vector<ll>(n + 1, INF));
    for (int i = 1; i <= n; i++) d[i][i] = 0;
    for (int i = 0; i < m; i++) {
        int u, v;
        ll w;
        cin >> u >> v >> w;
        d[u][v] = d[v][u] = min(d[u][v], w); // keep the shortest parallel road
    }
    for (int k = 1; k <= n; k++) // allow k as a middle stop
        for (int i = 1; i <= n; i++) {
            if (d[i][k] == INF) continue;
            for (int j = 1; j <= n; j++) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
        }
    int q;
    cin >> q;
    string out;
    while (q--) {
        int a, b;
        cin >> a >> b;
        out += to_string(d[a][b] >= INF ? -1 : d[a][b]) + '\n';
    }
    cout << out;
}
