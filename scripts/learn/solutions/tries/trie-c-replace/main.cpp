#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<char> isEnd(1, 0);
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
    string out;
    for (int j = 0; j < m; j++) {
        cin >> w;
        size_t keep = w.size();
        int cur = 0;
        for (size_t i = 0; i < w.size(); i++) {
            cur = nxt[cur][w[i] - 'a'];
            if (!cur) break;                    // no root continues: keep the word
            if (isEnd[cur]) { keep = i + 1; break; }   // the shortest root
        }
        if (j) out += ' ';
        out.append(w, 0, keep);
    }
    cout << out << "\n";
}
