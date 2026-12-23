#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    bool ok = true;
    for (int i = 0, j = (int) s.size() - 1; i < j; i++, j--)
        if (s[i] != s[j]) { ok = false; break; }
    cout << (ok ? "YES" : "NO") << '\n';
}
