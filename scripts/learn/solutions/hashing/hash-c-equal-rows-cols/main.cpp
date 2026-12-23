#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<int>> g(n, vector<int>(n));
    for (auto& r : g) for (auto& x : r) cin >> x;
    map<vector<int>, int> rows;                 // a whole row is the key
    for (auto& r : g) rows[r]++;
    long long ans = 0;
    for (int c = 0; c < n; c++) {
        vector<int> col(n);
        for (int r = 0; r < n; r++) col[r] = g[r][c];
        auto it = rows.find(col);
        if (it != rows.end()) ans += it->second;
    }
    cout << ans << '\n';
}
