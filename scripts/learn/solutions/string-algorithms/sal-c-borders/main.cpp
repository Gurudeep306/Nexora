#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    int n = s.size();
    vector<int> pi(n, 0);
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    vector<int> out;
    for (int b = pi[n - 1]; b > 0; b = pi[b - 1]) out.push_back(b);   // the border chain
    reverse(out.begin(), out.end());
    string res = to_string(out.size()) + "\n";
    for (size_t k = 0; k < out.size(); k++) {
        if (k) res += ' ';
        res += to_string(out[k]);
    }
    cout << res << '\n';
}
