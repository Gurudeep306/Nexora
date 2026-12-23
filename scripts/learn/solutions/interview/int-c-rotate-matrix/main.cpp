#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<vector<long long>> m(n, vector<long long>(n));
    for (auto& row : m) for (auto& x : row) cin >> x;
    for (int r = 0; r < n; r++)
        for (int c = r + 1; c < n; c++) swap(m[r][c], m[c][r]);   // transpose
    for (auto& row : m) reverse(row.begin(), row.end());          // then mirror each row
    string out;
    for (auto& row : m) {
        for (int c = 0; c < n; c++) out += to_string(row[c]) + (c + 1 < n ? " " : "\n");
    }
    cout << out;
}
