#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, u;
    cin >> s;
    for (char c : s) if (u.empty() || u.back() != c) u += c;   // squeeze runs
    int n = u.size();
    vector<vector<int>> D(n, vector<int>(n, 0));
    for (int i = n - 1; i >= 0; i--) {
        D[i][i] = 1;
        for (int j = i + 1; j < n; j++) {
            int best = D[i][j - 1] + 1;                      // u[j] gets its own turn
            for (int k = i; k < j; k++)
                if (u[k] == u[j])                            // stretch u[k]'s turn to j
                    best = min(best, D[i][k] + (k + 1 <= j - 1 ? D[k + 1][j - 1] : 0));
            D[i][j] = best;
        }
    }
    cout << D[0][n - 1] << "\n";
}
