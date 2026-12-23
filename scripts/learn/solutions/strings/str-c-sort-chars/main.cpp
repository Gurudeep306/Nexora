#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, out;
    cin >> s;
    int cnt[26] = {0};
    for (char c : s) cnt[c - 'a']++;
    for (int k = 0; k < 26; k++) out.append(cnt[k], char('a' + k));
    cout << out << '\n';
}
