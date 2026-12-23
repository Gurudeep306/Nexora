#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b, c;
    cin >> a >> b >> c;
    int n = a.size(), m = b.size();
    if (n + m != (int)c.size()) { cout << "NO\n"; return 0; }
    vector<char> can(m + 1, 0);
    for (int i = 0; i <= n; i++)
        for (int j = 0; j <= m; j++) {
            if (i == 0 && j == 0) { can[0] = 1; continue; }
            bool fromA = i > 0 && can[j] && a[i - 1] == c[i + j - 1];        // can[j] is still row i − 1
            bool fromB = j > 0 && can[j - 1] && b[j - 1] == c[i + j - 1];    // can[j − 1] is row i
            can[j] = fromA || fromB;
        }
    cout << (can[m] ? "YES" : "NO") << "\n";
}
