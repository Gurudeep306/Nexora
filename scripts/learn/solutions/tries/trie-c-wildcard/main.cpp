#include <bits/stdc++.h>
using namespace std;

vector<array<int, 26>> nxt(1);
vector<char> isEnd(1, 0);
string p;

bool match(int node, size_t i) {
    if (i == p.size()) return isEnd[node];
    if (p[i] != '.') {
        int c = nxt[node][p[i] - 'a'];
        return c && match(c, i + 1);
    }
    for (int c = 0; c < 26; c++)                // a dot: try every child
        if (nxt[node][c] && match(nxt[node][c], i + 1)) return true;
    return false;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    nxt[0].fill(0);
    int q;
    cin >> q;
    string op, out;
    while (q--) {
        cin >> op >> p;
        if (op == "add") {
            int cur = 0;
            for (char ch : p) {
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
        } else {
            out += match(0, 0) ? "YES\n" : "NO\n";
        }
    }
    cout << out;
}
