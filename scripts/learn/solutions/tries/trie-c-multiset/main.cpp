#include <bits/stdc++.h>
using namespace std;

vector<array<int, 26>> nxt(1);
vector<int> cnt(1, 0), pass(1, 0);

int walk(const string& s) {                     // the node for s, or 0 if it does not exist
    int cur = 0;
    for (char ch : s) if (!(cur = nxt[cur][ch - 'a'])) return 0;
    return cur;
}

void change(const string& s, int d) {           // add d along the path (nodes exist)
    int cur = 0;
    for (char ch : s) {
        cur = nxt[cur][ch - 'a'];
        pass[cur] += d;
    }
    cnt[cur] += d;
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
        if (op == "add") {
            int cur = 0;
            for (char ch : w) {
                int c = ch - 'a';
                if (!nxt[cur][c]) {
                    nxt[cur][c] = nxt.size();
                    nxt.emplace_back();
                    nxt.back().fill(0);
                    cnt.push_back(0);
                    pass.push_back(0);
                }
                cur = nxt[cur][c];
            }
            change(w, 1);
        } else if (op == "del") {
            int node = walk(w);
            if (node && cnt[node] > 0) change(w, -1);
        } else {
            int node = walk(w);
            out += to_string(node ? (op == "has" ? cnt[node] : pass[node]) : 0) + "\n";
        }
    }
    cout << out;
}
