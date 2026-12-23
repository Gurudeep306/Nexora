#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<char> isEnd(1, 0);
    string w;
    for (int i = 0; i < n; i++) {
        cin >> w;
        int cur = 0;
        for (int k = w.size() - 1; k >= 0; k--) {   // insert reversed
            int c = w[k] - 'a';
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
    string s, out;
    cin >> s;
    for (int i = 0; i < (int)s.size(); i++) {
        char hit = '0';
        int cur = 0;
        for (int j = i; j >= 0; j--) {          // walk back from the newest letter
            cur = nxt[cur][s[j] - 'a'];
            if (!cur) break;
            if (isEnd[cur]) { hit = '1'; break; }
        }
        out += hit;
    }
    cout << out << "\n";
}
