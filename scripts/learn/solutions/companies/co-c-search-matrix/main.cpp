#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    vector<vector<long long>> g(r, vector<long long>(c));
    for (auto &row : g) for (auto &x : row) cin >> x;
    int q; cin >> q;
    string out;
    while (q--) {
        long long x; cin >> x;
        int i = 0, j = c - 1;                    // top-right corner
        bool found = false;
        while (i < r && j >= 0) {
            if (g[i][j] == x) { found = true; break; }
            if (g[i][j] > x) j--;                // this column is too big from here down
            else i++;                            // this row is too small from here left
        }
        out += found ? "YES\n" : "NO\n";
    }
    cout << out;
}
