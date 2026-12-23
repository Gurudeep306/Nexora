#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, p; cin >> s >> p;
    int n = s.size(), m = p.size();
    if (m > n) { cout << -1 << "\n"; return 0; }
    int need[26] = {0}, win[26] = {0}, diff = 0;
    for (char ch : p) need[ch - 'a']++;
    for (int i = 0; i < m; i++) win[s[i] - 'a']++;
    for (int c = 0; c < 26; c++) diff += need[c] != win[c];     // letters whose counts disagree
    auto change = [&](int c, int d) {                            // only the changed letter can flip
        diff -= need[c] != win[c];
        win[c] += d;
        diff += need[c] != win[c];
    };
    string out;
    if (!diff) out = "0";
    for (int i = m; i < n; i++) {
        change(s[i] - 'a', +1);                                  // the new letter enters
        change(s[i - m] - 'a', -1);                              // the oldest letter leaves
        if (!diff) { if (!out.empty()) out += ' '; out += to_string(i - m + 1); }
    }
    cout << (out.empty() ? "-1" : out) << "\n";
}
