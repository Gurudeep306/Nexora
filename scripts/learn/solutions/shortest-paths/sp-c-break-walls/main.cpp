#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    int src = 0, dst = 0;
    for (int y = 0; y < r; y++)
        for (int x = 0; x < c; x++) {
            if (g[y][x] == 'S') src = y * c + x;
            if (g[y][x] == 'T') dst = y * c + x;
        }
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    vector<int> d(r * c, INT_MAX);
    deque<int> dq;
    d[src] = 0;
    dq.push_back(src);
    while (!dq.empty()) {
        int i = dq.front();
        dq.pop_front();
        int y = i / c, x = i % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int j = ny * c + nx, w = g[ny][nx] == '#'; // entering a wall breaks it
            if (d[i] + w < d[j]) {
                d[j] = d[i] + w;
                if (w == 0) dq.push_front(j);
                else dq.push_back(j);
            }
        }
    }
    cout << d[dst] << '\n';
}
