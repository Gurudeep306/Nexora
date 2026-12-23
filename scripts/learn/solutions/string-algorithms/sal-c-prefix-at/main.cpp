#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string p, t;
    cin >> p >> t;
    string s = p + '#' + t;
    int n = s.size(), m = p.size(), l = 0, r = 0;
    vector<int> z(n, 0);
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    string out;
    for (int i = m + 1; i < n; i++) {
        if (i > m + 1) out += ' ';
        out += to_string(z[i]);
    }
    cout << out << '\n';
}
