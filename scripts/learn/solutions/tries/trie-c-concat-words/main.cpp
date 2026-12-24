#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<string> w(n);
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<char> isEnd(1, 0);
    for (auto& s : w) {
        cin >> s;
        int cur = 0;
        for (char ch : s) {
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
    vector<string> out;
    for (auto& s : w) {
        int m = s.size();
        vector<char> ok(m + 1, 0);
        ok[0] = 1;
        for (int i = 0; i < m; i++) {
            if (!ok[i]) continue;
            int cur = 0;
            for (int j = i; j < m; j++) {
                cur = nxt[cur][s[j] - 'a'];
                if (!cur) break;
                if (isEnd[cur] && !(i == 0 && j + 1 == m)) ok[j + 1] = 1;   // never the whole word
            }
        }
        if (ok[m]) out.push_back(s);
    }
    sort(out.begin(), out.end());
    if (out.empty()) cout << "-\n";
    for (auto& s : out) cout << s << "\n";
}
