#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    int start = 0, keys = 0;
    for (int y = 0; y < r; y++)
        for (int x = 0; x < c; x++) {
            if (g[y][x] == '@') start = y * c + x;
            if (islower(g[y][x])) keys++;
        }
    int full = (1 << keys) - 1;
    // state = cell * 64 + mask
    vector<int> d(r * c * 64, -1);
    queue<int> q;
    d[start * 64] = 0;
    q.push(start * 64);
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (!q.empty()) {
        int s = q.front();
        q.pop();
        int cell = s / 64, mask = s % 64;
        if (mask == full) { cout << d[s] << '\n'; return 0; }
        int y = cell / c, x = cell % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            char ch = g[ny][nx];
            if (ch == '#') continue;
            if (isupper(ch) && !(mask >> (ch - 'A') & 1)) continue; // locked: no key yet
            int nm = islower(ch) ? mask | 1 << (ch - 'a') : mask;
            int t = (ny * c + nx) * 64 + nm;
            if (d[t] < 0) { d[t] = d[s] + 1; q.push(t); }
        }
    }
    cout << -1 << '\n';
}
