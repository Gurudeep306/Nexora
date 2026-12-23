#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    int n = s.size();
    string t = "#";
    for (char c : s) { t += c; t += '#'; }
    int m = t.size(), l = 0, r = -1;
    vector<int> d(m, 0);   // d[i]: length in s of the longest palindrome centred at t[i]
    for (int i = 0; i < m; i++) {
        int k = (i > r) ? 0 : min(d[l + r - i], r - i);
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
    }
    // The prefix s[0..L-1] is centred at t[L]; it is a palindrome when that radius reaches it.
    int count = 0;
    for (int L = 1; L <= n; L++) if (d[L] >= L) count++;
    cout << count << '\n';
}
