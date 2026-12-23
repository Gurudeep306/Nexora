#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int f[26], g[26];
    fill(f, f + 26, -1);
    fill(g, g + 26, -1);
    bool ok = a.size() == b.size();
    for (size_t i = 0; ok && i < a.size(); i++) {
        int x = a[i] - 'a', y = b[i] - 'a';
        if ((f[x] != -1 && f[x] != y) || (g[y] != -1 && g[y] != x)) ok = false;
        f[x] = y;
        g[y] = x;
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
