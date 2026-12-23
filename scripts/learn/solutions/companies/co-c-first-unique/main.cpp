#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    int cnt[26] = {0};
    for (char c : s) cnt[c - 'a']++;                                    // pass 1: count
    for (int i = 0; i < (int)s.size(); i++)
        if (cnt[s[i] - 'a'] == 1) { cout << i << "\n"; return 0; }      // pass 2: first count of 1
    cout << -1 << "\n";
}
