#include <bits/stdc++.h>
using namespace std;

int main() {
    string note, mag;
    cin >> note >> mag;
    int cnt[26] = {0};
    for (char c : mag) cnt[c - 'a']++;
    bool ok = true;
    for (char c : note)
        if (--cnt[c - 'a'] < 0) { ok = false; break; }
    cout << (ok ? "YES" : "NO") << '\n';
}
