#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    vector<vector<int>> cells(26);
    int st = 0;
    for (int y = 0; y < r; y++)
        for (int x = 0; x < c; x++) {
            char ch = g[y][x];
            if (ch == 'S') st = y * c + x;
            if (islower(ch)) cells[ch - 'a'].push_back(y * c + x);
        }
    vector<int> d(r * c, -1);
    d[st] = 0;
    queue<int> q;
    q.push(st);
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    auto visit = [&](int to, int from) {
        if (g[to / c][to % c] != '#' && d[to] < 0) { d[to] = d[from] + 1; q.push(to); }
    };
    while (!q.empty()) {
        int cur = q.front();
        q.pop();
        int y = cur / c, x = cur % c;
        if (g[y][x] == 'E') { cout << d[cur] << '\n'; return 0; }
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny >= 0 && ny < r && nx >= 0 && nx < c) visit(ny * c + nx, cur);
        }
        if (islower(g[y][x])) {
            auto &list = cells[g[y][x] - 'a'];
            for (int to : list) visit(to, cur);
            list.clear(); // this letter's jumps are used up
        }
    }
    cout << -1 << '\n';
}
