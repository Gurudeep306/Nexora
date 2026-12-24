#include <bits/stdc++.h>
using namespace std;

vector<array<int, 26>> nxt(1);
vector<char> isEnd(1, 0);
string path, best;

void dfs(int node) {
    if (path.size() > best.size()) best = path; // strictly deeper only: ties keep the smaller word
    for (int c = 0; c < 26; c++) {
        int ch = nxt[node][c];
        if (ch && isEnd[ch]) {                  // every step must itself be a word
            path.push_back('a' + c);
            dfs(ch);
            path.pop_back();
        }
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
    dfs(0);
    cout << best << "\n";
}
