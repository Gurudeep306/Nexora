#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    int n = s.size();
    vector<array<int, 26>> C(n + 1);
    C[0].fill(0);
    for (int i = 0; i < n; i++) {
        C[i + 1] = C[i];
        C[i + 1][s[i] - 'a']++;                     // one more of this letter
    }
    string out;
    while (q--) {
        int l, r;
        char c;
        cin >> l >> r >> c;
        out += to_string(C[r + 1][c - 'a'] - C[l][c - 'a']);
        out += '\n';
    }
    cout << out;
}
