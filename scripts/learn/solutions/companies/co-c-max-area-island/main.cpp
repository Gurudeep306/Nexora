#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    int best = 0, dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1};
    vector<pair<int, int>> st;                         // an explicit stack: no deep recursion
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] != '1') continue;
            g[i][j] = '0'; st.push_back({i, j});       // sink when pushed: counted once
            int size = 0;
            while (!st.empty()) {
                auto [x, y] = st.back(); st.pop_back();
                size++;
                for (int d = 0; d < 4; d++) {
                    int nx = x + dx[d], ny = y + dy[d];
                    if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] == '1') { g[nx][ny] = '0'; st.push_back({nx, ny}); }
                }
            }
            best = max(best, size);
        }
    cout << best << "\n";
}
