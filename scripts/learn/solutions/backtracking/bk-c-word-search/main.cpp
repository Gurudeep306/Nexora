#include <bits/stdc++.h>
using namespace std;

int R, C;
vector<string> g;
string w;
bool used[8][8];

bool dfs(int r, int c, int k) {
    if (r < 0 || c < 0 || r >= R || c >= C || used[r][c] || g[r][c] != w[k]) return false;
    if (k + 1 == (int)w.size()) return true;
    used[r][c] = true;                                            // choose
    bool ok = dfs(r + 1, c, k + 1) || dfs(r - 1, c, k + 1) ||
              dfs(r, c + 1, k + 1) || dfs(r, c - 1, k + 1);       // explore
    used[r][c] = false;                                           // un-choose
    return ok;
}

int main() {
    cin >> R >> C; g.resize(R);
    for (auto& s : g) cin >> s;
    cin >> w;
    int have[26] = {0}, need[26] = {0};
    for (auto& s : g) for (char ch : s) have[ch - 'a']++;
    for (char ch : w) need[ch - 'a']++;
    for (int i = 0; i < 26; i++) if (need[i] > have[i]) { cout << "NO\n"; return 0; }   // quick reject
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (dfs(r, c, 0)) { cout << "YES\n"; return 0; }
    cout << "NO\n";
}
