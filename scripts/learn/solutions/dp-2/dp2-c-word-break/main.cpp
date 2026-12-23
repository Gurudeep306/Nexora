#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; int k;
    cin >> s >> k;
    unordered_set<string> dict;
    set<int> lens;
    for (int i = 0; i < k; i++) { string w; cin >> w; dict.insert(w); lens.insert(w.size()); }
    int n = s.size();
    vector<char> can(n + 1, 0);
    can[0] = 1;                                            // empty prefix
    for (int j = 1; j <= n; j++)
        for (int L : lens) {
            if (L > j) break;
            if (can[j - L] && dict.count(s.substr(j - L, L))) { can[j] = 1; break; }   // last word
        }
    cout << (can[n] ? "YES" : "NO") << "\n";
}
