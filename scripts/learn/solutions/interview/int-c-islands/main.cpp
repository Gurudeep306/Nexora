#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto& row : g) cin >> row;
    vector<char> seen(R * C, 0);
    const int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    int islands = 0;
    vector<int> st;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '#' || seen[r * C + c]) continue;
            islands++;                                  // a new island: flood it
            seen[r * C + c] = 1;
            st.push_back(r * C + c);
            while (!st.empty()) {
                int cell = st.back(); st.pop_back();
                int x = cell / C, y = cell % C;
                for (int k = 0; k < 4; k++) {
                    int nx = x + dr[k], ny = y + dc[k];
                    if (nx < 0 || ny < 0 || nx >= R || ny >= C) continue;
                    if (g[nx][ny] != '#' || seen[nx * C + ny]) continue;
                    seen[nx * C + ny] = 1;              // mark when pushed
                    st.push_back(nx * C + ny);
                }
            }
        }
    cout << islands << '\n';
}
