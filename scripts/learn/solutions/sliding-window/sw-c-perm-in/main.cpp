#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, p;
    cin >> s >> p;
    int n = s.size(), m = p.size();
    if (m > n) { cout << "NO\n"; return 0; }
    int need[26] = {0}, have[26] = {0}, ok = 0;
    for (char c : p) need[c - 'a']++;
    for (int c = 0; c < 26; c++) ok += need[c] == 0;
    auto change = [&](int c, int d) {
        if (have[c] == need[c]) ok--;
        have[c] += d;
        if (have[c] == need[c]) ok++;
    };
    for (int r = 0; r < n; r++) {
        change(s[r] - 'a', +1);
        if (r >= m) change(s[r - m] - 'a', -1);
        if (r >= m - 1 && ok == 26) { cout << "YES\n"; return 0; }   // first match is enough
    }
    cout << "NO\n";
}
