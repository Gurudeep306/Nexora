#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<int>> a(n, vector<int>(n));
    for (auto &row : a)
        for (int &x : row) cin >> x;
    const ll INF = LLONG_MAX;
    vector<ll> d(n, INF);
    vector<bool> used(n, false);
    d[0] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int i = 0; i < n; i++) // scan for the closest unfinished town
            if (!used[i] && (u < 0 || d[i] < d[u])) u = i;
        if (d[u] == INF) break;
        used[u] = true;
        for (int v = 0; v < n; v++)
            if (a[u][v] >= 0 && d[u] + a[u][v] < d[v]) d[v] = d[u] + a[u][v];
    }
    for (int i = 0; i < n; i++) cout << (d[i] == INF ? -1 : d[i]) << (i + 1 == n ? '\n' : ' ');
}
