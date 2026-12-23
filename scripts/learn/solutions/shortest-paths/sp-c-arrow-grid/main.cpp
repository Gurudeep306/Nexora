#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    const string dirs = "RLDU";
    int dy[] = {0, 0, 1, -1}, dx[] = {1, -1, 0, 0};
    vector<int> d(r * c, INT_MAX);
    deque<int> dq;
    d[0] = 0;
    dq.push_back(0);
    while (!dq.empty()) {
        int i = dq.front();
        dq.pop_front();
        int y = i / c, x = i % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int w = g[y][x] == dirs[k] ? 0 : 1; // follow the sign, or change it
            int j = ny * c + nx;
            if (d[i] + w < d[j]) {
                d[j] = d[i] + w;
                if (w == 0) dq.push_front(j);
                else dq.push_back(j);
            }
        }
    }
    cout << d[r * c - 1] << '\n';
}
