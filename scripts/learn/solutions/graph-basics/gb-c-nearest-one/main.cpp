#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto &row : g) cin >> row;
    vector<vector<int>> dist(R, vector<int>(C, -1));
    vector<pair<int, int>> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (g[r][c] == '1') { dist[r][c] = 0; q.push_back({r, c}); }  // every 1 is a source
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    for (size_t h = 0; h < q.size(); h++) {
        auto [r, c] = q[h];
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push_back({nr, nc});
            }
        }
    }
    string out;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            out += to_string(dist[r][c]);
            out += (c + 1 == C ? '\n' : ' ');
        }
    cout << out;
    return 0;
}
