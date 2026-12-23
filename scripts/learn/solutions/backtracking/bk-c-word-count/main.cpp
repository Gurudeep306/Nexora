#include <bits/stdc++.h>
using namespace std;

int R, C;
vector<string> g;
string w;
bool used[8][8];

long long dfs(int r, int c, int k) {
    if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r][c] != w[k]) return 0;
    if (k + 1 == (int)w.size()) return 1;                          // one more spelling
    used[r][c] = true;
    long long total = dfs(r + 1, c, k + 1) + dfs(r - 1, c, k + 1) +
                      dfs(r, c + 1, k + 1) + dfs(r, c - 1, k + 1);
    used[r][c] = false;
    return total;
}

int main() {
    cin >> R >> C; g.resize(R);
    for (auto& s : g) cin >> s;
    cin >> w;
    long long total = 0;
    for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) total += dfs(r, c, 0);
    cout << total << "\n";
}
