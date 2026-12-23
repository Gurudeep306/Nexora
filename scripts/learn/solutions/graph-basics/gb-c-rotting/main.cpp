#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto &row : g) cin >> row;
    vector<pair<int, int>> q;
    int fresh = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] == '2') q.push_back({r, c});  // every rotten orange starts at minute 0
            else if (g[r][c] == '1') fresh++;
        }
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    size_t head = 0;
    int minutes = 0;
    while (head < q.size() && fresh > 0) {
        minutes++;  // one ring of the BFS = one minute
        size_t end = q.size();
        for (; head < end; head++) {
            auto [r, c] = q[head];
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == '1') {
                    g[nr][nc] = '2';
                    fresh--;
                    q.push_back({nr, nc});
                }
            }
        }
    }
    cout << (fresh == 0 ? minutes : -1) << '\n';
    return 0;
}
