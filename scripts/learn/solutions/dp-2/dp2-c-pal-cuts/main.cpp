#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size();
    vector<vector<char>> P(n, vector<char>(n, 0));
    vector<int> cuts(n);
    for (int j = 0; j < n; j++) {
        cuts[j] = j;                                         // every letter alone
        for (int i = 0; i <= j; i++)
            if (s[i] == s[j] && (j - i < 2 || P[i + 1][j - 1])) {
                P[i][j] = 1;                                 // last piece s[i..j] works
                cuts[j] = min(cuts[j], i == 0 ? 0 : cuts[i - 1] + 1);
            }
    }
    cout << cuts[n - 1] << "\n";
}
