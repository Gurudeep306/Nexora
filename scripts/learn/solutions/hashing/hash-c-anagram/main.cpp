#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int d[26] = {};
    for (char c : a) d[c - 'a']++;
    for (char c : b) d[c - 'a']--;
    bool ok = all_of(d, d + 26, [](int x) { return x == 0; });
    cout << (ok ? "YES" : "NO") << '\n';
}
