#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string t, p;
    cin >> t >> p;
    int n = t.size(), m = p.size();
    vector<int> pi(m, 0);
    for (int i = 1; i < m; i++) {
        int j = pi[i - 1];
        while (j > 0 && p[i] != p[j]) j = pi[j - 1];
        if (p[i] == p[j]) j++;
        pi[i] = j;
    }
    vector<int> out;
    for (int i = 0, j = 0; i < n; i++) {
        while (j > 0 && t[i] != p[j]) j = pi[j - 1];
        if (t[i] == p[j]) j++;
        if (j == m) {                 // a full match ends at i
            out.push_back(i - m + 1);
            j = pi[j - 1];            // keep the border: overlapping matches
        }
    }
    string res = to_string(out.size()) + "\n";
    for (size_t k = 0; k < out.size(); k++) {
        if (k) res += ' ';
        res += to_string(out[k]);
    }
    res += '\n';
    cout << res;
}
