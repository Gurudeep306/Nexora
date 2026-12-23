#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size();
    vector<vector<int>> D(n + 1, vector<int>(n + 1, 0));       // pieces s[i..j)
    for (int i = n - 1; i >= 0; i--)
        for (int j = i + 1; j <= n; j++) {
            int best = 1 + D[i + 1][j];                         // s[i] gets an inserted partner
            if (s[i] == '(' || s[i] == '[') {
                char want = s[i] == '(' ? ')' : ']';
                for (int k = i + 1; k < j; k++)
                    if (s[k] == want)                           // s[i] matches s[k]
                        best = min(best, D[i + 1][k] + D[k + 1][j]);
            }
            D[i][j] = best;
        }
    cout << D[0][n] << "\n";
}
