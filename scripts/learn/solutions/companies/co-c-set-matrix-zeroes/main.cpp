#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    vector<vector<int>> g(r, vector<int>(c));
    for (auto &row : g) for (auto &x : row) cin >> x;
    bool row0 = false, col0 = false;
    for (int j = 0; j < c; j++) if (g[0][j] == 0) row0 = true;
    for (int i = 0; i < r; i++) if (g[i][0] == 0) col0 = true;
    for (int i = 1; i < r; i++) for (int j = 1; j < c; j++)
        if (g[i][j] == 0) { g[i][0] = 0; g[0][j] = 0; }       // marks in the first row and column
    for (int i = 1; i < r; i++) for (int j = 1; j < c; j++)
        if (g[i][0] == 0 || g[0][j] == 0) g[i][j] = 0;
    if (row0) for (int j = 0; j < c; j++) g[0][j] = 0;        // the first row and column last
    if (col0) for (int i = 0; i < r; i++) g[i][0] = 0;
    string out;
    for (auto &row : g) for (int j = 0; j < c; j++) out += to_string(row[j]) + (j + 1 < c ? " " : "\n");
    cout << out;
}
