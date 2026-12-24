#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s, word;
    int m;
    cin >> s >> m;
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<char> isEnd(1, 0);
    for (int k = 0; k < m; k++) {
        cin >> word;
        int cur = 0;
        for (char ch : word) {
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
    int n = s.size();
    vector<long long> w(n + 1, 0);              // 1 if the first i letters split into words
    w[0] = 1;
    for (int i = 0; i < n; i++) {
        if (!w[i]) continue;
        int cur = 0;
        for (int j = i; j < n; j++) {           // one walk finds every word starting at i
            cur = nxt[cur][s[j] - 'a'];
            if (!cur) break;
            if (isEnd[cur]) w[j + 1] = 1;
        }
    }
    cout << (w[n] ? "YES" : "NO") << "\n";
}
