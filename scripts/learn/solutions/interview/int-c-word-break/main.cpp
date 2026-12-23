#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    string text; int m; cin >> text >> m;
    unordered_set<string> dict;
    size_t L = 0;
    for (int i = 0; i < m; i++) { string w; cin >> w; L = max(L, w.size()); dict.insert(w); }
    int n = text.size();
    vector<char> ok(n + 1, 0);
    ok[0] = 1;                                         // the empty prefix is cut
    for (int i = 1; i <= n; i++)
        for (int len = 1; len <= (int)L && len <= i && !ok[i]; len++)
            if (ok[i - len] && dict.count(text.substr(i - len, len))) ok[i] = 1;   // last piece is a word
    cout << (ok[n] ? "YES" : "NO") << "\n";
}
