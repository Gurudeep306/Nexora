#include <bits/stdc++.h>
using namespace std;

int main() {
    string t, p;
    cin >> t >> p;
    int n = t.size(), m = p.size(), ans = -1;
    for (int i = 0; i + m <= n && ans == -1; i++) {
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) ans = i;
    }
    cout << ans << '\n';
}
