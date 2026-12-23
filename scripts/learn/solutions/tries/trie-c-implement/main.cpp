#include <bits/stdc++.h>
using namespace std;

vector<array<int, 26>> nxt(1);
vector<char> isEnd(1, 0);

int walk(const string& s) {                     // the node for s, or -1
    int cur = 0;
    for (char ch : s) {
        cur = nxt[cur][ch - 'a'];
        if (!cur) return -1;
    }
    return cur;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    nxt[0].fill(0);
    int q;
    cin >> q;
    string op, w, out;
    while (q--) {
        cin >> op >> w;
        if (op == "insert") {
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
            isEnd[cur] = 1;                     // the star
        } else {
            int node = walk(w);
            bool yes = op == "search" ? node >= 0 && isEnd[node] : node >= 0;
            out += yes ? "YES\n" : "NO\n";
        }
    }
    cout << out;
}
