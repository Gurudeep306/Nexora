#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<int, 10>> nxt(1);
    nxt[0].fill(0);
    vector<char> isEnd(1, 0);
    bool ok = true;
    string s;
    for (int i = 0; i < n && ok; i++) {
        cin >> s;
        int cur = 0;
        bool made = false;
        for (char ch : s) {
            int c = ch - '0';
            made = false;
            if (!nxt[cur][c]) {
                nxt[cur][c] = nxt.size();
                nxt.emplace_back();
                nxt.back().fill(0);
                isEnd.push_back(0);
                made = true;
            }
            cur = nxt[cur][c];
            if (isEnd[cur]) ok = false;         // an earlier number is a prefix of this one
        }
        if (!made) ok = false;                  // this number is a prefix of (or equal to) an earlier one
        isEnd[cur] = 1;
    }
    cout << (ok ? "YES" : "NO") << "\n";
}
