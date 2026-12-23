#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto &row : g) cin >> row;
    vector<string> out(R, string(C, 'X'));  // 'O' in out = safe
    vector<pair<int, int>> st;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            // every O on the border escapes, and so does everything it can reach
            if ((r == 0 || r == R - 1 || c == 0 || c == C - 1) && g[r][c] == 'O') {
                out[r][c] = 'O';
                st.push_back({r, c});
            }
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    while (!st.empty()) {
        auto [y, x] = st.back();
        st.pop_back();
        for (int k = 0; k < 4; k++) {
            int ny = y + dr[k], nx = x + dc[k];
            if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == 'O' && out[ny][nx] == 'X') {
                out[ny][nx] = 'O';
                st.push_back({ny, nx});
            }
        }
    }
    for (auto &row : out) cout << row << '\n';
    return 0;
}
