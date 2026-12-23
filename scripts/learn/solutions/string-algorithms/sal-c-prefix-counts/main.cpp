#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    int n = s.size();
    vector<int> pi(n, 0), cnt(n + 1, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    for (int v : pi) cnt[v]++;
    for (int L = n; L >= 1; L--) cnt[pi[L - 1]] += cnt[L];   // push down each border chain
    string out;
    for (int L = 1; L <= n; L++) {
        if (L > 1) out += ' ';
        out += to_string(cnt[L] + 1);
    }
    cout << out << '\n';
}
