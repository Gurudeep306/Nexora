#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c, k;
    cin >> r >> c >> k;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    vector<int> best(r * c, -1); // most blasts left on arrival so far
    queue<array<int, 3>> q;      // cell, blasts left, steps
    best[0] = k;
    q.push({0, k, 0});
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (!q.empty()) {
        auto [cell, left, steps] = q.front();
        q.pop();
        if (cell == r * c - 1) { cout << steps << '\n'; return 0; }
        int y = cell / c, x = cell % c;
        for (int t = 0; t < 4; t++) {
            int ny = y + dy[t], nx = x + dx[t];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int nl = left - (g[ny][nx] == '1'), j = ny * c + nx;
            if (nl >= 0 && nl > best[j]) { // only an arrival with more blasts left is worth keeping
                best[j] = nl;
                q.push({j, nl, steps + 1});
            }
        }
    }
    cout << -1 << '\n';
}
