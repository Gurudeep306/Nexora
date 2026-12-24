#include <bits/stdc++.h>
using namespace std;

int R, C;
vector<string> g, words;
vector<array<int, 26>> nxt(1);
vector<int> wordAt(1, -1), kids(1, 0);
vector<string> found;

void dfs(int r, int c, int node) {
    if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] == '#') return;
    int ch = g[r][c] - 'a';
    int child = nxt[node][ch];
    if (!child) return;                         // no word continues this path
    if (wordAt[child] >= 0) { found.push_back(words[wordAt[child]]); wordAt[child] = -1; }
    g[r][c] = '#';
    dfs(r + 1, c, child); dfs(r - 1, c, child); dfs(r, c + 1, child); dfs(r, c - 1, child);
    g[r][c] = 'a' + ch;
    if (!kids[child] && wordAt[child] < 0) { nxt[node][ch] = 0; kids[node]--; }   // prune a dead branch
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    nxt[0].fill(0);
    cin >> R >> C;
    g.resize(R);
    for (auto& row : g) cin >> row;
    int n;
    cin >> n;
    words.resize(n);
    for (int i = 0; i < n; i++) {
        cin >> words[i];
        int cur = 0;
        for (char ch : words[i]) {
            int c = ch - 'a';
            if (!nxt[cur][c]) {
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
                wordAt.push_back(-1);
                kids.push_back(0);
                kids[cur]++;
            }
            cur = nxt[cur][c];
        }
        wordAt[cur] = i;
    }
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) dfs(r, c, 0);
    sort(found.begin(), found.end());
    if (found.empty()) cout << "-\n";
    for (auto& w : found) cout << w << "\n";
}
