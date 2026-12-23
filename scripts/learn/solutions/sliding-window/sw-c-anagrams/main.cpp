#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, p;
    cin >> s >> p;
    int n = s.size(), m = p.size();
    int need[26] = {0}, have[26] = {0};
    for (char c : p) need[c - 'a']++;
    int ok = 0;
    for (int c = 0; c < 26; c++) ok += need[c] == 0;  // empty window: letters p does not use agree
    auto change = [&](int c, int d) {
        if (have[c] == need[c]) ok--;
        have[c] += d;
        if (have[c] == need[c]) ok++;
    };
    vector<int> out;
    for (int r = 0; r < n; r++) {
        change(s[r] - 'a', +1);
        if (r >= m) change(s[r - m] - 'a', -1);
        if (r >= m - 1 && ok == 26) out.push_back(r - m + 1);
    }
    string res = to_string(out.size());
    if (!out.empty()) {
        res += '\n';
        for (size_t i = 0; i < out.size(); i++) { if (i) res += ' '; res += to_string(out[i]); }
    }
    cout << res << '\n';
}
