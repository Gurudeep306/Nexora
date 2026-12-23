#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX / 4;

int main() {
    int n, m;
    cin >> n >> m;
    vector<vector<ll>> w(n + 1, vector<ll>(n + 1, INF));
    for (int i = 0; i < m; i++) {
        int u, v;
        ll c;
        cin >> u >> v >> c;
        w[u][v] = w[v][u] = min(w[u][v], c);
    }
    vector<vector<ll>> d = w;
    for (int i = 1; i <= n; i++) d[i][i] = 0;
    ll best = INF;
    for (int k = 1; k <= n; k++) {
        // d[i][j] still avoids k and every node above it
        for (int i = 1; i < k; i++) {
            if (w[k][i] == INF) continue;
            for (int j = i + 1; j < k; j++)
                if (w[j][k] != INF && d[i][j] != INF) best = min(best, d[i][j] + w[j][k] + w[k][i]);
        }
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
    }
    cout << (best == INF ? -1 : best) << '\n';
}
