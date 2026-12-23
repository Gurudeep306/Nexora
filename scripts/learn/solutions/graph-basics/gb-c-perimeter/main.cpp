#include <bits/stdc++.h>
using namespace std;

int main() {
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto &row : g) cin >> row;
    auto land = [&](int r, int c) { return r >= 0 && r < R && c >= 0 && c < C && g[r][c] == '1'; };
    long long p = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '1') continue;
            // a side not facing another land cell is part of the outline
            p += !land(r - 1, c) + !land(r + 1, c) + !land(r, c - 1) + !land(r, c + 1);
        }
    cout << p << '\n';
    return 0;
}
