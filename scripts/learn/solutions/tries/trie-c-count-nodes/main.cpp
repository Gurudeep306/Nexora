#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 26>> nxt(1);              // node 0 is the root; 0 also means "no child"
    nxt[0].fill(0);
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        int cur = 0;
        for (char ch : w) {
            int c = ch - 'a';
            if (!nxt[cur][c]) {                 // a new prefix: make its node
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
            }
            cur = nxt[cur][c];
        }
    }
    cout << nxt.size() - 1 << "\n";             // every node but the root
}
