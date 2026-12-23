#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int r, c; cin >> r >> c;
    vector<string> g(r);
    for (auto &row : g) cin >> row;
    vector<char> seen(r * c, 0);
    vector<int> st;                                    // an explicit stack: no deep recursion
    int dx[4] = {1, -1, 0, 0}, dy[4] = {0, 0, 1, -1}, cnt = 0;
    for (int s = 0; s < r * c; s++) {
        if (seen[s]) continue;
        cnt++;                                         // a new region starts here
        seen[s] = 1; st.push_back(s);
        while (!st.empty()) {
            int cell = st.back(); st.pop_back();
            int x = cell / c, y = cell % c;
            for (int d = 0; d < 4; d++) {
                int nx = x + dx[d], ny = y + dy[d];
                if (nx < 0 || nx >= r || ny < 0 || ny >= c) continue;
                int nb = nx * c + ny;
                if (!seen[nb] && g[nx][ny] == g[x][y]) { seen[nb] = 1; st.push_back(nb); }   // same letter
            }
        }
    }
    cout << cnt << "\n";
}
