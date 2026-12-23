#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b; cin >> a >> b;
    int cnt[26] = {0};
    for (char c : a) cnt[c - 'a']++;          // letters of a
    for (char c : b) cnt[c - 'a']--;          // cancel with letters of b
    bool ok = a.size() == b.size();
    for (int k = 0; k < 26; k++) if (cnt[k]) ok = false;
    cout << (ok ? "YES" : "NO") << "\n";
}
