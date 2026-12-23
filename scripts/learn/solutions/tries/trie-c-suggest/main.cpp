#include <bits/stdc++.h>
using namespace std;

vector<array<int, 26>> nxt(1);
vector<char> isEnd(1, 0);
vector<string> got;
string path;

void dfs(int node) {
    if ((int)got.size() == 3) return;
    if (isEnd[node]) got.push_back(path);
    for (int c = 0; c < 26 && got.size() < 3; c++)
        if (nxt[node][c]) {
            path.push_back('a' + c);
            dfs(nxt[node][c]);
            path.pop_back();
        }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    nxt[0].fill(0);
    int n;
    cin >> n;
    string w;
    for (int i = 0; i < n; i++) {
        cin >> w;
        int cur = 0;
        for (char ch : w) {
            int c = ch - 'a';
            if (!nxt[cur][c]) {
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
                isEnd.push_back(0);
            }
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    cin >> w;
    string out;
    int cur = 0;                                // -1 once the typed text has no node
    for (size_t i = 0; i < w.size(); i++) {
        if (cur >= 0) cur = nxt[cur][w[i] - 'a'] ? nxt[cur][w[i] - 'a'] : -1;
        if (cur < 0) { out += "-\n"; continue; }
        got.clear();
        path = w.substr(0, i + 1);
        dfs(cur);
        for (size_t k = 0; k < got.size(); k++) out += (k ? " " : "") + got[k];
        out += "\n";
    }
    cout << out;
}
