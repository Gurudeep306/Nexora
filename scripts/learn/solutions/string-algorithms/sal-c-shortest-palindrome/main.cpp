#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    string r(s.rbegin(), s.rend());
    string t = s + '#' + r;
    int m = t.size();
    vector<int> pi(m, 0);
    for (int i = 1; i < m; i++) {
        int j = pi[i - 1];
        while (j > 0 && t[i] != t[j]) j = pi[j - 1];
        if (t[i] == t[j]) j++;
        pi[i] = j;
    }
    int k = pi[m - 1];   // longest palindromic prefix of s
    cout << r.substr(0, s.size() - k) + s << '\n';
}
