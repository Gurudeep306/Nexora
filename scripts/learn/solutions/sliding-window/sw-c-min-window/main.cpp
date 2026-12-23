#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, t;
    cin >> s >> t;
    int need[128] = {0}, missing = t.size();
    for (char c : t) need[(int)c]++;
    int n = s.size(), l = 0, bl = 0, bestLen = INT_MAX;
    for (int r = 0; r < n; r++) {
        if (need[(int)s[r]]-- > 0) missing--;        // a needed copy arrived
        while (missing == 0) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bl = l; }
            if (++need[(int)s[l++]] > 0) missing++;  // a needed copy left
        }
    }
    cout << (bestLen == INT_MAX ? string("NONE") : s.substr(bl, bestLen)) << '\n';
}
