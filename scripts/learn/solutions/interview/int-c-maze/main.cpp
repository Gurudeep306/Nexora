#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int R, C; cin >> R >> C;
    vector<string> g(R);
    for (auto &row : g) cin >> row;
    vector<int> dist(R * C, -1);
    queue<int> q;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (g[r][c] == 'S') { dist[r * C + c] = 0; q.push(r * C + c); }
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!q.empty()) {
        int cell = q.front(); q.pop();
        int r = cell / C, c = cell % C;
        if (g[r][c] == 'E') { cout << dist[cell] << "\n"; return 0; }   // first time = fewest steps
        for (int d = 0; d < 4; d++) {
            int x = r + dr[d], y = c + dc[d];
            if (x >= 0 && x < R && y >= 0 && y < C && g[x][y] != '#' && dist[x * C + y] < 0) {
                dist[x * C + y] = dist[cell] + 1;                         // mark when pushed
                q.push(x * C + y);
            }
        }
    }
    cout << -1 << "\n";
}
