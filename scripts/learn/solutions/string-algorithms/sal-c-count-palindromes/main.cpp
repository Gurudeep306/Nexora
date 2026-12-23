#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    string t = "#";
    for (char c : s) { t += c; t += '#'; }
    int m = t.size(), l = 0, r = -1;
    vector<int> d(m, 0);
    long long total = 0;
    for (int i = 0; i < m; i++) {
        int k = (i > r) ? 0 : min(d[l + r - i], r - i);
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
        total += (k + 1) / 2;   // lengths k, k-2, ... at this centre
    }
    cout << total << '\n';
}
