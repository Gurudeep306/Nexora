#include <bits/stdc++.h>
using namespace std;

int idx(char c) { return c == 'Q' ? 0 : c == 'W' ? 1 : c == 'E' ? 2 : 3; }

int main() {
    string s;
    cin >> s;
    int n = s.size(), q = n / 4, out[4] = {0};
    for (char c : s) out[idx(c)]++;
    auto ok = [&]() { return out[0] <= q && out[1] <= q && out[2] <= q && out[3] <= q; };
    if (ok()) { cout << 0 << '\n'; return 0; }
    int l = 0, best = n;
    for (int r = 0; r < n; r++) {
        out[idx(s[r])]--;                            // s[r] is now inside the window
        while (l < n && ok()) {                      // outside counts fit: the window works
            best = min(best, r - l + 1);
            out[idx(s[l++])]++;
        }
    }
    cout << best << '\n';
}
