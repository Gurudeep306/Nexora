#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<int> sub(1, 0);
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
                sub.push_back(0);
                isEnd.push_back(0);
            }
            cur = nxt[cur][c];
            sub[cur]++;                         // one more word ends in this subtree
        }
        isEnd[cur] = 1;
    }
    int q;
    cin >> q;
    string out;
    while (q--) {
        long long k;
        cin >> w >> k;
        int cur = 0;
        for (char ch : w) if (!(cur = nxt[cur][ch - 'a'])) break;
        if (!cur || sub[cur] < k) { out += "-1\n"; continue; }
        while (true) {
            if (isEnd[cur]) {
                if (k == 1) break;              // this node's own word is the k-th
                k--;
            }
            for (int c = 0; c < 26; c++) {
                int ch = nxt[cur][c];
                if (!ch) continue;
                if (sub[ch] >= k) { w += char('a' + c); cur = ch; break; }
                k -= sub[ch];                   // skip this whole branch
            }
        }
        out += w + "\n";
    }
    cout << out;
}
