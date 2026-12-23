#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    vector<int> dist(r * c, -1);
    deque<int> q;
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) if (g[i][j] == 'S') { dist[i * c + j] = 0; q.push_back(i * c + j); }
    int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1};
    while (!q.empty()) {
        int cell = q.front(); q.pop_front();
        int x = cell / c, y = cell % c;
        if (g[x][y] == 'T') { cout << dist[cell] << "\n"; return 0; }   // first arrival is the shortest
        for (int d = 0; d < 4; d++) {
            int nx = x + dx[d], ny = y + dy[d];
            if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] == '#' || dist[nx * c + ny] >= 0) continue;
            dist[nx * c + ny] = dist[cell] + 1;                          // mark when pushed
            q.push_back(nx * c + ny);
        }
    }
    cout << -1 << "\n";
}
