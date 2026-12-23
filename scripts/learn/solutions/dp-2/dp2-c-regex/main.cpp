#include <bits/stdc++.h>
using namespace std;

int main() {
    string t, p;
    cin >> t >> p;
    int n = t.size(), m = p.size();
    vector<vector<char>> M(m + 1, vector<char>(n + 1, 0));
    M[0][0] = 1;
    for (int i = 1; i <= m; i++) {
        char c = p[i - 1];
        if (c == '*') {
            char x = p[i - 2];
            for (int j = 0; j <= n; j++)
                M[i][j] = M[i - 2][j]                                        // x* matches nothing
                       || (j > 0 && (x == '.' || x == t[j - 1]) && M[i][j - 1]); // one more x
        } else {
            for (int j = 1; j <= n; j++)
                M[i][j] = (c == '.' || c == t[j - 1]) && M[i - 1][j - 1];
        }
    }
    cout << (M[m][n] ? "YES" : "NO") << "\n";
}
