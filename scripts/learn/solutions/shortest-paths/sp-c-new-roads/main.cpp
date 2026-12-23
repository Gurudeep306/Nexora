#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<ll>> d(n, vector<ll>(n));
    for (auto &row : d)
        for (ll &x : row) cin >> x;
    int k;
    cin >> k;
    for (int q = 0; q < k; q++) {
        int a, b;
        ll c;
        cin >> a >> b >> c;
        a--, b--;
        if (c < d[a][b])
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) // use the new road once, in either direction
                    d[i][j] = min({d[i][j], d[i][a] + c + d[b][j], d[i][b] + c + d[a][j]});
        ll sum = 0;
        for (auto &row : d)
            for (ll x : row) sum += x;
        cout << sum / 2 << (q + 1 == k ? '\n' : ' ');
    }
}
