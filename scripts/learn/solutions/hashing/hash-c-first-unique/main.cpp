#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int cnt[26] = {};
    for (char c : s) cnt[c - 'a']++;
    for (size_t i = 0; i < s.size(); i++)
        if (cnt[s[i] - 'a'] == 1) { cout << i << '\n'; return 0; }
    cout << -1 << '\n';
}
