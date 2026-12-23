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
    set<vector<int>> shapes;
    vector<pair<int, int>> st;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '1') continue;
            g[r][c] = '0';
            st.push_back({r, c});
            vector<int> cells;
            while (!st.empty()) {
                auto [y, x] = st.back();
                st.pop_back();
                cells.push_back((y - r) * 1000 + (x - c + 500));  // offset from the island's first cell
                for (int k = 0; k < 4; k++) {
                    int ny = y + dr[k], nx = x + dc[k];
                    if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '1') {
                        g[ny][nx] = '0';
                        st.push_back({ny, nx});
                    }
                }
            }
            sort(cells.begin(), cells.end());  // independent of the flood's order
            shapes.insert(cells);
        }
    cout << shapes.size() << '\n';
    return 0;
}
