#include <bits/stdc++.h>
using namespace std;

int main() {
    int N, r1, c1, r2, c2;
    cin >> N >> r1 >> c1 >> r2 >> c2;
    vector<vector<int>> dist(N + 1, vector<int>(N + 1, -1));
    const int dr[8] = {1, 2, -1, -2, 1, 2, -1, -2};
    const int dc[8] = {2, 1, 2, 1, -2, -1, -2, -1};
    queue<pair<int, int>> q;
    dist[r1][c1] = 0;
    q.push({r1, c1});
    while (!q.empty() && dist[r2][c2] == -1) {
        auto [r, c] = q.front();
        q.pop();
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 1 && nr <= N && nc >= 1 && nc <= N && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push({nr, nc});
            }
        }
    }
    cout << dist[r2][c2] << '\n';
    return 0;
}
