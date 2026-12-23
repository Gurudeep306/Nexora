#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int cnt[26] = {0};
    for (char c : a) cnt[c - 'a']++;
    for (char c : b) cnt[c - 'a']--;
    bool ok = true;
    for (int k = 0; k < 26; k++) if (cnt[k]) ok = false;
    cout << (ok ? "YES" : "NO") << '\n';
}
