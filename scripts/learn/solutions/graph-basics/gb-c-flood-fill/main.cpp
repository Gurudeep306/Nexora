#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<vector<int>> g(R, vector<int>(C));
    for (auto &row : g)
        for (auto &v : row) cin >> v;
    int sr, sc, x;
    cin >> sr >> sc >> x;
    int old = g[sr][sc];
    if (old != x) {  // same colour: nothing to do, and filling would never stop
        const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
        vector<pair<int, int>> st = {{sr, sc}};
        g[sr][sc] = x;  // recolouring doubles as the "seen" mark
        while (!st.empty()) {
            auto [r, c] = st.back();
            st.pop_back();
            for (int k = 0; k < 4; k++) {
                int nr = r + dr[k], nc = c + dc[k];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] == old) {
                    g[nr][nc] = x;
                    st.push_back({nr, nc});
                }
            }
        }
    }
    string out;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            out += char('0' + g[r][c]);
            out += (c + 1 == C ? '\n' : ' ');
        }
    cout << out;
    return 0;
}
