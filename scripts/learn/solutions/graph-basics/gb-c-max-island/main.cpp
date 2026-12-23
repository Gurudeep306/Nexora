#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto &row : g) cin >> row;
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int best = 0;
    vector<pair<int, int>> st;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '1') continue;
            g[r][c] = '0';
            st.push_back({r, c});
            int area = 0;
            while (!st.empty()) {
                auto [y, x] = st.back();
                st.pop_back();
                area++;  // each cell counted once, when popped
                for (int k = 0; k < 4; k++) {
                    int ny = y + dr[k], nx = x + dc[k];
                    if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '1') {
                        g[ny][nx] = '0';
                        st.push_back({ny, nx});
                    }
                }
            }
            best = max(best, area);
        }
    cout << best << '\n';
    return 0;
}
