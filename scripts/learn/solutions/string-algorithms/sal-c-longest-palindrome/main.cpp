#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    string t = "#";
    for (char c : s) { t += c; t += '#'; }
    int m = t.size(), l = 0, r = -1, best = 0, bi = 0;
    vector<int> d(m, 0);
    for (int i = 0; i < m; i++) {
        int k = (i > r) ? 0 : min(d[l + r - i], r - i);   // start from the mirror
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
        if (k > best) { best = k; bi = i; }   // strictly longer: keeps the leftmost
    }
    cout << s.substr((bi - best) / 2, best) << '\n';
}
