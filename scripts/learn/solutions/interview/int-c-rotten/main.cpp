#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int R, C; cin >> R >> C;
    vector<vector<int>> g(R, vector<int>(C));
    queue<pair<int, int>> q;
    int fresh = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            cin >> g[r][c];
            if (g[r][c] == 2) q.push({r, c});      // every spoilt mango starts at once
            else if (g[r][c] == 1) fresh++;
        }
    int minute = 0, dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty() && fresh > 0) {
        minute++;                                   // one layer = one minute
        for (int s = q.size(); s > 0; s--) {
            auto [r, c] = q.front(); q.pop();
            for (int d = 0; d < 4; d++) {
                int x = r + dr[d], y = c + dc[d];
                if (x >= 0 && x < R && y >= 0 && y < C && g[x][y] == 1) {
                    g[x][y] = 2; fresh--; q.push({x, y});
                }
            }
        }
    }
    cout << (fresh == 0 ? minute : -1) << "\n";
}
