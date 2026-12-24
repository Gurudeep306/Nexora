#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<array<int, 26>> nxt(1);
    nxt[0].fill(0);
    vector<int> pass(1, 0);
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
                pass.push_back(0);
            }
            cur = nxt[cur][c];
            pass[cur]++;                        // one more word goes through here
        }
    }
    string out;
    for (int i = 0; i < q; i++) {
        cin >> w;
        int cur = 0;
        for (char ch : w) {
            cur = nxt[cur][ch - 'a'];
            if (!cur) break;                    // no word has this prefix
        }
        out += to_string(cur ? pass[cur] : 0) + "\n";
    }
    cout << out;
}
